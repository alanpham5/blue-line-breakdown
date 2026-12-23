import { playerUtils } from "../../../utils/playerUtils";

const MIN_GAMES_EXCLUSIVE = 10;

export const BEST_SEASON_NOTE = `Best season with more than ${MIN_GAMES_EXCLUSIVE} games played.`;

export const formatShortSeason = (season, currentSeason = null) =>
  playerUtils.isCurrentSeason(season, currentSeason)
    ? "Current"
    : `${String(season).slice(2)}-${String(season + 1).slice(2)}`;

export const bestSeasonLabel = (season, currentSeason = null) =>
  `Best · ${formatShortSeason(season, currentSeason)}`;

const isQualified = (line, key) =>
  typeof line[key] === "number" &&
  Number(line.stats?.gamesPlayed) > MIN_GAMES_EXCLUSIVE;

export const topQualifiedSeason = (seasons, key) =>
  (seasons || [])
    .filter((line) => isQualified(line, key))
    .reduce((top, line) => (!top || line[key] > top[key] ? line : top), null);

const teamTenures = (seasons) => {
  const tenures = new Map();
  (seasons || [])
    .filter((line) => line.team)
    .forEach((line) => {
      const tenure = tenures.get(line.team) || { latestLine: line, games: 0 };
      if (line.season > tenure.latestLine.season) tenure.latestLine = line;
      tenure.games += Number(line.stats?.gamesPlayed) || 0;
      tenures.set(line.team, tenure);
    });
  return [...tenures.values()];
};

const isLongerTenure = (tenure, other) =>
  tenure.games > other.games ||
  (tenure.games === other.games &&
    tenure.latestLine.season > other.latestLine.season);

export const withMostGamesTeam = (player, seasons) => {
  const longest = teamTenures(seasons).reduce(
    (top, tenure) => (!top || isLongerTenure(tenure, top) ? tenure : top),
    null
  );
  if (!longest) return player;
  const { team, season, teamName, teamLogo } = longest.latestLine;
  return { ...player, team, season, teamName, teamLogo, teamHasPage: true };
};
