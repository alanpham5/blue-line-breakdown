import { useEffect, useMemo, useRef, useState } from "react";
import { Activity, Loader2, Shield, Target } from "lucide-react";
import { useParams, useSearchParams } from "react-router-dom";
import { Header } from "components/layout/Header";
import { Footer } from "components/layout/Footer";
import { GeneralSearch } from "components/search/GeneralSearch";
import { RemixToggle } from "components/search/RemixToggle";
import { AppSelect } from "components/ui/AppSelect";
import { ShareableModal } from "components/ui/ShareableModal";
import { apiService } from "lib/api/apiService";
import { buildPageTitle, trackEvent, trackPageView } from "lib/analytics";
import { playerUtils } from "utils/playerUtils";
import { CareerSeasonsTable } from "features/players/components/CareerSeasonsTable";
import { CountingStats } from "features/players/components/CountingStats";
import { EdgeStats } from "features/players/components/EdgeStats";
import { ImpactTrendCard } from "features/players/components/ImpactTrendCard";
import { PlayerHeader } from "features/players/components/PlayerHeader";
import { PlayerDifficultyCard } from "features/players/components/PlayerDifficultyCard";
import { PlayerQualityCard } from "features/players/components/PlayerQualityCard";
import { PlayerTendenciesCard } from "features/players/components/PlayerTendenciesCard";
import { SimilarPlayersSection } from "features/players/components/SimilarPlayersSection";
import { OnIceRatingRow } from "features/players/components/OnIceRatingRow";
import { DEFAULT_ON_ICE_RATING } from "features/players/components/onIceRatings";
import { WarPercentileCard } from "features/players/components/WarPercentileCard";
import { TopPlayersSection } from "features/splash/components/TopPlayersSection";
import { PlayerProfileShareablePreview } from "features/players/components/shareable/PlayerProfileShareablePreview";
import { PlayerComparisonShareablePreview } from "features/players/components/shareable/PlayerComparisonShareablePreview";
import { PlayerComparison } from "features/players/components/PlayerComparison";
import { useComparison } from "features/players/hooks/useComparison";
import { PWHL_SPOTLIGHT_MIN_IMPACT } from "features/players/components/PwhlSpotlight";
import { pwhlApi } from "features/pwhl/api";

const CAREER_OPTION = "career";

const SIMILAR_SEASON_TITLES = {
  G: "Similar Goalies",
  F: "Similar Forwards",
  D: "Similar Defensemen",
};

const IMPACT_TOOLTIPS = {
  goalie: {
    title: "5-on-5 Goaltending Impact",
    season:
      "Season impact from save quality, goals saved above expected, danger-tier performance, and workload, ranked against eligible goalies.",
    combined:
      "With fewer than 10 games this season, impact blends this season and last season, each ranked against eligible goalies and weighted by ice time.",
  },
  skater: {
    title: "5-on-5 Player Impact",
    season:
      "Season impact from production, offensive and defensive results, and harder defensive minutes, ranked against eligible players at the same position.",
    combined:
      "With fewer than 10 games this season, impact blends this season and last season, each ranked against eligible players at the same position and weighted by ice time.",
  },
};

export const PlayersV2 = () => {
  const { playerId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [playerData, setPlayerData] = useState(null);
  const [loading, setLoading] = useState(Boolean(playerId));
  const [error, setError] = useState("");
  const [onIceRatingKey, setOnIceRatingKey] = useState(DEFAULT_ON_ICE_RATING);
  const [showShareableModal, setShowShareableModal] = useState(false);
  const [loadedSpotlight, setLoadedSpotlight] = useState({
    key: null,
    spotlight: null,
  });
  const [loadedShotMap, setLoadedShotMap] = useState({
    key: null,
    shotMap: null,
  });
  const comparison = useComparison({ searchParams, setSearchParams });
  const compareMode = comparison.enabled;
  const compareEntries = comparison.entries;
  const lastTrackedRef = useRef(null);

  const season = searchParams.get("season");
  const similarSeason = searchParams.get("similarSeason");
  const showCompareToggle =
    searchParams.get("compareEnabled") === "true" || compareMode;
  const isCareerRequest = Boolean(playerId) && !season;
  const isCareer = Boolean(playerData?.isCareer);
  const isGoalie = playerData?.player?.position === "G";
  const impactTooltip = isGoalie
    ? IMPACT_TOOLTIPS.goalie
    : IMPACT_TOOLTIPS.skater;
  const combined = isCareer ? null : playerData?.combined || null;
  const currentSeason = playerData?.currentSeason ?? null;
  const isBlended = (combined?.seasons?.length ?? 0) > 1;
  const qualitySubtitle = isCareer
    ? "career percentile, weighted by ice time"
    : isBlended
      ? "percentile across both seasons, weighted by ice time"
      : undefined;
  const onIceRatingNote = isCareer
    ? "Career average, weighted by ice time."
    : isBlended
      ? "Average of both seasons, weighted by ice time."
      : undefined;
  const onIceRating = (
    <OnIceRatingRow
      player={playerData?.player}
      selectedKey={onIceRatingKey}
      onSelect={setOnIceRatingKey}
      note={onIceRatingNote}
    />
  );

  useEffect(() => {
    const reportPageView = (trackingKey, pageTitle) => {
      document.title = pageTitle;
      if (lastTrackedRef.current === trackingKey) return false;
      lastTrackedRef.current = trackingKey;
      trackPageView(pageTitle);
      return true;
    };

    if (!playerId) {
      setPlayerData(null);
      setLoading(false);
      setError("");
      reportPageView("browse", buildPageTitle("Player Profiles"));
      return undefined;
    }

    let cancelled = false;
    setLoading(true);
    setError("");
    const profileRequest = isCareerRequest
      ? apiService.fetchPlayerCareerV2(playerId)
      : apiService.fetchPlayerProfileV2(playerId, season, similarSeason);
    profileRequest
      .then((response) => {
        if (cancelled) return;
        setPlayerData({ ...response, isCareer: isCareerRequest });
        const { player } = response;
        const viewKey = isCareerRequest ? "career" : player.season;
        const isNewView = reportPageView(
          `player:${playerId}:${viewKey}`,
          buildPageTitle(player.name)
        );
        if (isNewView) {
          trackEvent("player_view", {
            player: player.name,
            player_id: String(playerId),
            season: isCareerRequest ? "career" : player.season,
            position: player.position,
            team: player.team,
            datetime: new Date().toISOString(),
          });
        }
      })
      .catch((requestError) => {
        if (cancelled) return;
        const latestSeason = requestError.availableSeasons?.[0];
        if (requestError.status === 404 && season && latestSeason) {
          setSearchParams({ season: String(latestSeason) }, { replace: true });
          return;
        }
        setPlayerData(null);
        setError(requestError.message);
        reportPageView(
          `player-error:${playerId}`,
          buildPageTitle("Player Profiles")
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [playerId, season, similarSeason, isCareerRequest]);

  const shotMapSeason =
    isGoalie && !isCareer ? (playerData?.player?.season ?? null) : null;

  const shotMapKey =
    playerId && shotMapSeason != null ? `${playerId}-${shotMapSeason}` : null;
  const goalieShotMap =
    shotMapKey && loadedShotMap.key === shotMapKey
      ? loadedShotMap.shotMap
      : null;
  const goalieShotMapPending =
    shotMapKey !== null && loadedShotMap.key !== shotMapKey;

  useEffect(() => {
    if (!shotMapKey) return undefined;
    let cancelled = false;
    const store = (shotMap) => {
      if (!cancelled) setLoadedShotMap({ key: shotMapKey, shotMap });
    };
    apiService
      .fetchGoalieShotMap(playerId, shotMapSeason)
      .then(store)
      .catch(() => store(null));
    return () => {
      cancelled = true;
    };
  }, [playerId, shotMapSeason, shotMapKey]);

  const spotlightPlayerId = playerData?.player?.playerId;
  const spotlightSeason = playerData?.player?.season ?? null;
  const wantsSpotlight =
    Boolean(playerData) &&
    !playerData.isCareer &&
    spotlightSeason !== null &&
    Number(playerData.player.warPercentile) > PWHL_SPOTLIGHT_MIN_IMPACT;
  const spotlightKey = wantsSpotlight
    ? `${spotlightPlayerId}-${spotlightSeason}`
    : null;
  const pwhlSpotlight =
    spotlightKey && loadedSpotlight.key === spotlightKey
      ? loadedSpotlight.spotlight
      : null;

  useEffect(() => {
    if (!spotlightKey) return undefined;
    let cancelled = false;
    const store = (spotlight) => {
      if (!cancelled) setLoadedSpotlight({ key: spotlightKey, spotlight });
    };
    pwhlApi
      .spotlight(spotlightPlayerId, spotlightSeason)
      .then((body) => store(body.spotlight || null))
      .catch(() => store(null));
    return () => {
      cancelled = true;
    };
  }, [spotlightKey, spotlightPlayerId, spotlightSeason]);

  useEffect(
    () => () => {
      document.title = buildPageTitle();
    },
    []
  );

  const shareFileName = useMemo(() => {
    if (compareMode && compareEntries.every((entry) => entry?.data)) {
      const names = compareEntries.map((entry) =>
        entry.data.player.name.replace(/\s+/g, "-").toLowerCase()
      );
      const seasons = compareEntries.map((entry) => entry.data.player.season);
      const players = names[0] === names[1] ? names[0] : names.join("-vs-");
      return `${players}-${seasons.join("-vs-")}`;
    }
    if (!playerData) return "player-profile";
    const slug = playerData.player.name.replace(/\s+/g, "-").toLowerCase();
    return `${slug}-${playerData.isCareer ? "career" : playerData.player.season}`;
  }, [compareEntries, compareMode, playerData]);

  const updateParam = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, String(value));
    else params.delete(key);
    setSearchParams(params);
  };

  const handleSeasonChange = (value) => {
    const params = new URLSearchParams(searchParams);
    params.delete("similarSeason");
    if (value === CAREER_OPTION) params.delete("season");
    else params.set("season", String(value));
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const similarCareerHref = (player) =>
    playerUtils.playerProfilePath(player.playerId);
  const similarSeasonHref = (player) =>
    playerUtils.playerProfilePath(player.playerId, player.season);

  const handleCompareToggle = () => {
    if (compareMode) {
      comparison.disable();
      return;
    }
    const seedSeason = isCareer
      ? playerData?.availableSeasons?.[0]
      : playerData?.player?.season;
    comparison.enable(
      playerData && seedSeason
        ? {
            playerId: String(playerData.player.playerId || playerId),
            season: Number(seedSeason),
          }
        : null
    );
  };

  const compareToggle = showCompareToggle && (
    <button
      type="button"
      role="switch"
      aria-checked={compareMode}
      onClick={handleCompareToggle}
      className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-1.5 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60 ${
        compareMode
          ? "text-lime-300 light:text-lime-700"
          : "text-gray-400 hover:text-white light:text-slate-600 light:hover:text-slate-900"
      }`}
    >
      <span>Compare</span>
      <span
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
          compareMode
            ? "bg-lime-400 light:bg-lime-600"
            : "bg-white/15 light:bg-slate-300"
        }`}
        aria-hidden="true"
      >
        <span
          className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
            compareMode ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );

  const qualityCards = playerData && (
    <>
      <PlayerQualityCard
        title={isGoalie ? "Goaltending Quality" : "Offensive Quality"}
        icon={Target}
        stats={
          isGoalie
            ? playerData.quality.goaltending
            : playerData.quality.offensive
        }
        type={isGoalie ? "shotStopping" : "offensive"}
        subtitle={qualitySubtitle}
      />
      <PlayerQualityCard
        title={isGoalie ? "Shots Faced" : "Defensive Quality"}
        icon={isGoalie ? Activity : Shield}
        stats={
          isGoalie
            ? playerData.quality.shotsFaced
            : playerData.quality.defensive
        }
        type={isGoalie ? "workload" : "defensive"}
        subtitle={qualitySubtitle}
      />
    </>
  );

  return (
    <div className="ice-background min-h-screen px-4 pb-10 pt-5 text-white light:text-gray-900 sm:px-6 sm:py-8">
      {loading && (
        <div className="app-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/72 backdrop-blur-sm light:bg-black/30">
          <div className="app-modal-panel liquid-glass-strong flex flex-col items-center gap-4 rounded-[30px] p-8">
            <Loader2 className="h-12 w-12 animate-spin text-sky-300 light:text-sky-600" />
            <p className="text-lg font-medium text-white light:text-gray-900">
              Loading player profile…
            </p>
          </div>
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-6xl">
        <Header />

        <main className="space-y-5 sm:space-y-7">
          {playerId ? (
            <div className="liquid-glass-strong relative z-50 grid grid-cols-1 gap-3 overflow-visible rounded-[32px] p-4 sm:grid-cols-[2fr_1fr] sm:items-center sm:gap-4 sm:p-5">
              <GeneralSearch
                bare
                compact
                scope="players"
                className="w-full"
                initialQuery={compareMode ? "" : playerData?.player?.name || ""}
                onResultSelect={compareMode ? comparison.addPlayer : null}
                placeholder={compareMode ? "Add a player to compare" : null}
              />
              {playerData && (
                <div className="flex flex-wrap items-center gap-3">
                  {!compareMode && (
                    <>
                      <label className="block min-w-[9rem] flex-1">
                        <span className="sr-only">Season</span>
                        <AppSelect
                          placeholder="Season"
                          value={
                            isCareer
                              ? CAREER_OPTION
                              : String(playerData.player.season)
                          }
                          onChange={(event) =>
                            handleSeasonChange(event.target.value)
                          }
                          className="app-field w-full px-4 py-3.5 pr-10 text-base normal-case tracking-normal text-white light:text-gray-900"
                        >
                          <option value={CAREER_OPTION}>Career</option>
                          {playerData.availableSeasons.map(
                            (availableSeason) => (
                              <option
                                key={availableSeason}
                                value={availableSeason}
                              >
                                {playerUtils.formatSeasonLabel(
                                  availableSeason,
                                  currentSeason,
                                  playerData.combinedSeason
                                )}
                              </option>
                            )
                          )}
                        </AppSelect>
                      </label>
                      <RemixToggle
                        team={playerData.player.team}
                        season={isCareer ? null : playerData.player.season}
                        profileKey={`${playerId}-${isCareer ? "career" : playerData.player.season}`}
                      />
                    </>
                  )}
                  {compareToggle}
                </div>
              )}
            </div>
          ) : (
            <>
              <GeneralSearch
                scope="players"
                onResultSelect={compareMode ? comparison.addPlayer : null}
                headerAction={compareToggle}
                placeholder={compareMode ? "Add a player to compare" : null}
              />
              {!compareMode && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                  <TopPlayersSection
                    title="Top Forwards"
                    position="F"
                    className="fade-in-up"
                  />
                  <TopPlayersSection
                    title="Top Defensemen"
                    position="D"
                    className="fade-in-up"
                  />
                  <TopPlayersSection
                    title="Top Goalies"
                    position="G"
                    className="fade-in-up"
                  />
                </div>
              )}
            </>
          )}

          {compareMode && (
            <PlayerComparison
              entries={compareEntries}
              error={comparison.error}
              onRemove={comparison.remove}
              onReset={comparison.reset}
              onSeasonChange={comparison.changeSeason}
              onSwap={comparison.swap}
              onShareClick={() => setShowShareableModal(true)}
            />
          )}

          {error && (
            <div className="liquid-glass-strong rounded-[32px] border border-rose-400/20 p-6 text-center">
              <p className="font-semibold text-rose-300 light:text-rose-700">
                {error}
              </p>
              <p className="mt-1 text-sm text-gray-400 light:text-gray-600">
                Check that the local player data files have been generated and
                the API is running.
              </p>
            </div>
          )}

          {playerData && !compareMode && (
            <>
              <section
                className="space-y-4 sm:space-y-6"
                aria-label="Player overview"
              >
                <div className="flex flex-col gap-4 sm:gap-6 lg:flex-row lg:items-stretch">
                  <div className="w-full min-w-0 lg:flex lg:flex-1">
                    <PlayerHeader
                      player={playerData.player}
                      biometrics={playerData.biometrics}
                      isCareer={isCareer}
                      combined={combined}
                      currentSeason={currentSeason}
                      onShareClick={() => setShowShareableModal(true)}
                    />
                  </div>
                  <div className="w-full shrink-0 lg:flex lg:w-96">
                    {isCareer ? (
                      <ImpactTrendCard
                        trend={playerData.impactTrend}
                        currentSeason={currentSeason}
                        role={playerData.player.role}
                        onIceRating={onIceRating}
                        tooltipTitle={impactTooltip.title}
                        onSeasonClick={handleSeasonChange}
                      />
                    ) : (
                      <WarPercentileCard
                        role={playerData.player.role}
                        warPercentile={
                          playerData.player.impactPercentile ??
                          playerData.player.warPercentile
                        }
                        onIceRating={onIceRating}
                        tooltipTitle={impactTooltip.title}
                        tooltipText={
                          isBlended
                            ? impactTooltip.combined
                            : impactTooltip.season
                        }
                      />
                    )}
                  </div>
                </div>
                <CountingStats stats={playerData.stats} />
              </section>

              <section className="space-y-4 sm:space-y-6">
                {isGoalie ? (
                  <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <div className="md:col-span-2 lg:col-span-1">
                      <PlayerTendenciesCard
                        tendencies={playerData.tendencies}
                        shotMap={goalieShotMap}
                        shotMapPending={goalieShotMapPending}
                        bar
                      />
                    </div>
                    {qualityCards}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
                    <div
                      className={`md:col-span-2 ${playerData.difficulty ? "lg:col-span-1" : ""}`}
                    >
                      <PlayerTendenciesCard
                        tendencies={playerData.tendencies}
                        compact={Boolean(playerData.difficulty)}
                        shotMix={playerData.shotMix}
                      />
                    </div>
                    {playerData.difficulty && (
                      <div className="md:col-span-2 lg:col-span-1">
                        <PlayerDifficultyCard
                          difficulty={playerData.difficulty}
                          position={playerData.player.position}
                          isCareer={isCareer}
                          linesHref={`/players/v2/${playerId}/lines${
                            isCareer
                              ? ""
                              : `?season=${playerData.player.season}`
                          }`}
                        />
                      </div>
                    )}
                    {qualityCards}
                  </div>
                )}
              </section>

              {isCareer ? (
                <section className="space-y-4 sm:space-y-6">
                  <SimilarPlayersSection
                    players={playerData.similarCareers || []}
                    playerHref={similarCareerHref}
                    onPlayerClick={scrollToTop}
                    title={
                      playerData.similarCareersThroughAge
                        ? `Most Similar Careers Through Age ${playerData.similarCareersThroughAge}`
                        : "Most Similar Careers"
                    }
                    tooltipTitle="Career Similarity"
                    spotlight={pwhlSpotlight}
                    tooltipText="Careers are compared through the same age: this player's seasons so far against every other player's seasons up to that age, on ice-time-weighted playing style and impact, plus peak impact, longevity and per-game production, against the same position. Players must have played at that age and have data from about the same starting age."
                  />
                  <CareerSeasonsTable
                    seasons={playerData.seasons}
                    currentSeason={currentSeason}
                    isGoalie={isGoalie}
                    onSeasonClick={handleSeasonChange}
                  />
                </section>
              ) : (
                <section className="space-y-4 sm:space-y-6">
                  {!isGoalie && (
                    <EdgeStats
                      edgeValues={playerData.edgeValues}
                      edgePercentiles={playerData.edgePercentiles}
                    />
                  )}
                  <SimilarPlayersSection
                    players={playerData.similarPlayers || []}
                    title={SIMILAR_SEASON_TITLES[playerData.player.position]}
                    playerHref={similarSeasonHref}
                    onPlayerClick={scrollToTop}
                    filterYear={similarSeason}
                    spotlight={pwhlSpotlight}
                    onFilterYearChange={(value) =>
                      updateParam("similarSeason", value)
                    }
                  />
                </section>
              )}
            </>
          )}
        </main>

        <Footer />
      </div>

      <ShareableModal
        isOpen={showShareableModal}
        onClose={() => setShowShareableModal(false)}
        fileName={shareFileName}
      >
        {compareMode && compareEntries.every((entry) => entry?.data) ? (
          <PlayerComparisonShareablePreview entries={compareEntries} />
        ) : (
          playerData && (
            <PlayerProfileShareablePreview
              isCareer={isCareer}
              combined={combined}
              currentSeason={currentSeason}
              onIceRatingKey={onIceRatingKey}
              impactTrend={playerData.impactTrend}
              player={playerData.player}
              biometrics={playerData.biometrics}
              tendencies={playerData.tendencies}
              shotMix={isGoalie ? null : playerData.shotMix}
              offensiveQuality={
                isGoalie
                  ? playerData.quality.goaltending
                  : playerData.quality.offensive
              }
              defensiveQuality={
                isGoalie
                  ? playerData.quality.shotsFaced
                  : playerData.quality.defensive
              }
              difficulty={playerData.difficulty}
              stats={playerData.stats}
              edgeValues={isCareer ? null : playerData.edgeValues}
              edgePercentiles={isCareer ? null : playerData.edgePercentiles}
              similarPlayers={
                (isCareer
                  ? playerData.similarCareers
                  : playerData.similarPlayers) || []
              }
              shotMap={goalieShotMap}
              pwhlSpotlight={pwhlSpotlight}
            />
          )
        )}
      </ShareableModal>
    </div>
  );
};
