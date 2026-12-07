import { normalQuantile } from "./normalDistribution";

describe("normalQuantile", () => {
  it("matches standard normal quantiles", () => {
    expect(normalQuantile(0.5)).toBeCloseTo(0, 6);
    expect(normalQuantile(0.8413447)).toBeCloseTo(1, 4);
    expect(normalQuantile(0.975)).toBeCloseTo(1.959964, 4);
    expect(normalQuantile(0.005)).toBeCloseTo(-2.575829, 4);
  });

  it("is symmetric around the median", () => {
    [0.01, 0.1, 0.3].forEach((p) => {
      expect(normalQuantile(p)).toBeCloseTo(-normalQuantile(1 - p), 6);
    });
  });
});
