import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import {
  Activity,
  History,
  Loader2,
  Shield,
  Target,
  Users,
} from "lucide-react";
import { AppSelect } from "components/ui/AppSelect";
import { ShareableModal } from "components/ui/ShareableModal";
import { withMostGamesTeam } from "features/players/components/careerBest";
import { CountingStats } from "features/players/components/CountingStats";
import { ImpactTrendCard } from "features/players/components/ImpactTrendCard";
import { OnIceRatingRow } from "features/players/components/OnIceRatingRow";
import { DEFAULT_ON_ICE_RATING } from "features/players/components/onIceRatings";
import { PlayerQualityCard } from "features/players/components/PlayerQualityCard";
import { PlayerTendenciesCard } from "features/players/components/PlayerTendenciesCard";
import { WarPercentileCard } from "features/players/components/WarPercentileCard";
import { pwhlApi } from "features/pwhl/api";
import { pickerSeasonLabel } from "features/pwhl/format";
import { withQualityCaveats } from "features/pwhl/qualityCaveats";
import {
  PwhlLayout,
  PwhlMessage,
  PwhlPanel,
} from "features/pwhl/components/PwhlLayout";
import { PwhlRookieProfile } from "features/pwhl/components/PwhlRookieProfile";
import { PwhlSearch } from "features/pwhl/components/PwhlSearch";
import {
  hasPwhlUsage,
  PwhlUsageCard,
} from "features/pwhl/components/PwhlUsageCard";
import {
  PwhlPlayerShareCard,
  PwhlRookieShareCard,
  shareFileName,
} from "features/pwhl/components/PwhlShare";
import {
  PwhlPlayerHeader,
  SeasonsTable,
  SimilarPlayers,
} from "features/pwhl/components/PwhlPlayers";

const CAREER = "career";
const IMPACT_TOOLTIP = {
  goalie:
    "Season impact from save quality, goals saved above expected, danger-tier saves and workload, ranked against eligible PWHL goalies.",
  skater:
    "Season impact from production, on-ice goal results, defensive play, Tilt and Shift Value Added, ranked against eligible PWHL skaters at the same position. A short PWHL season is noisy, so a low season is lifted toward the player's likely level by how much impact carries over from one season to the next.",
};
const onIceRatingNote = (isCareer, isCombined) => {
  if (isCareer) return "Career average, weighted by ice time.";
  return isCombined
    ? "Average of both seasons, weighted by ice time."
    : undefined;
};
const SIMILAR_TITLES = {
  F: "Similar Forwards",
  D: "Similar Defenders",
  G: "Similar Goalies",
};

const usePlayer = (playerId, season, similarSeason, setSearchParams) => {
  const [state, setState] = useState({
    data: null,
    career: false,
    error: "",
    loading: true,
  });
  useEffect(() => {
    let cancelled = false;
    const career = !season;
    setState((previous) => ({ ...previous, loading: true, error: "" }));
    const load = season
      ? pwhlApi.player(playerId, season, similarSeason)
      : pwhlApi.career(playerId);
    load
      .then((data) => {
        if (cancelled) return;
        if (career && data.player?.firstYear) {
          setSearchParams(
            { season: String(data.player.season) },
            { replace: true }
          );
          return;
        }
        setState({ data, career, error: "", loading: false });
      })
      .catch((error) => {
        if (cancelled) return;
        // A rostered veteran may not have played this season yet.
        const latest = error.availableSeasons?.[0];
        if (error.status === 404 && latest && Number(season) > latest) {
          setSearchParams({ season: String(latest) }, { replace: true });
          return;
        }
        setState({ data: null, career, error: error.message, loading: false });
      });
    return () => {
      cancelled = true;
    };
  }, [playerId, season, similarSeason, setSearchParams]);
  return state;
};

const QualityCards = ({ data, isGoalie, subtitle }) => (
  <>
    <PlayerQualityCard
      title={isGoalie ? "Goaltending Quality" : "Offensive Quality"}
      icon={Target}
      stats={isGoalie ? data.quality.goaltending : data.quality.offensive}
      type={isGoalie ? "shotStopping" : "offensive"}
      subtitle={subtitle}
    />
    <PlayerQualityCard
      title={isGoalie ? "Shots Faced" : "Defensive Quality"}
      icon={isGoalie ? Activity : Shield}
      stats={
        isGoalie
          ? data.quality.shotsFaced
          : withQualityCaveats(data.quality.defensive)
      }
      type={isGoalie ? "workload" : "defensive"}
      subtitle={subtitle}
    />
  </>
);

export const PwhlPlayer = () => {
  const { playerId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const season = searchParams.get("season");
  const similarSeason = searchParams.get("similarSeason");
  const { data, career, error, loading } = usePlayer(
    playerId,
    season,
    similarSeason,
    setSearchParams
  );
  const isCareer = data ? career : !season;
  const isGoalie = data?.player?.position === "G";
  const isRookie = Boolean(data?.rookie);
  const showUsage = !isGoalie && hasPwhlUsage(data);
  const [sharing, setSharing] = useState(false);
  const [onIceRatingKey, setOnIceRatingKey] = useState(DEFAULT_ON_ICE_RATING);
  const isCombined =
    data?.player?.firstSeason !== undefined &&
    data.player.firstSeason !== data.player.lastSeason;
  const onIceRating = (
    <OnIceRatingRow
      player={data?.player}
      careerSeasons={isCareer ? data?.seasons : null}
      selectedKey={onIceRatingKey}
      onSelect={setOnIceRatingKey}
      note={onIceRatingNote(isCareer, isCombined)}
      aboutPath="/pwhl/about"
    />
  );

  useEffect(() => {
    document.title = data
      ? `${data.player.name} | PWHL | Blue Line Breakdown`
      : "PWHL | Blue Line Breakdown";
  }, [data]);

  const changeSeason = (value) => {
    setSearchParams(value === CAREER ? {} : { season: String(value) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // The early-season picker can omit an uncombined current profile.
  const seasons = [...(data?.availableSeasons || [])];
  const profileSeason = data?.player?.season;
  if (!isCareer && profileSeason && !seasons.includes(profileSeason)) {
    seasons.unshift(profileSeason);
  }
  const seasonOptions = [
    ...(data?.player?.firstYear ? [] : [{ value: CAREER, label: "Career" }]),
    ...seasons.map((value) => ({
      value: String(value),
      label: pickerSeasonLabel(value, data?.combinedSeason),
    })),
  ];

  return (
    <>
      <PwhlLayout>
        <div
          className={`grid gap-4 ${isRookie ? "" : "sm:grid-cols-[1fr_220px]"}`}
        >
          <PwhlSearch />
          <div
            className={`liquid-glass-strong rounded-[32px] p-4 ${isRookie ? "hidden" : ""}`}
          >
            <AppSelect
              placeholder="Season"
              value={season || CAREER}
              onChange={(event) => changeSeason(event.target.value)}
              className="app-field w-full px-4 py-3.5 pr-10 text-base normal-case tracking-normal text-white light:text-gray-900"
            >
              {seasonOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </AppSelect>
          </div>
        </div>

        {loading && !data && (
          <div className="flex justify-center py-16">
            <Loader2 className="pwhl-accent-text h-10 w-10 animate-spin" />
          </div>
        )}
        {error && <PwhlMessage tone="error">{error}</PwhlMessage>}

        {data && isRookie && (
          <PwhlRookieProfile
            data={data}
            onShareClick={() => setSharing(true)}
          />
        )}

        {data && !isRookie && (
          <div
            className={`content-reveal space-y-4 transition-opacity sm:space-y-6 ${loading ? "opacity-60" : ""}`}
          >
            <section className="space-y-4 sm:space-y-6">
              <div className="flex flex-col gap-4 sm:gap-6 lg:flex-row lg:items-stretch">
                <div className="w-full min-w-0 lg:flex lg:flex-1">
                  <PwhlPlayerHeader
                    player={
                      isCareer
                        ? withMostGamesTeam(data.player, data.seasons)
                        : data.player
                    }
                    biometrics={data.biometrics}
                    isCareer={isCareer}
                    onShareClick={() => setSharing(true)}
                  />
                </div>
                <div className="w-full shrink-0 lg:flex lg:w-96">
                  {isCareer ? (
                    <ImpactTrendCard
                      trend={data.impactTrend}
                      seasons={data.seasons}
                      role={data.player.role}
                      onIceRating={onIceRating}
                      tooltipTitle="PWHL Player Impact"
                      onSeasonClick={changeSeason}
                    />
                  ) : (
                    <WarPercentileCard
                      role={data.player.role}
                      warPercentile={data.player.impactPercentile}
                      onIceRating={onIceRating}
                      tooltipTitle="PWHL Player Impact"
                      tooltipText={
                        isGoalie ? IMPACT_TOOLTIP.goalie : IMPACT_TOOLTIP.skater
                      }
                    />
                  )}
                </div>
              </div>
              <CountingStats stats={data.stats} />
            </section>

            <section
              className={`grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 ${
                isGoalie ? "lg:grid-cols-3" : ""
              }`}
            >
              <div
                className={
                  isGoalie || showUsage
                    ? "md:col-span-2 lg:col-span-1"
                    : "md:col-span-2"
                }
              >
                <PlayerTendenciesCard
                  tendencies={data.tendencies}
                  shotMix={data.shotMix}
                  compact={showUsage}
                  bar={isGoalie}
                  shotMap={isGoalie ? data.shotMap : null}
                />
              </div>
              {showUsage && (
                <div className="md:col-span-2 lg:col-span-1">
                  <PwhlUsageCard
                    usage={data.usage}
                    shotLocations={data.shotLocations}
                  />
                </div>
              )}
              <QualityCards
                data={data}
                isGoalie={isGoalie}
                subtitle={
                  isCareer
                    ? "career percentile, weighted by ice time"
                    : undefined
                }
              />
            </section>

            {isCareer ? (
              <>
                <PwhlPanel title="Most Similar Careers" icon={Users}>
                  <SimilarPlayers
                    players={data.similarCareers || []}
                    nhlComparable={data.nhlComparable}
                    career
                  />
                </PwhlPanel>
                <PwhlPanel title="Seasons" icon={History}>
                  <SeasonsTable
                    seasons={data.seasons}
                    isGoalie={isGoalie}
                    playerId={data.player.playerId}
                  />
                </PwhlPanel>
              </>
            ) : (
              <PwhlPanel
                title={
                  data.player.twoWay
                    ? "Similar Skaters"
                    : SIMILAR_TITLES[data.player.position]
                }
                icon={Users}
              >
                <SimilarPlayers
                  players={data.similarPlayers || []}
                  nhlComparable={data.nhlComparable}
                />
              </PwhlPanel>
            )}
          </div>
        )}
      </PwhlLayout>
      <ShareableModal
        isOpen={sharing && Boolean(data)}
        onClose={() => setSharing(false)}
        fileName={data ? shareFileName(data, isCareer) : "pwhl-player"}
      >
        {data &&
          (isRookie ? (
            <PwhlRookieShareCard data={data} />
          ) : (
            <PwhlPlayerShareCard
              data={data}
              isCareer={isCareer}
              onIceRatingKey={onIceRatingKey}
            />
          ))}
      </ShareableModal>
    </>
  );
};
