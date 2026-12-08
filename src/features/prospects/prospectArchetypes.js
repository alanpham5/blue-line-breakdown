import {
  Crosshair,
  Flame,
  Gem,
  Hammer,
  Home,
  MoveHorizontal,
  ArrowLeftRight,
  Shovel,
  Share2,
  Shield,
  Sparkles,
  Sprout,
  Tag,
  Ticket,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import {
  LEAGUE_AVERAGE_PIM_PER_GAME,
  LEAGUE_PIM_PER_GAME,
} from "features/prospects/leaguePenaltyRates";

const FULL_SEASON_GAMES = 15;
const MAX_BADGES = 2;
const GOAL_SCORER_SHARE = 0.45;
const AGITATOR_SEASONS = 3;
const AGITATOR_LEAGUE_MULTIPLE = 1.5;

const NHLE_POINTS = {
  F: { lowerQuartile: 9.3, median: 12.7, upperQuartile: 18.3 },
  D: { lowerQuartile: 4.6, median: 7.4, upperQuartile: 11.6 },
};

const PRO_LEAGUES = new Set([
  "NHL",
  "AHL",
  "KHL",
  "SHL",
  "Liiga",
  "NL",
  "DEL",
  "Czechia",
  "ICEHL",
  "Slovakia",
  "HockeyAllsvenskan",
  "VHL",
]);

const share = (part, total) => (total > 0 ? (part || 0) / total : 0);

const fullSeasons = (prospect) =>
  (prospect.seasons || []).filter(
    (line) => (line.gamesPlayed || 0) >= FULL_SEASON_GAMES
  );

const leaguePimPerGame = (league) =>
  LEAGUE_PIM_PER_GAME[league] ?? LEAGUE_AVERAGE_PIM_PER_GAME;

const penaltyRateVsLeague = (seasons) => {
  const expected = seasons.reduce(
    (total, line) => total + line.gamesPlayed * leaguePimPerGame(line.league),
    0
  );
  const actual = seasons.reduce(
    (total, line) => total + line.penaltyMinutes,
    0
  );
  return expected > 0 ? actual / expected : 0;
};

const buildContext = (prospect) => {
  const isDefense = prospect.position === "D";
  const nhle = prospect.nhle || {};
  const projection = prospect.projection || {};
  const seasons = fullSeasons(prospect);
  const nhleSeasons = seasons.filter((line) => line.nhlePoints != null);
  const pimSeasons = seasons.filter((line) => line.penaltyMinutes != null);
  return {
    prospect,
    isDefense,
    points: nhle.points || 0,
    goals: nhle.goals || 0,
    assists: nhle.assists || 0,
    pointBands: NHLE_POINTS[isDefense ? "D" : "F"],
    height: prospect.heightInches || 0,
    weight: prospect.weightPounds || 0,
    age: prospect.age ?? Infinity,
    odds: projection.nhlOdds || 0,
    peak: projection.peakIfNhl || 0,
    draftOverall: prospect.draft?.overall ?? Infinity,
    latestNhle: nhleSeasons.at(-1)?.nhlePoints,
    previousNhle: nhleSeasons.at(-2)?.nhlePoints,
    penaltyRateVsLeague: penaltyRateVsLeague(
      pimSeasons.slice(-AGITATOR_SEASONS)
    ),
  };
};

const STYLE_ARCHETYPES = [
  {
    name: "Goal Scorer",
    icon: Crosshair,
    definition:
      "Forward in the top quarter of prospect NHLe scoring with goals making up at least 45% of NHLe points.",
    matches: (c) =>
      !c.isDefense &&
      c.points >= c.pointBands.upperQuartile &&
      share(c.goals, c.points) >= GOAL_SCORER_SHARE,
  },
  {
    name: "Playmaker",
    icon: Sparkles,
    definition:
      "Forward in the top quarter of prospect NHLe scoring with assists making up more than 55% of NHLe points.",
    matches: (c) =>
      !c.isDefense &&
      c.points >= c.pointBands.upperQuartile &&
      share(c.goals, c.points) < GOAL_SCORER_SHARE,
  },
  {
    name: "Offensive Defenseman",
    icon: Share2,
    definition: "Defenseman in the top quarter of prospect NHLe scoring.",
    matches: (c) => c.isDefense && c.points >= c.pointBands.upperQuartile,
  },
  {
    name: "Power Forward",
    icon: Hammer,
    definition: "Forward listed at 6'4\" or taller and 205 lb or heavier.",
    matches: (c) => !c.isDefense && c.height >= 76 && c.weight >= 205,
  },
  {
    name: "Physical Defenseman",
    icon: Shield,
    definition: "Defenseman listed at 6'4\" or taller and 205 lb or heavier.",
    matches: (c) => c.isDefense && c.height >= 76 && c.weight >= 205,
  },
  {
    name: "Undersized Scorer",
    icon: Zap,
    definition:
      "Listed at 5'10\" or shorter while scoring above the median NHLe for the position.",
    matches: (c) =>
      c.height > 0 && c.height <= 70 && c.points >= c.pointBands.median,
  },
  {
    name: "Agitator",
    icon: Flame,
    definition:
      "At least 1.5 times the league-average penalty minutes per game across the last three full seasons, adjusted for each league played in.",
    matches: (c) => c.penaltyRateVsLeague >= AGITATOR_LEAGUE_MULTIPLE,
  },
];

const FALLBACK_STYLE_ARCHETYPES = [
  {
    name: "Two-Way Forward",
    icon: MoveHorizontal,
    definition:
      "Forward with NHLe scoring between the median and the top quarter of prospects, without a more specific style.",
    matches: (c) =>
      !c.isDefense &&
      c.points >= c.pointBands.median &&
      c.points < c.pointBands.upperQuartile,
  },
  {
    name: "Checking Forward",
    icon: Shovel,
    definition:
      "Forward with NHLe scoring below the prospect median, without a more specific style.",
    matches: (c) => !c.isDefense && c.points < c.pointBands.median,
  },
  {
    name: "Two-Way Defenseman",
    icon: ArrowLeftRight,
    definition:
      "Defenseman with NHLe scoring between the median and the top quarter of prospects, without a more specific style.",
    matches: (c) =>
      c.isDefense &&
      c.points >= c.pointBands.median &&
      c.points < c.pointBands.upperQuartile,
  },
  {
    name: "Stay-at-Home Defenseman",
    icon: Home,
    definition:
      "Defenseman with NHLe scoring below the prospect median, without a more specific style.",
    matches: (c) => c.isDefense && c.points < c.pointBands.median,
  },
];

const PATH_ARCHETYPES = [
  {
    name: "Blue Chip",
    icon: Gem,
    definition:
      "NHL odds of 69% or better and an eImpact if NHL above 80: likely to make the NHL and to make an impact there.",
    matches: (c) => c.odds >= 0.69 && c.peak > 80,
  },
  {
    name: "Man Among Boys",
    icon: Users,
    definition: "Age 20 or younger and already playing in a pro men's league.",
    matches: (c) => c.age <= 20 && PRO_LEAGUES.has(c.prospect.league),
  },
  {
    name: "Breakout",
    icon: TrendingUp,
    definition:
      "NHLe scoring up at least 8 points on the previous full season, landing above the median for the position.",
    matches: (c) =>
      c.latestNhle != null &&
      c.previousNhle != null &&
      c.latestNhle - c.previousNhle >= 8 &&
      c.latestNhle >= c.pointBands.median,
  },
  {
    name: "Late-Round Steal",
    icon: Tag,
    definition:
      "Drafted 64th overall or later, or undrafted, yet NHL odds of 41% or better.",
    matches: (c) => c.draftOverall >= 64 && c.odds >= 0.41,
  },
  {
    name: "Lottery Ticket",
    icon: Ticket,
    definition: "NHL odds under 30%, but an eImpact if NHL of 50 or better.",
    matches: (c) => c.odds < 0.3 && c.peak >= 50,
  },
  {
    name: "Long-Term Project",
    icon: Sprout,
    definition:
      "Age 19.5 or younger, 6'2\" or taller, and still in the bottom quarter of NHLe scoring for the position.",
    matches: (c) =>
      c.age <= 19.5 && c.height >= 74 && c.points < c.pointBands.lowerQuartile,
  },
];

const matching = (archetypes, context) =>
  archetypes.filter((archetype) => archetype.matches(context));

export const getProspectArchetypes = (prospect) => {
  const context = buildContext(prospect);
  const specificStyles = matching(STYLE_ARCHETYPES, context);
  const style = specificStyles.length
    ? specificStyles
    : matching(FALLBACK_STYLE_ARCHETYPES, context);
  const path = matching(PATH_ARCHETYPES, context);
  const balanced = [style[0], path[0]].filter(Boolean);
  const leftovers = [...style.slice(1), ...path.slice(1)];
  return [...balanced, ...leftovers].slice(0, MAX_BADGES);
};
