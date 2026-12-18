import {
  LEAGUE_SCOPE,
  TEAM_SCOPE,
  leagueZScore,
  percentileScopeFromParam,
  playersForScope,
  withTeamDeviations,
} from "./teamRelative";
import { formatDeviation } from "./leaderboardConfig";

const player = (id, team, metrics, extra = {}) => ({
  playerId: id,
  team,
  leaguePercentile: 50,
  height: 72,
  shiftValueAdded: 3.2,
  metrics,
  ...extra,
});

describe("leagueZScore", () => {
  it("converts league percentiles to standard deviations", () => {
    expect(leagueZScore(50)).toBeCloseTo(0, 6);
    expect(leagueZScore(84.13447)).toBeCloseTo(1, 4);
  });

  it("caps the extremes instead of returning infinity", () => {
    expect(leagueZScore(0)).toBeCloseTo(-2.5758, 3);
    expect(leagueZScore(100)).toBeCloseTo(2.5758, 3);
  });
});

describe("withTeamDeviations", () => {
  const players = [
    player(1, "TOR", { X: 84.13447, Y: 50 }, { shiftValueAddedPercentile: 50 }),
    player(2, "TOR", { X: 50, Y: null }, { shiftValueAddedPercentile: 50 }),
    player(
      3,
      "TOR",
      { X: 15.86553, Y: 84.13447 },
      { shiftValueAddedPercentile: 50 }
    ),
    player(
      4,
      "MTL",
      { X: 97.72499, Y: 50 },
      { shiftValueAddedPercentile: 84.13447 }
    ),
    player(5, "MTL", { X: 84.13447, Y: 50 }, { shiftValueAddedPercentile: 50 }),
  ];
  const result = withTeamDeviations(players);

  it("measures each stat from the team mean in league standard deviations", () => {
    const deviations = result.map((row) => row.metrics.X);
    [1, 0, -1, 0.5, -0.5].forEach((expected, index) => {
      expect(deviations[index]).toBeCloseTo(expected, 4);
    });
  });

  it("puts shift value added on the same scale", () => {
    const deviations = result.map((row) => row.shiftValueAdded);
    [0, 0, 0, 0.5, -0.5].forEach((expected, index) => {
      expect(deviations[index]).toBeCloseTo(expected, 4);
    });
  });

  it("puts tilt on the same scale", () => {
    const [above, below] = withTeamDeviations([
      player(1, "TOR", {}, { tilt: 4.1, tiltPercentile: 84.13447 }),
      player(2, "TOR", {}, { tilt: 0.2, tiltPercentile: 50 }),
    ]);
    expect(above.tilt).toBeCloseTo(0.5, 4);
    expect(below.tilt).toBeCloseTo(-0.5, 4);
  });

  it("leaves missing values out of the team mean", () => {
    expect(result[0].metrics.Y).toBeCloseTo(-0.5, 4);
    expect(result[1].metrics.Y).toBeNull();
    expect(result[2].metrics.Y).toBeCloseTo(0.5, 4);
  });

  it("leaves impact, size and identity untouched", () => {
    result.forEach((row, index) => {
      expect(row.leaguePercentile).toBe(players[index].leaguePercentile);
      expect(row.height).toBe(players[index].height);
      expect(row.playerId).toBe(players[index].playerId);
    });
  });

  it("has no deviation without a teammate to compare", () => {
    const [alone, noTeam] = withTeamDeviations([
      player(1, "TOR", { X: 50 }),
      player(2, null, { X: 50 }),
    ]);
    expect(alone.metrics.X).toBeNull();
    expect(noTeam.metrics.X).toBeNull();
  });
});

describe("formatDeviation", () => {
  it("shows signed tenths without a negative zero", () => {
    expect(formatDeviation(1.234)).toBe("+1.2");
    expect(formatDeviation(-0.04)).toBe("0.0");
    expect(formatDeviation(-1.25)).toBe("-1.2");
    expect(formatDeviation(null)).toBe("-");
  });
});

describe("percentile scope", () => {
  it("defaults to league percentiles", () => {
    expect(percentileScopeFromParam(null)).toBe(LEAGUE_SCOPE);
    expect(percentileScopeFromParam("other")).toBe(LEAGUE_SCOPE);
    expect(percentileScopeFromParam("team")).toBe(TEAM_SCOPE);
  });

  it("returns league rows unchanged", () => {
    const players = [player(1, "TOR", { X: 50 })];
    expect(playersForScope(players, LEAGUE_SCOPE)).toBe(players);
  });
});
