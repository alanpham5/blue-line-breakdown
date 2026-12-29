import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUp, ArrowDown, ChevronsUpDown } from "lucide-react";
import { playerUtils } from "utils/playerUtils";
import SantaHat from "components/ui/SantaHat";
import { useTheme } from "providers/ThemeContext";
import { useIsMobile } from "hooks/useIsMobile";
import {
  metricGroupsForPosition,
  deviationTint,
  formatDeviation,
  formatHeight,
  formatMetricCell,
  formatPercentile,
  formatSignedValue,
  SHIFT_VALUE_TITLE,
  TILT_TITLE,
  metricCellTitle,
  percentileTint,
} from "./leaderboardConfig";
import { shortRole } from "./roleFilter";

const PAGE_SIZE = 25;

const GROUP_LABELS = {
  offensive: "Offensive Quality",
  defensive: "Defensive Quality",
  deployment: "Usage",
  shotMix: "Shooting",
  tendencies: "Tendencies",
  edge: "EDGE",
  shotStopping: "Shot Stopping",
  workload: "Workload",
};

const GROUP_SPACING = "pl-4";

const ON_ICE_RATING_COLUMNS = [
  {
    key: "shiftValueAdded",
    percentileKey: "shiftValueAddedPercentile",
    label: "SVA/60",
    title: SHIFT_VALUE_TITLE,
  },
  {
    key: "tilt",
    percentileKey: "tiltPercentile",
    label: "Tilt",
    title: TILT_TITLE,
  },
];

const PLAYER_SORT_KEYS = new Set([
  "leaguePercentile",
  ...ON_ICE_RATING_COLUMNS.map(({ key }) => key),
  "height",
  "weight",
  "gamesPlayed",
]);

const compareValues = (a, b, dir) => {
  const aNull = a == null;
  const bNull = b == null;
  if (aNull && bNull) return 0;
  if (aNull) return 1;
  if (bNull) return -1;
  return dir === "asc" ? a - b : b - a;
};

const metricCellDisplay = (player, key, teamRelative) => {
  const value = player.metrics?.[key];
  return teamRelative
    ? { text: formatDeviation(value), tint: deviationTint(value) }
    : { text: formatMetricCell(player, key), tint: percentileTint(value) };
};

const onIceRatingCellDisplay = (
  player,
  { key, percentileKey },
  teamRelative
) =>
  teamRelative
    ? {
        text: formatDeviation(player[key]),
        tint: deviationTint(player[key]),
      }
    : {
        text: formatSignedValue(player[key]),
        tint: percentileTint(player[percentileKey]),
      };

const NHL_ACCENT = "text-[#7ee340] light:text-[#2e6e14]";

const nhlProfilePath = (player) =>
  playerUtils.playerProfilePath(player.playerId, player.season);

const NhlAvatar = ({ player, teamColor }) => (
  <div
    className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full"
    style={{ background: teamColor }}
  >
    <img
      src={playerUtils.getPlayerHeadshot(
        player.playerId,
        player.team,
        player.season
      )}
      alt=""
      className="h-full w-full object-cover"
      loading="lazy"
      onError={(e) => {
        e.target.src = playerUtils.getDefaultHeadshot();
      }}
    />
    <SantaHat
      playerId={player.playerId}
      team={player.team}
      season={player.season}
    />
  </div>
);

const SortButton = ({ label, title, sortKey, sort, onSort, accent }) => {
  const active = sort.key === sortKey;
  const Icon = !active
    ? ChevronsUpDown
    : sort.dir === "asc"
      ? ArrowUp
      : ArrowDown;
  return (
    <button
      type="button"
      onClick={() => onSort(sortKey)}
      title={title || label}
      className={`inline-flex items-center gap-1 transition-colors ${active ? accent : "text-gray-300 hover:text-white light:text-slate-600 light:hover:text-slate-900"}`}
    >
      <span className="whitespace-nowrap">{label}</span>
      <Icon className="h-3.5 w-3.5 shrink-0" />
    </button>
  );
};

const SortHeader = ({ className = "", ...button }) => (
  <th className={`px-2 py-2 text-right font-semibold ${className}`}>
    <SortButton {...button} />
  </th>
);

export const PlayerTable = ({
  players,
  position,
  metricGroups = metricGroupsForPosition(position),
  playerHref = nhlProfilePath,
  Avatar = NhlAvatar,
  showWeight = true,
  showOnIceRatings = position !== "G",
  accent = NHL_ACCENT,
  teamRelative = false,
  showGroupHeaders = false,
  filterKey = "",
}) => {
  const navigate = useNavigate();
  const { actualTheme } = useTheme();
  const isMobile = useIsMobile();
  const [sort, setSort] = useState({ key: "leaguePercentile", dir: "desc" });
  const [page, setPage] = useState(0);

  useEffect(() => setPage(0), [filterKey]);

  const metricKeys = metricGroups.flatMap((group) => group.keys);
  const groupStarts = new Set(
    showGroupHeaders ? metricGroups.map((group) => group.keys[0]) : []
  );
  const spacingFor = (key) => (groupStarts.has(key) ? GROUP_SPACING : "");
  const onIceRatingColumns = showOnIceRatings ? ON_ICE_RATING_COLUMNS : [];
  const leadingColumns =
    5 + (isMobile ? 0 : 1) + (showWeight ? 1 : 0) + onIceRatingColumns.length;

  const sortedPlayers = useMemo(() => {
    const getValue = (player) =>
      PLAYER_SORT_KEYS.has(sort.key)
        ? player[sort.key]
        : player.metrics?.[sort.key];
    return [...players].sort((a, b) =>
      compareValues(getValue(a), getValue(b), sort.dir)
    );
  }, [players, sort]);

  const pageCount = Math.max(1, Math.ceil(sortedPlayers.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const pagePlayers = sortedPlayers.slice(
    safePage * PAGE_SIZE,
    safePage * PAGE_SIZE + PAGE_SIZE
  );

  const handleSort = (key) => {
    setPage(0);
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "desc" }
    );
  };

  const openRow = (event, href) => {
    if (event.metaKey || event.ctrlKey) {
      window.open(href, "_blank", "noopener");
      return;
    }
    navigate(href);
  };

  const openRowInNewTab = (event, href) => {
    if (event.button !== 1 || event.target.closest("a")) return;
    event.preventDefault();
    window.open(href, "_blank", "noopener");
  };

  const groupHeaderColor = (type) => {
    if (type === "edge") return "text-emerald-300 light:text-emerald-700";
    if (type === "shotMix") return "text-sky-300 light:text-sky-700";
    if (type === "tendencies") return "text-violet-300 light:text-violet-700";
    if (type === "deployment") return "text-amber-300 light:text-amber-700";
    return type === "offensive" || type === "shotStopping"
      ? "text-cyan-300 light:text-cyan-700"
      : "text-rose-400 light:text-rose-600";
  };

  return (
    <div
      className="liquid-glass-strong rounded-[28px] p-3 sm:p-5 fade-in-up [&::before]:!opacity-0"
      style={{ background: "var(--glass-bg-strong)" }}
    >
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            {showGroupHeaders && (
              <tr className="text-xs">
                <th className="sticky left-0 z-10 bg-[var(--glass-bg-strong)]" />
                <th colSpan={leadingColumns - 1} />
                {metricGroups.map((group) => (
                  <th
                    key={group.type}
                    colSpan={group.keys.length}
                    className={`px-2 pb-1 pt-2 text-center font-bold ${GROUP_SPACING} ${groupHeaderColor(group.type)}`}
                  >
                    <span className="whitespace-nowrap">
                      {group.label || GROUP_LABELS[group.type] || group.type}
                    </span>
                    <span className="mt-1.5 block h-0.5 rounded-full bg-current opacity-40" />
                  </th>
                ))}
              </tr>
            )}
            <tr className="text-xs text-gray-400 light:text-slate-500">
              <th className="sticky left-0 z-10 bg-[var(--glass-bg-strong)] px-2 py-2 text-left font-semibold">
                Player
              </th>
              {!isMobile && (
                <th className="px-2 py-2 text-left font-semibold">Team</th>
              )}
              <SortHeader
                label="Ht"
                sortKey="height"
                sort={sort}
                onSort={handleSort}
                accent={accent}
              />
              {showWeight && (
                <SortHeader
                  label="Wt"
                  sortKey="weight"
                  sort={sort}
                  onSort={handleSort}
                  accent={accent}
                />
              )}
              <th className="px-2 py-2 text-left font-semibold">Role</th>
              <SortHeader
                label="GP"
                title="Games Played"
                sortKey="gamesPlayed"
                sort={sort}
                onSort={handleSort}
                accent={accent}
              />
              <SortHeader
                label="Impact"
                sortKey="leaguePercentile"
                sort={sort}
                onSort={handleSort}
                accent={accent}
              />
              {onIceRatingColumns.map(({ key, label, title }) => (
                <SortHeader
                  key={key}
                  label={label}
                  title={title}
                  sortKey={key}
                  sort={sort}
                  onSort={handleSort}
                  accent={accent}
                />
              ))}
              {metricGroups.flatMap((group) =>
                group.keys.map((key) => (
                  <SortHeader
                    key={key}
                    label={playerUtils.formatStatAbbr(key)}
                    title={playerUtils.formatStatName(key)}
                    sortKey={key}
                    sort={sort}
                    onSort={handleSort}
                    accent={accent}
                    className={`min-w-[3.5rem] ${groupHeaderColor(group.type)} ${spacingFor(key)}`}
                  />
                ))
              )}
            </tr>
          </thead>
          <tbody>
            {pagePlayers.map((player, idx) => {
              const teamColor = playerUtils.getTeamColor(
                player.team,
                player.season,
                actualTheme
              );
              const href = playerHref(player);
              return (
                <tr
                  key={`${player.playerId}-${player.season}`}
                  onClick={(event) => openRow(event, href)}
                  onAuxClick={(event) => openRowInNewTab(event, href)}
                  className="cursor-pointer border-t border-white/5 transition-colors hover:bg-white/5 light:border-slate-200 light:hover:bg-slate-900/5"
                >
                  <td className="sticky left-0 z-10 bg-[var(--glass-bg-strong)] px-2 py-2">
                    <div className="flex items-center gap-2">
                      <span className="w-5 shrink-0 text-right text-xs text-gray-500 light:text-slate-400">
                        {safePage * PAGE_SIZE + idx + 1}
                      </span>
                      {!isMobile && (
                        <Avatar player={player} teamColor={teamColor} />
                      )}
                      <Link
                        to={href}
                        onClick={(event) => event.stopPropagation()}
                        className="whitespace-nowrap font-semibold text-white hover:underline light:text-gray-900"
                      >
                        {player.name}
                      </Link>
                    </div>
                  </td>
                  {!isMobile && (
                    <td className="px-2 py-2 text-left text-gray-300 light:text-slate-600">
                      {player.team || "-"}
                    </td>
                  )}
                  <td className="px-2 py-2 text-right text-gray-300 light:text-slate-600">
                    {formatHeight(player.height)}
                  </td>
                  {showWeight && (
                    <td className="px-2 py-2 text-right text-gray-300 light:text-slate-600">
                      {player.weight == null ? "-" : player.weight}
                    </td>
                  )}
                  <td
                    className="whitespace-nowrap px-2 py-2 text-left text-gray-300 light:text-slate-600"
                    title={player.role || undefined}
                  >
                    {player.role ? shortRole(player.role) : "-"}
                  </td>
                  <td className="px-2 py-2 text-right text-gray-300 light:text-slate-600">
                    {player.gamesPlayed == null ? "-" : player.gamesPlayed}
                  </td>
                  <td
                    className="px-2 py-2 text-right font-bold text-white light:text-gray-900"
                    style={{
                      background: percentileTint(player.leaguePercentile),
                    }}
                  >
                    {formatPercentile(player.leaguePercentile)}
                  </td>
                  {onIceRatingColumns.map((column) => {
                    const cell = onIceRatingCellDisplay(
                      player,
                      column,
                      teamRelative
                    );
                    return (
                      <td
                        key={column.key}
                        className="px-2 py-2 text-right font-medium text-white light:text-gray-900"
                        style={{ background: cell.tint }}
                      >
                        {cell.text}
                      </td>
                    );
                  })}
                  {metricKeys.map((key) => {
                    const cell = metricCellDisplay(player, key, teamRelative);
                    return (
                      <td
                        key={key}
                        className={`px-2 py-2 text-right font-medium text-white light:text-gray-900 ${spacingFor(key)}`}
                        style={{ background: cell.tint }}
                        title={metricCellTitle(player, key)}
                      >
                        {cell.text}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {pageCount > 1 && (
        <div className="mt-4 flex items-center justify-between gap-3 text-sm">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={safePage === 0}
            className="rounded-full border border-white/10 bg-white/5 px-4 py-2 font-semibold text-gray-200 transition hover:bg-white/10 disabled:pointer-events-none disabled:opacity-30 light:border-slate-200 light:bg-white/80 light:text-slate-700"
          >
            Previous
          </button>
          <span className="text-gray-400 light:text-slate-500">
            Page {safePage + 1} of {pageCount}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
            disabled={safePage >= pageCount - 1}
            className="rounded-full border border-white/10 bg-white/5 px-4 py-2 font-semibold text-gray-200 transition hover:bg-white/10 disabled:pointer-events-none disabled:opacity-30 light:border-slate-200 light:bg-white/80 light:text-slate-700"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};
