import { isLocalhost } from "utils/localhost";

describe("isLocalhost", () => {
  it("treats local development hosts as local", () => {
    expect(isLocalhost("localhost")).toBe(true);
    expect(isLocalhost("127.0.0.1")).toBe(true);
    expect(isLocalhost("[::1]")).toBe(true);
    expect(isLocalhost("app.localhost")).toBe(true);
  });

  it("treats every other host as remote", () => {
    expect(isLocalhost("bluelinebreakdown.com")).toBe(false);
    expect(isLocalhost("localhost.example.com")).toBe(false);
  });
});
