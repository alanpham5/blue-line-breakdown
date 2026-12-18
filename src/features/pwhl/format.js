export const POSITION_LABELS = { F: "Forward", D: "Defender", G: "Goalie" };
export const POSITION_PLURALS = { F: "Forwards", D: "Defenders", G: "Goalies" };

export const TWO_WAY_LABEL = "Two-Way";

export const positionLabel = (player) =>
  player?.twoWay ? TWO_WAY_LABEL : POSITION_LABELS[player?.position];

export const seasonLabel = (season) =>
  `${season}-${String(Number(season) + 1).slice(-2)}`;

export const careerSpanLabel = (firstSeason, lastSeason) =>
  Number(firstSeason) === Number(lastSeason)
    ? seasonLabel(firstSeason)
    : `${firstSeason}-${String(Number(lastSeason) + 1).slice(-2)}`;

export const playerSeasonLabel = (player) =>
  careerSpanLabel(
    player.firstSeason ?? player.season,
    player.lastSeason ?? player.season
  );

export const pickerSeasonLabel = (season, combinedSeason) =>
  Number(season) === Number(combinedSeason?.season)
    ? careerSpanLabel(combinedSeason.firstSeason, combinedSeason.season)
    : seasonLabel(season);

export const playerPath = (playerId, season) =>
  `/pwhl/players/${playerId}${season ? `?season=${season}` : ""}`;

export const teamPath = (team, season) =>
  `/pwhl/teams/${team}${season ? `?season=${season}` : ""}`;

export const rosterPath = (team, season) =>
  `/pwhl/teams/${team}/roster${season ? `?season=${season}` : ""}`;

export const percent = (value) =>
  value === null || value === undefined ? "–" : Math.round(value);

export const hideBrokenImage = (event) => {
  event.currentTarget.style.visibility = "hidden";
};

export const shortCareerSpanLabel = (firstSeason, lastSeason) =>
  `${String(firstSeason).slice(-2)}-${String(Number(lastSeason) + 1).slice(-2)}`;

export const shortSeasonLabel = (season) =>
  shortCareerSpanLabel(season, season);
