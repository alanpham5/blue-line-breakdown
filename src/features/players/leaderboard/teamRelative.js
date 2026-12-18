import { normalQuantile } from "utils/normalDistribution";

export const LEAGUE_SCOPE = "league";
export const TEAM_SCOPE = "team";

export const PERCENTILE_SCOPES = [
  { value: LEAGUE_SCOPE, label: "League", title: "League percentiles" },
  {
    value: TEAM_SCOPE,
    label: "Team relative",
    title:
      "Standard deviations above or below the player's team average, in league standard deviations",
  },
];

export const percentileScopeFromParam = (param) =>
  param === TEAM_SCOPE ? TEAM_SCOPE : LEAGUE_SCOPE;

const MIN_PERCENTILE = 0.5;
const MAX_PERCENTILE = 99.5;

export const leagueZScore = (percentile) =>
  normalQuantile(
    Math.min(MAX_PERCENTILE, Math.max(MIN_PERCENTILE, percentile)) / 100
  );

const mean = (values) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

const teamDeviation = (teammates, read, player) => {
  const percentile = read(player);
  if (percentile == null) return null;
  const teamScores = teammates
    .map(read)
    .filter((other) => other != null)
    .map(leagueZScore);
  if (teamScores.length < 2) return null;
  return leagueZScore(percentile) - mean(teamScores);
};

const rostersByTeam = (players) => {
  const rosters = new Map();
  players.forEach((player) => {
    if (!player.team) return;
    rosters.set(player.team, [...(rosters.get(player.team) || []), player]);
  });
  return rosters;
};

export const withTeamDeviations = (players) => {
  const rosters = rostersByTeam(players);
  return players.map((player) => {
    const teammates = rosters.get(player.team) || [player];
    const metrics = Object.fromEntries(
      Object.keys(player.metrics || {}).map((key) => [
        key,
        teamDeviation(teammates, (other) => other.metrics?.[key], player),
      ])
    );
    return {
      ...player,
      metrics,
      shiftValueAdded: teamDeviation(
        teammates,
        (other) => other.shiftValueAddedPercentile,
        player
      ),
      tilt: teamDeviation(teammates, (other) => other.tiltPercentile, player),
    };
  });
};

export const playersForScope = (players, scope) =>
  scope === TEAM_SCOPE ? withTeamDeviations(players) : players;
