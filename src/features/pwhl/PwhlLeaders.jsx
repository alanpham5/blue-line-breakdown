import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Loader2, Trophy } from "lucide-react";
import { AppSelect } from "components/ui/AppSelect";
import { PlayerTable } from "features/players/leaderboard/PlayerTable";
import { PercentileScopeToggle } from "features/players/leaderboard/PercentileScopeToggle";
import {
  LEAGUE_SCOPE,
  TEAM_SCOPE,
  percentileScopeFromParam,
  playersForScope,
} from "features/players/leaderboard/teamRelative";
import {
  playersWithRoles,
  roleOptions,
  rolesFromParam,
  rolesToParam,
} from "features/players/leaderboard/roleFilter";
import { pwhlApi } from "features/pwhl/api";
import {
  POSITION_PLURALS,
  playerPath,
  pickerSeasonLabel,
} from "features/pwhl/format";
import { PwhlLayout, PwhlMessage } from "features/pwhl/components/PwhlLayout";
import { Headshot } from "features/pwhl/components/PwhlPlayers";

const ALL_TEAMS = "ALL";
const POSITIONS = ["F", "D", "G"];
const ACCENT = "pwhl-accent-text";

const SKATER_METRIC_GROUPS = [
  {
    type: "offensive",
    keys: ["PLAY_DRV", "PP_USAGE", "SHOT_TAL", "O_ENTRY"],
  },
  {
    type: "defensive",
    keys: ["POS_CTRL", "TAKE", "CH_SUP", "D_ENTRY_SUP", "D_EXIT_P"],
  },
  { type: "deployment", keys: ["SAF_PCT", "PP_TOI", "PK_TOI"] },
  {
    type: "shotMix",
    keys: [
      "I_SA",
      "AVG_DIST",
      "SHOT_WRIST",
      "SHOT_SNAP",
      "SHOT_SLAP",
      "SHOT_BACK",
      "SHOT_TIP",
    ],
  },
  { type: "tendencies", keys: ["SHOT_FREQ", "PASS_FREQ", "PHYS", "BLK"] },
];

const GOALIE_METRIC_GROUPS = [
  {
    type: "shotStopping",
    keys: ["SV_PCT", "GSAX", "LD_SV", "MD_SV", "HD_SV", "GA_60"],
  },
  {
    type: "workload",
    keys: [
      "WORKLOAD",
      "LD_SA",
      "MD_SA",
      "HD_SA",
      "xGA_60",
      "REB_CTRL",
      "FREEZE",
    ],
  },
];

const leaderHref = (player) => playerPath(player.playerId, player.season);

const LeaderAvatar = ({ player }) => (
  <Headshot
    src={player.headshot}
    name={player.name}
    team={player.team}
    size="h-8 w-8"
  />
);

const teamOptions = (players) =>
  [...new Set(players.map((player) => player.team).filter(Boolean))].sort();

const useLeaderboard = (position, season) => {
  const [state, setState] = useState({ data: null, error: "", loading: true });
  useEffect(() => {
    let cancelled = false;
    setState((previous) => ({ ...previous, loading: true, error: "" }));
    pwhlApi
      .leaderboard(position, season)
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
  }, [position, season]);
  return state;
};

const fieldClassName =
  "app-field w-full px-4 py-3 pr-10 text-base normal-case tracking-normal text-white light:text-gray-900";

export const PwhlLeaders = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const position = (searchParams.get("position") || "F").toUpperCase();
  const season = searchParams.get("season");
  const teamParam = (searchParams.get("team") || ALL_TEAMS).toUpperCase();
  const scope = percentileScopeFromParam(searchParams.get("scope"));
  const { data, error, loading } = useLeaderboard(position, season);

  useEffect(() => {
    document.title = "PWHL Leaders | Blue Line Breakdown";
  }, []);

  const teams = useMemo(() => (data ? teamOptions(data.players) : []), [data]);
  const team = teams.includes(teamParam) ? teamParam : ALL_TEAMS;
  const availableRoles = useMemo(
    () => roleOptions(data?.players || []),
    [data]
  );
  const rolesParam = searchParams.get("roles");
  const roles = useMemo(
    () => rolesFromParam(rolesParam, availableRoles),
    [rolesParam, availableRoles]
  );
  const players = useMemo(() => {
    const rows = playersWithRoles(
      playersForScope(data?.players || [], scope),
      roles
    );
    return team === ALL_TEAMS
      ? rows
      : rows.filter((player) => player.team === team);
  }, [data, team, scope, roles]);

  const setParam = (key, value, reset = []) => {
    const params = new URLSearchParams(searchParams);
    if (value === null || value === ALL_TEAMS || value === LEAGUE_SCOPE)
      params.delete(key);
    else params.set(key, value);
    reset.forEach((name) => params.delete(name));
    setSearchParams(params);
  };

  return (
    <PwhlLayout>
      <div className="liquid-glass-strong rounded-[32px] p-5 sm:p-6 lg:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Trophy className="pwhl-accent-text h-6 w-6" />
            <h2 className="text-2xl font-bold tracking-display pwhl-accent-text">
              {POSITION_PLURALS[position]} Rankings
            </h2>
          </div>
          <PercentileScopeToggle
            value={scope}
            onChange={(value) => setParam("scope", value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <AppSelect
            placeholder="Position"
            value={position}
            onChange={(event) =>
              setParam("position", event.target.value, [
                "season",
                "team",
                "roles",
              ])
            }
            className={fieldClassName}
          >
            {POSITIONS.map((value) => (
              <option key={value} value={value}>
                {POSITION_PLURALS[value]}
              </option>
            ))}
          </AppSelect>
          <AppSelect
            placeholder="Season"
            value={data?.season ? String(data.season) : ""}
            onChange={(event) => setParam("season", event.target.value)}
            className={fieldClassName}
          >
            {(data?.availableSeasons || []).map((value) => (
              <option key={value} value={String(value)}>
                {pickerSeasonLabel(value, data?.combinedSeason)}
              </option>
            ))}
          </AppSelect>
          <AppSelect
            placeholder="Team"
            value={team}
            onChange={(event) => setParam("team", event.target.value)}
            className={fieldClassName}
          >
            <option value={ALL_TEAMS}>All teams</option>
            {teams.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </AppSelect>
          <AppSelect
            multiple
            placeholder="Role"
            clearLabel="All roles"
            value={roles}
            onChange={(e) => setParam("roles", rolesToParam(e.target.value))}
            disabled={availableRoles.length === 0}
            className={fieldClassName}
          >
            {availableRoles.map((role) => (
              <option key={role} value={role}>
                {role}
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
      {data && players.length > 0 && (
        <div
          className={`content-reveal transition-opacity ${loading ? "opacity-60" : ""}`}
        >
          <PlayerTable
            key={`${data.position}-${data.season}-${team}`}
            players={players}
            position={data.position}
            metricGroups={
              data.position === "G"
                ? GOALIE_METRIC_GROUPS
                : SKATER_METRIC_GROUPS
            }
            playerHref={leaderHref}
            Avatar={LeaderAvatar}
            showWeight={false}
            showOnIceRatings={false}
            accent={ACCENT}
            teamRelative={scope === TEAM_SCOPE}
            showGroupHeaders
            filterKey={roles.join()}
          />
        </div>
      )}
      {data && !loading && players.length === 0 && (
        <PwhlMessage>
          {roles.length > 0
            ? "No players match these filters."
            : "No players available for this season."}
        </PwhlMessage>
      )}
    </PwhlLayout>
  );
};
