import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Loader2, Trophy } from "lucide-react";
import { apiService } from "lib/api/apiService";
import { AppSelect } from "components/ui/AppSelect";
import { Header } from "components/layout/Header";
import { Footer } from "components/layout/Footer";
import { seasonSpan } from "utils/season";
import { playerUtils } from "utils/playerUtils";
import { POSITIONS } from "./leaderboardConfig";
import { PlayerTable } from "./PlayerTable";
import { PercentileScopeToggle } from "./PercentileScopeToggle";
import {
  LEAGUE_SCOPE,
  TEAM_SCOPE,
  percentileScopeFromParam,
  playersForScope,
} from "./teamRelative";

import {
  playersWithRoles,
  roleOptions,
  rolesFromParam,
  rolesToParam,
} from "./roleFilter";

const ALL_TEAMS = "ALL";
const EDGE_REFRESH_MS = 5000;
const EDGE_MAX_REFRESHES = 30;

const positionLabel = (value) =>
  POSITIONS.find((p) => p.value === value)?.label || "Players";

const teamOptions = (players, season) =>
  [...new Set(players.map((player) => player.team).filter(Boolean))]
    .map((code) => ({ code, name: playerUtils.getFullTeamName(code, season) }))
    .sort((a, b) => a.name.localeCompare(b.name));

export const PlayerLeaderboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const position = (searchParams.get("position") || "F").toUpperCase();
  const seasonParam = searchParams.get("season");
  const teamParam = (searchParams.get("team") || ALL_TEAMS).toUpperCase();
  const scope = percentileScopeFromParam(searchParams.get("scope"));

  const [data, setData] = useState(null);
  const edgeRefreshesRef = useRef(0);
  const [availableSeasons, setAvailableSeasons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Player Rankings | Blue Line Breakdown";
    return () => {
      document.title = "Blue Line Breakdown";
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    edgeRefreshesRef.current = 0;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const result = await apiService.fetchLeaderboard(position, seasonParam);
        if (cancelled) return;
        setData(result);
        setAvailableSeasons(result.availableSeasons || []);
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to load rankings");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [position, seasonParam]);

  const edgePending = data?.edgePending ?? 0;

  const teams = useMemo(
    () => (data ? teamOptions(data.players, data.season) : []),
    [data]
  );
  const team = teams.some((option) => option.code === teamParam)
    ? teamParam
    : ALL_TEAMS;
  const availableRoles = useMemo(
    () => roleOptions(data?.players || []),
    [data]
  );
  const rolesParam = searchParams.get("roles");
  const roles = useMemo(
    () => rolesFromParam(rolesParam, availableRoles),
    [rolesParam, availableRoles]
  );
  const visiblePlayers = useMemo(() => {
    const players = playersWithRoles(
      playersForScope(data?.players || [], scope),
      roles
    );
    return team === ALL_TEAMS
      ? players
      : players.filter((player) => player.team === team);
  }, [data, team, scope, roles]);

  useEffect(() => {
    if (!edgePending || edgeRefreshesRef.current >= EDGE_MAX_REFRESHES) {
      return undefined;
    }
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      edgeRefreshesRef.current += 1;
      try {
        const result = await apiService.fetchLeaderboard(
          position,
          seasonParam,
          null,
          { fresh: true }
        );
        if (!cancelled) setData(result);
      } catch {
        if (!cancelled) edgeRefreshesRef.current = EDGE_MAX_REFRESHES;
      }
    }, EDGE_REFRESH_MS);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [data, edgePending, position, seasonParam]);

  const updateParams = (next) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(next).forEach(([key, value]) => params.set(key, value));
    setSearchParams(params);
  };

  const handleTeamChange = (value) => {
    const params = new URLSearchParams(searchParams);
    if (value === ALL_TEAMS) params.delete("team");
    else params.set("team", value);
    setSearchParams(params);
  };

  const handleRolesChange = (value) => {
    const params = new URLSearchParams(searchParams);
    const next = rolesToParam(value);
    if (next === null) params.delete("roles");
    else params.set("roles", next);
    setSearchParams(params);
  };

  const handleScopeChange = (value) => {
    const params = new URLSearchParams(searchParams);
    if (value === LEAGUE_SCOPE) params.delete("scope");
    else params.set("scope", value);
    setSearchParams(params);
  };

  const handlePositionChange = (value) => {
    const params = new URLSearchParams(searchParams);
    params.set("position", value);
    params.delete("season");
    params.delete("roles");
    setSearchParams(params);
  };

  const sharedFieldClassName =
    "app-field px-4 py-3 text-base text-white light:text-gray-900 pr-10";

  return (
    <div className="min-h-screen ice-background px-4 pb-10 pt-5 text-white light:text-gray-900 sm:px-6 sm:py-8">
      <div className="max-w-6xl mx-auto relative z-10">
        <Header />

        <div className="space-y-5 sm:space-y-7">
          <div className="liquid-glass-strong rounded-[32px] p-5 sm:p-6 lg:p-7 fade-in-up">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-6 w-6 text-[#7ee340] light:text-[#2e6e14]" />
                <h2 className="text-2xl font-bold tracking-display text-[#7ee340] light:text-[#2e6e14]">
                  {positionLabel(position)} Rankings
                </h2>
              </div>
              <PercentileScopeToggle
                value={scope}
                onChange={handleScopeChange}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              <AppSelect
                placeholder="Position"
                value={position}
                onChange={(e) => handlePositionChange(e.target.value)}
                className={sharedFieldClassName}
              >
                {POSITIONS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </AppSelect>
              <AppSelect
                placeholder="Season"
                value={data?.season ? String(data.season) : ""}
                onChange={(e) => updateParams({ season: e.target.value })}
                className={sharedFieldClassName}
              >
                {availableSeasons.map((year) => (
                  <option key={year} value={year}>
                    {seasonSpan(year)}
                  </option>
                ))}
              </AppSelect>
              <AppSelect
                placeholder="Team"
                value={team}
                onChange={(e) => handleTeamChange(e.target.value)}
                className={sharedFieldClassName}
              >
                <option value={ALL_TEAMS}>All teams</option>
                {teams.map((option) => (
                  <option key={option.code} value={option.code}>
                    {option.name}
                  </option>
                ))}
              </AppSelect>
              <AppSelect
                multiple
                placeholder="Role"
                clearLabel="All roles"
                value={roles}
                onChange={(e) => handleRolesChange(e.target.value)}
                disabled={availableRoles.length === 0}
                className={sharedFieldClassName}
              >
                {availableRoles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </AppSelect>
            </div>
          </div>

          {loading && (
            <div className="liquid-glass rounded-[28px] flex items-center justify-center gap-3 px-5 py-16 fade-in-up">
              <Loader2 className="h-8 w-8 animate-spin text-sky-300 light:text-sky-600" />
              <span className="text-lg font-medium">Loading rankings...</span>
            </div>
          )}

          {!loading && error && (
            <div className="liquid-glass rounded-[28px] px-5 py-10 text-center text-rose-400 light:text-rose-700 fade-in-up">
              {error}
            </div>
          )}

          {!loading && !error && data && visiblePlayers.length > 0 && (
            <>
              {edgePending > 0 && (
                <p className="flex items-center gap-2 px-2 text-xs text-gray-400 light:text-slate-500">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-300 light:text-emerald-600" />
                  Loading NHL EDGE for {edgePending} goalie
                  {edgePending === 1 ? "" : "s"}…
                </p>
              )}
              <PlayerTable
                players={visiblePlayers}
                position={data.position}
                teamRelative={scope === TEAM_SCOPE}
                showGroupHeaders
                filterKey={`${team}|${roles.join()}`}
              />
            </>
          )}

          {!loading && !error && data && visiblePlayers.length === 0 && (
            <div className="liquid-glass rounded-[28px] px-5 py-10 text-center text-gray-300 light:text-slate-600 fade-in-up">
              {roles.length > 0
                ? "No players match these filters."
                : "No players available for this season."}
            </div>
          )}
        </div>

        <Footer />
      </div>
    </div>
  );
};
