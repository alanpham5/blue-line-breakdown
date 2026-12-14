import { trackApiRequest } from "lib/api/requestActivity";

const isLocalHost = () =>
  typeof window !== "undefined" &&
  ["localhost", "127.0.0.1", ""].includes(window.location.hostname);

const API_BASE_URL =
  process.env.REACT_APP_API_URL ||
  (isLocalHost() || process.env.NODE_ENV === "development"
    ? "http://localhost:5001"
    : "");

const responseCache = new Map();

const request = async (path) => {
  if (responseCache.has(path)) return responseCache.get(path);
  const pending = trackApiRequest(() =>
    fetch(`${API_BASE_URL}/pwhl${path}`)
      .catch(() => {
        throw new Error(
          "Couldn't reach the server. Check your connection and try again."
        );
      })
      .then(async (response) => {
        const body = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw Object.assign(new Error(body.error || "Request failed"), {
            status: response.status,
            availableSeasons: body.availableSeasons,
          });
        }
        return body;
      })
  );
  responseCache.set(path, pending);
  pending.catch(() => responseCache.delete(path));
  return pending;
};

const query = (params) => {
  const entries = Object.entries(params).filter(
    ([, value]) => value !== undefined && value !== null && value !== ""
  );
  return entries.length ? `?${new URLSearchParams(entries)}` : "";
};

export const pwhlApi = {
  search: (q) => request(`/search${query({ q, limit: 8 })}`),
  player: (playerId, season, similarSeason) =>
    request(`/players/${playerId}${query({ season, similarSeason })}`),
  career: (playerId) => request(`/players/${playerId}/career`),
  leaderboard: (position, season, limit) =>
    request(`/leaderboard${query({ position, season, limit })}`),
  teams: (season) => request(`/teams${query({ season })}`),
  teamSeasons: () => request("/teams/seasons"),
  team: (team, season) => request(`/teams/${team}${query({ season })}`),
  roster: (team, season) =>
    request(`/teams/${team}/roster${query({ season })}`),
  spotlight: (nhlPlayerId, season) =>
    request(`/spotlight/${nhlPlayerId}${query({ season })}`),
};
