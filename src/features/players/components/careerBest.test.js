import {
  bestSeasonLabel,
  topQualifiedSeason,
  withMostGamesTeam,
} from "./careerBest";
import { onIceRatingsFor } from "./onIceRatings";

const line = (season, gamesPlayed, values) => ({
  season,
  stats: { gamesPlayed },
  ...values,
});

describe("topQualifiedSeason", () => {
  it("requires more than 10 games", () => {
    const seasons = [
      line(2025, 10, { tilt: 9 }),
      line(2024, 11, { tilt: 2 }),
      line(2023, 80, { tilt: 1 }),
    ];
    expect(topQualifiedSeason(seasons, "tilt").season).toBe(2024);
  });

  it("prefers the most recent season on a tie and skips missing values", () => {
    const seasons = [
      line(2025, 80, { tilt: null }),
      line(2024, 80, { tilt: 3 }),
      line(2023, 80, { tilt: 3 }),
    ];
    expect(topQualifiedSeason(seasons, "tilt").season).toBe(2024);
  });

  it("returns null when nothing qualifies", () => {
    expect(topQualifiedSeason([line(2025, 4, { tilt: 3 })], "tilt")).toBeNull();
    expect(topQualifiedSeason(null, "tilt")).toBeNull();
  });
});

describe("withMostGamesTeam", () => {
  const player = { name: "Skater", team: "BOS", season: 2025 };

  it("adds up games across separate stints and uses the latest season there", () => {
    const seasons = [
      line(2025, 80, { team: "BOS" }),
      line(2024, 50, { team: "NYI" }),
      line(2023, 60, { team: "TOR" }),
      line(2022, 50, { team: "NYI" }),
    ];
    expect(withMostGamesTeam(player, seasons)).toMatchObject({
      name: "Skater",
      team: "NYI",
      season: 2024,
    });
  });

  it("prefers the more recent team on a tie", () => {
    const seasons = [
      line(2024, 70, { team: "TOR" }),
      line(2023, 70, { team: "NYI" }),
    ];
    expect(withMostGamesTeam(player, seasons).team).toBe("TOR");
  });

  it("keeps the player's team without season lines", () => {
    expect(withMostGamesTeam(player, [])).toBe(player);
  });
});

describe("career on-ice ratings", () => {
  const player = {
    tilt: 1,
    tiltPercentile: 60,
    shiftValueAdded: 2,
    shiftValueAddedPercentile: 65,
  };

  it("picks each rating's own best season", () => {
    const seasons = [
      line(2024, 80, {
        tilt: 4,
        tiltPercentile: 95,
        shiftValueAdded: 1,
        shiftValueAddedPercentile: 55,
      }),
      line(2023, 80, {
        tilt: 2,
        tiltPercentile: 75,
        shiftValueAdded: 8,
        shiftValueAddedPercentile: 97,
      }),
    ];
    const [tilt, shiftValue] = onIceRatingsFor(player, seasons, 2026);
    expect(tilt).toMatchObject({
      value: 4,
      percentile: 95,
      bestLabel: bestSeasonLabel(2024, 2026),
    });
    expect(shiftValue).toMatchObject({
      value: 8,
      percentile: 97,
      bestLabel: bestSeasonLabel(2023, 2026),
    });
  });

  it("keeps the career average without a qualified season", () => {
    const [tilt] = onIceRatingsFor(player, [line(2024, 5, { tilt: 9 })]);
    expect(tilt).toMatchObject({ value: 1, percentile: 60, bestLabel: null });
  });
});
