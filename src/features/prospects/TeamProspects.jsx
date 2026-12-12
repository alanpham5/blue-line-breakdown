import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Loader2, Sprout } from "lucide-react";
import { apiService } from "lib/api/apiService";
import { Header } from "components/layout/Header";
import { Footer } from "components/layout/Footer";
import { playerUtils } from "utils/playerUtils";
import { currentSeasonStart, seasonSpan } from "utils/season";
import { getOrdinal } from "utils/ordinal";
import { useTheme } from "providers/ThemeContext";
import { ProspectCard } from "features/prospects/components/ProspectCard";
import { ActivityRings } from "features/prospects/components/ActivityRings";
import { ProspectShareablePreview } from "features/prospects/components/ProspectShareablePreview";
import { ShareableModal } from "components/ui/ShareableModal";

const TOP_COUNT = 10;

const TEAM_COUNT = 32;

const FarmSystemCard = ({ system }) => {
  const share = system
    ? (TEAM_COUNT - system.systemRank) / (TEAM_COUNT - 1)
    : 0;
  return (
    <section className="liquid-glass-strong flex h-full flex-col justify-center rounded-[32px] px-6 py-5 xl:min-h-[190px]">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Sprout className="h-7 w-7 shrink-0 text-lime-400 light:text-lime-600" />
          <div className="min-w-0">
            <h2 className="text-2xl font-extrabold leading-tight tracking-display text-white light:text-gray-900">
              Farm System
            </h2>
            <p className="text-sm font-medium text-gray-500">
              of {TEAM_COUNT} teams
            </p>
          </div>
        </div>
        <div className="relative flex h-[88px] w-[88px] shrink-0 items-center justify-center">
          <ActivityRings
            className="absolute inset-0 h-full w-full"
            rings={[
              {
                key: "system",
                share,
                color: "#84cc16",
                glow: "rgba(132,204,22,0.4)",
                trackClassName:
                  "stroke-[rgba(255,255,255,0.08)] light:stroke-slate-200",
              },
            ]}
          />
          <span className="relative text-2xl font-extrabold tabular-nums text-white light:text-gray-900">
            {system ? getOrdinal(system.systemRank) : "–"}
          </span>
        </div>
      </div>
    </section>
  );
};

const prospectCardId = (playerId) => `prospect-${playerId}`;

export const TeamProspects = () => {
  const [searchParams] = useSearchParams();
  const { actualTheme } = useTheme();
  const team = (searchParams.get("team") || "").toUpperCase();
  const focusedProspect = Number(searchParams.get("prospect")) || null;
  const scrolledToRef = useRef(null);
  const season = currentSeasonStart();
  const [data, setData] = useState(null);
  const [system, setSystem] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [sharedProspect, setSharedProspect] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = team
      ? `${playerUtils.getFullTeamName(team, season)} Prospects | Blue Line Breakdown`
      : "Prospects | Blue Line Breakdown";
  }, [team, season]);

  useEffect(() => {
    setShowAll(false);
  }, [team]);

  useEffect(() => {
    if (!team) {
      setError("Pick a team from the Teams page to see its prospects.");
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError("");
    apiService
      .fetchTeamProspects(team, showAll ? 100 : TOP_COUNT)
      .then((result) => active && setData(result))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [team, showAll]);

  useEffect(() => {
    if (!team) return;
    let active = true;
    apiService
      .fetchProspectTeams()
      .then((result) => {
        if (!active) return;
        setSystem(
          (result.teams || []).find((entry) => entry.team === team) || null
        );
      })
      .catch(() => active && setSystem(null));
    return () => {
      active = false;
    };
  }, [team]);

  const teamCardGradient = team
    ? playerUtils.getTeamCardGradient(team, season, actualTheme)
    : undefined;
  const teamLogoUrl = team
    ? playerUtils.getTeamLogoUrl(team, season, actualTheme)
    : null;
  const prospects = data?.prospects || [];
  const hiddenCount = (data?.prospectCount || 0) - prospects.length;
  const focusedLoaded = prospects.some(
    (prospect) => prospect.playerId === focusedProspect
  );

  useEffect(() => {
    if (!focusedProspect || !data || loading) return;
    if (!focusedLoaded) {
      if (hiddenCount > 0) setShowAll(true);
      return;
    }
    const key = `${team}-${focusedProspect}`;
    if (scrolledToRef.current === key) return;
    scrolledToRef.current = key;
    window.requestAnimationFrame(() =>
      document
        .getElementById(prospectCardId(focusedProspect))
        ?.scrollIntoView({ behavior: "smooth", block: "start" })
    );
  }, [data, focusedLoaded, focusedProspect, hiddenCount, loading, team]);

  return (
    <div className="min-h-screen ice-background px-4 pb-10 pt-5 text-white light:text-gray-900 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <Header />
        {team && (
          <Link
            to={`/teams?team=${encodeURIComponent(team)}&season=${season}`}
            className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gray-400 transition-colors hover:text-gray-200 light:text-slate-500 light:hover:text-slate-700"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Team
          </Link>
        )}

        {team && (
          <div className="mb-6 grid items-stretch gap-5 sm:mb-8 xl:grid-cols-[minmax(0,2.55fr)_minmax(365px,1fr)]">
            <div
              className="team-card-surface liquid-glass overflow-hidden rounded-[32px] px-5 py-6 sm:px-7 xl:min-h-[190px]"
              style={{ "--team-card-gradient": teamCardGradient }}
            >
              <div className="relative z-10 flex h-full flex-col items-center justify-center gap-2 text-center md:flex-row md:gap-6 md:text-left">
                <img
                  src={teamLogoUrl}
                  alt={`${playerUtils.getFullTeamName(team, season)} logo`}
                  className="h-24 object-contain team-logo-stroke md:h-28"
                />
                <div className="min-w-0">
                  <h1 className="text-[2rem] font-extrabold tracking-display text-white light:text-gray-900 sm:text-4xl">
                    {playerUtils.getFullTeamName(team, season)}
                  </h1>
                  <div className="mt-2 flex flex-wrap items-center justify-center gap-2 md:justify-start">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-400/15 px-3 py-1 text-sm font-semibold text-lime-300 light:bg-lime-500/15 light:text-lime-700">
                      <Sprout className="h-4 w-4" />
                      {seasonSpan(season)} Prospects
                    </span>
                    {data && (
                      <span className="rounded-full bg-sky-400/15 px-3 py-1 text-sm font-semibold text-sky-300 light:bg-sky-500/15 light:text-sky-700">
                        {data.prospectCount} in the system
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <FarmSystemCard system={system} />
          </div>
        )}

        {loading && !data && (
          <div className="flex flex-col items-center justify-center gap-4 rounded-[32px] liquid-glass p-12">
            <Loader2 className="h-10 w-10 animate-spin text-sky-300 light:text-sky-600" />
            <p className="text-gray-300 light:text-gray-600">
              Ranking prospects...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-[32px] liquid-glass p-6 text-center text-rose-400">
            {error}
          </div>
        )}

        {data && !error && (
          <div
            className={`space-y-4 transition-opacity ${loading ? "opacity-60" : ""}`}
          >
            {prospects.map((prospect) => (
              <div
                key={prospect.playerId}
                id={prospectCardId(prospect.playerId)}
                className="scroll-mt-24"
              >
                <ProspectCard
                  prospect={prospect}
                  onShare={() => setSharedProspect(prospect)}
                />
              </div>
            ))}
            {(hiddenCount > 0 || showAll) && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setShowAll((value) => !value)}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-full bg-lime-400/15 px-5 py-2.5 text-sm font-bold text-lime-300 transition hover:bg-lime-400/25 disabled:opacity-60 light:bg-lime-500/15 light:text-lime-700 light:hover:bg-lime-500/25"
                >
                  {showAll
                    ? `Show top ${TOP_COUNT}`
                    : `Show all ${data.prospectCount} prospects`}
                </button>
              </div>
            )}
          </div>
        )}

        <Footer />
      </div>

      <ShareableModal
        isOpen={Boolean(sharedProspect)}
        onClose={() => setSharedProspect(null)}
        fileName={
          sharedProspect ? `${sharedProspect.name} Prospect Card` : undefined
        }
      >
        {sharedProspect && (
          <ProspectShareablePreview
            prospect={sharedProspect}
            team={team}
            season={season}
          />
        )}
      </ShareableModal>
    </div>
  );
};
