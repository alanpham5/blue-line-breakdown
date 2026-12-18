import {
  SHIFT_VALUE_TITLE,
  TILT_TITLE,
} from "../leaderboard/leaderboardConfig";

export const DEFAULT_ON_ICE_RATING = "tilt";

const ON_ICE_RATINGS = [
  {
    key: "tilt",
    percentileKey: "tiltPercentile",
    label: "Tilt",
    name: "Tilt",
    title: TILT_TITLE,
    unit: "ft",
    aboutPath: "/about?tab=metrics#tilt",
    aboutLabel: "What is Tilt?",
  },
  {
    key: "shiftValueAdded",
    percentileKey: "shiftValueAddedPercentile",
    label: "SVA/60",
    name: "Shift Value Added",
    title: SHIFT_VALUE_TITLE,
    unit: null,
    aboutPath: "/about?tab=metrics#shift-value-added",
    aboutLabel: "What is SVA?",
  },
];

export const onIceRatingsFor = (player) =>
  ON_ICE_RATINGS.filter(({ key }) => player?.[key] != null).map((rating) => ({
    ...rating,
    value: player[rating.key],
    percentile: player[rating.percentileKey],
  }));

export const selectedOnIceRating = (ratings, selectedKey) =>
  ratings.find(({ key }) => key === selectedKey) || ratings[0] || null;
