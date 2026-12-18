import { onIceRatingsFor, selectedOnIceRating } from "./onIceRatings";

const skater = {
  tilt: 2.4,
  tiltPercentile: 88,
  shiftValueAdded: 0,
  shiftValueAddedPercentile: 51,
};

describe("onIceRatingsFor", () => {
  it("pairs each rating with its percentile, tilt first", () => {
    expect(
      onIceRatingsFor(skater).map(({ key, value, percentile }) => [
        key,
        value,
        percentile,
      ])
    ).toEqual([
      ["tilt", 2.4, 88],
      ["shiftValueAdded", 0, 51],
    ]);
  });

  it("leaves out ratings the season does not have", () => {
    const ratings = onIceRatingsFor({ ...skater, tilt: null });
    expect(ratings.map(({ key }) => key)).toEqual(["shiftValueAdded"]);
    expect(onIceRatingsFor({})).toEqual([]);
  });
});

describe("selectedOnIceRating", () => {
  it("falls back to an available rating", () => {
    const ratings = onIceRatingsFor(skater);
    expect(selectedOnIceRating(ratings, "shiftValueAdded").key).toBe(
      "shiftValueAdded"
    );
    const withoutTilt = onIceRatingsFor({ ...skater, tilt: null });
    expect(selectedOnIceRating(withoutTilt, "tilt").key).toBe(
      "shiftValueAdded"
    );
    expect(selectedOnIceRating([], "tilt")).toBeNull();
  });
});
