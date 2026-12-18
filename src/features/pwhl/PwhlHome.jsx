import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Shield, Trophy } from "lucide-react";
import { AppSelect } from "components/ui/AppSelect";
import { SkeletonHandoff } from "components/ui/SkeletonHandoff";
import { pwhlApi } from "features/pwhl/api";
import {
  POSITION_PLURALS,
  hideBrokenImage,
  percent,
  pickerSeasonLabel,
  playerPath,
  seasonLabel,
  teamPath,
} from "features/pwhl/format";
import {
  PwhlLayout,
  PwhlLoadingScreen,
  PwhlMessage,
  PwhlPanel,
} from "features/pwhl/components/PwhlLayout";
import { PwhlSearch } from "features/pwhl/components/PwhlSearch";
import { Headshot } from "features/pwhl/components/PwhlPlayers";
import { FitText } from "features/pwhl/components/FitText";

const POSITIONS = ["F", "D", "G"];

let hasShownHomeContent = false;

const useLoad = (load, deps, enabled = true) => {
  const [state, setState] = useState({ data: null, error: "", loading: true });
  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    setState((previous) => ({ ...previous, loading: true, error: "" }));
    load()
      .then(
        (data) => !cancelled && setState({ data, error: "", loading: false })
      )
      .catch(
        (error) =>
          !cancelled &&
          setState({ data: null, error: error.message, loading: false })
      );
    return () => {
      cancelled = true;
    };
  }, [...deps, enabled]);
  return state;
};

const SkeletonBar = ({ className = "" }) => (
  <div className={`bg-white/10 light:bg-slate-200 ${className}`} />
);

const LeaderColumnSkeleton = ({ rows = 5 }) => (
  <div className="animate-pulse">
    <SkeletonBar className="mb-3 ml-2 h-3 w-20 rounded" />
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="flex items-center gap-3 px-2 py-2">
        <SkeletonBar className="h-3 w-4 rounded" />
        <SkeletonBar className="h-10 w-10 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <SkeletonBar className="h-4 w-28 rounded-lg" />
          <SkeletonBar className="h-3 w-16 rounded-lg" />
        </div>
        <SkeletonBar className="h-5 w-10 rounded-lg" />
      </div>
    ))}
  </div>
);

const TeamGridSkeleton = ({ tiles = 12 }) => (
  <div className="grid animate-pulse grid-cols-2 gap-2 sm:grid-cols-4">
    {Array.from({ length: tiles }).map((_, index) => (
      <div key={index} className="flex flex-col items-center gap-2 px-3 py-4">
        <SkeletonBar className="h-16 w-16 rounded-full" />
        <SkeletonBar className="h-5 w-24 rounded-lg" />
      </div>
    ))}
  </div>
);

const SeasonSelectSkeleton = () => (
  <div className="animate-pulse">
    <SkeletonBar className="h-14 w-36 rounded-[26px]" />
  </div>
);

const SeasonSelect = ({ seasons, value, onChange }) => (
  <div className="w-36">
    <AppSelect
      placeholder="Season"
      value={value ? String(value) : ""}
      onChange={(event) => onChange(event.target.value)}
      className="app-field w-full px-4 py-2 pr-10 text-sm normal-case tracking-normal text-white light:text-gray-900"
    >
      {seasons.map((season) => (
        <option key={season} value={String(season)}>
          {seasonLabel(season)}
        </option>
      ))}
    </AppSelect>
  </div>
);

const LeaderRow = ({ player, rank }) => (
  <Link
    to={playerPath(player.playerId, player.season)}
    className="flex items-center gap-3 rounded-2xl px-2 py-2 transition hover:bg-white/[0.05] light:hover:bg-slate-900/[0.04]"
  >
    <span className="w-5 text-right text-sm font-bold text-gray-500">
      {rank}
    </span>
    <Headshot
      src={player.headshot}
      name={player.name}
      team={player.team}
      size="h-10 w-10"
    />
    <div className="min-w-0 flex-1">
      <FitText className="font-semibold text-white light:text-gray-900">
        {player.name}
      </FitText>
      <div className="text-xs text-gray-400 light:text-gray-500">
        {player.team} · {player.gamesPlayed} GP
      </div>
    </div>
    <span className="pwhl-accent-text text-lg font-extrabold tabular-nums">
      {percent(player.impactPercentile)}
    </span>
  </Link>
);

const LeaderColumn = ({ position, season, limit }) => {
  const { data, error } = useLoad(
    () => pwhlApi.leaderboard(position, season),
    [position, season],
    Boolean(season)
  );
  if (error) return <p className="text-sm text-rose-300">{error}</p>;
  return (
    <SkeletonHandoff
      loading={!data}
      skeleton={<LeaderColumnSkeleton rows={limit} />}
    >
      <h3 className="mb-2 px-2 text-xs font-bold text-gray-400 light:text-gray-500">
        {POSITION_PLURALS[position]}
      </h3>
      {data?.players.slice(0, limit).map((player, index) => (
        <LeaderRow key={player.playerId} player={player} rank={index + 1} />
      ))}
    </SkeletonHandoff>
  );
};

const TeamTile = ({ team, season }) => (
  <Link
    to={teamPath(team.team, season)}
    className="flex flex-col items-center gap-2 rounded-3xl px-3 py-4 text-center transition hover:-translate-y-1 hover:bg-white/[0.05] light:hover:bg-slate-900/[0.04]"
  >
    <img
      src={team.logo}
      alt={team.name}
      onError={hideBrokenImage}
      className="h-16 w-16 object-contain"
    />
    <span className="text-sm font-semibold text-white light:text-gray-900">
      {team.name}
    </span>
  </Link>
);

const TeamGrid = ({ season }) => {
  const { data, error } = useLoad(
    () => pwhlApi.teams(season),
    [season],
    Boolean(season)
  );
  if (error) return <p className="text-sm text-rose-300">{error}</p>;
  return (
    <SkeletonHandoff loading={!data} skeleton={<TeamGridSkeleton />}>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {data?.teamResults.map((team) => (
          <TeamTile key={team.team} team={team} season={data.season} />
        ))}
      </div>
    </SkeletonHandoff>
  );
};

const useDefaultSeason = () => {
  const leaders = useLoad(() => pwhlApi.leaderboard("F"), []);
  const seasons = useLoad(() => pwhlApi.teamSeasons(), []);
  return {
    leaderSeason: leaders.data?.season,
    leaderSeasons: leaders.data?.availableSeasons || [],
    leaderCombinedSeason: leaders.data?.combinedSeason,
    teamSeasons: seasons.data?.seasons || [],
    error: leaders.error || seasons.error,
  };
};

export const PwhlHome = () => {
  const { leaderSeason, leaderCombinedSeason, teamSeasons, error } =
    useDefaultSeason();
  const [loaderFinished, setLoaderFinished] = useState(hasShownHomeContent);
  const teamSeason = teamSeasons[0] || leaderSeason;
  useEffect(() => {
    document.title = "PWHL | Blue Line Breakdown";
  }, []);
  if (leaderSeason) hasShownHomeContent = true;
  if (!leaderSeason && !error && !loaderFinished) {
    return (
      <PwhlLoadingScreen
        onZamboniCircleComplete={() => setLoaderFinished(true)}
      />
    );
  }
  return (
    <PwhlLayout>
      <PwhlSearch animate />
      {error && <PwhlMessage tone="error">{error}</PwhlMessage>}
      {(leaderSeason || !error) && (
        <>
          <PwhlPanel
            title="Impact Leaders"
            className="fade-in-up-delay-1"
            subtitle={
              leaderSeason
                ? `${pickerSeasonLabel(leaderSeason, leaderCombinedSeason)} season`
                : "Loading season…"
            }
            icon={Trophy}
            action={
              <Link
                to="/pwhl/leaders"
                className="pwhl-accent-text inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold hover:underline"
              >
                All leaders <ArrowRight className="h-4 w-4" />
              </Link>
            }
          >
            <div className="grid gap-4 md:grid-cols-3">
              {POSITIONS.map((position) => (
                <LeaderColumn
                  key={position}
                  position={position}
                  season={leaderSeason}
                  limit={5}
                />
              ))}
            </div>
          </PwhlPanel>
          <PwhlPanel
            title="Teams"
            className="fade-in-up-delay-2"
            subtitle={
              teamSeason
                ? `${seasonLabel(teamSeason)} Season`
                : "Loading season…"
            }
            icon={Shield}
          >
            <TeamGrid season={teamSeason} />
          </PwhlPanel>
        </>
      )}
    </PwhlLayout>
  );
};

export const PwhlTeams = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { leaderSeason, teamSeasons, error } = useDefaultSeason();
  const season = searchParams.get("season") || teamSeasons[0] || leaderSeason;
  useEffect(() => {
    document.title = "PWHL Teams | Blue Line Breakdown";
  }, []);
  return (
    <PwhlLayout>
      <PwhlPanel
        title="Teams"
        icon={Shield}
        action={
          <SkeletonHandoff
            loading={teamSeasons.length === 0 && !error}
            skeleton={<SeasonSelectSkeleton />}
          >
            {teamSeasons.length > 0 && (
              <SeasonSelect
                seasons={teamSeasons}
                value={season}
                onChange={(value) => setSearchParams({ season: value })}
              />
            )}
          </SkeletonHandoff>
        }
      >
        <TeamGrid season={season} />
      </PwhlPanel>
    </PwhlLayout>
  );
};
