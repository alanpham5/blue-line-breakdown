import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowDown, ArrowLeft, ArrowUp, Loader2 } from "lucide-react";
import { AppSelect } from "components/ui/AppSelect";
import { pwhlApi } from "features/pwhl/api";
import {
  hideBrokenImage,
  percent,
  playerPath,
  seasonLabel,
  teamPath,
} from "features/pwhl/format";
import {
  PwhlLayout,
  PwhlMessage,
  PwhlPanel,
} from "features/pwhl/components/PwhlLayout";
import { CombinedRatingNote } from "features/pwhl/components/CombinedRatingNote";
import { Headshot } from "features/pwhl/components/PwhlPlayers";
import { FitText } from "features/pwhl/components/FitText";
import { PwhlSearch } from "features/pwhl/components/PwhlSearch";

const fixed = (digits) => (value) =>
  value === null || value === undefined ? "–" : value.toFixed(digits);
const plain = (value) => (value === null || value === undefined ? "–" : value);
const savePct = (value) =>
  value === null || value === undefined
    ? "–"
    : value.toFixed(3).replace(/^0/, "");
const signed = (value) =>
  value === null || value === undefined
    ? "–"
    : `${value > 0 ? "+" : ""}${value.toFixed(1)}`;

const BIO_COLUMNS = [
  { key: "age", label: "Age", value: (player) => player.age },
  { key: "height", label: "Ht", value: (player) => player.height, text: true },
];
const SKATER_COLUMNS = [
  ...BIO_COLUMNS,
  { key: "gp", label: "GP", value: (player) => player.stats.gamesPlayed },
  { key: "g", label: "G", value: (player) => player.stats.goals },
  { key: "a", label: "A", value: (player) => player.stats.assists },
  { key: "p", label: "P", value: (player) => player.stats.points },
  { key: "pim", label: "PIM", value: (player) => player.stats.penaltyMinutes },
  {
    key: "toi",
    label: "TOI/GP",
    value: (player) => player.timeOnIcePerGame,
    format: fixed(1),
  },
];
const GOALIE_COLUMNS = [
  ...BIO_COLUMNS,
  { key: "gp", label: "GP", value: (player) => player.stats.gamesPlayed },
  { key: "sa", label: "SA", value: (player) => player.stats.shotsAgainst },
  {
    key: "svp",
    label: "SV%",
    value: (player) => player.stats.savePct,
    format: savePct,
  },
  {
    key: "gaa",
    label: "GAA",
    value: (player) => player.stats.gaa,
    format: fixed(2),
    lowerIsBetter: true,
  },
  {
    key: "gsax",
    label: "GSAx",
    value: (player) => player.stats.goalsSavedAboveExpected,
    format: signed,
  },
];
const IMPACT_COLUMN = {
  key: "impact",
  label: "Impact",
  value: (player) => player.impactPercentile,
  format: percent,
};
const GROUPS = [
  { key: "forwards", title: "Forwards", columns: SKATER_COLUMNS },
  { key: "defenders", title: "Defenders", columns: SKATER_COLUMNS },
  { key: "goalies", title: "Goalies", columns: GOALIE_COLUMNS },
];

const compare = (column, direction) => (left, right) => {
  const a = column.value(left);
  const b = column.value(right);
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;
  const order = column.text
    ? String(a).localeCompare(String(b))
    : Number(a) - Number(b);
  return direction === "asc" ? order : -order;
};

const STICKY_CELL = "pwhl-sticky-cell";
const FLAT_PANEL =
  "[&::before]:!opacity-0 ![background:var(--glass-bg-strong)]";

const seasonChoices = (data) =>
  data.availableSeasons.includes(data.season)
    ? data.availableSeasons
    : [data.season, ...data.availableSeasons];

const nameColumn = {
  key: "name",
  label: "Player",
  value: (player) => player.name,
  text: true,
};

const SortHeader = ({ column, sort, onSort, align }) => {
  const active = sort.key === column.key;
  const Arrow = sort.direction === "asc" ? ArrowUp : ArrowDown;
  return (
    <th
      aria-sort={
        active
          ? sort.direction === "asc"
            ? "ascending"
            : "descending"
          : "none"
      }
      className={`py-2 font-semibold ${align === "left" ? `${STICKY_CELL} pr-3 text-left` : "pl-3 text-right"}`}
    >
      <button
        type="button"
        onClick={() => onSort(column)}
        className={`inline-flex items-center gap-1 transition hover:text-white light:hover:text-gray-900 ${
          active ? "pwhl-accent-text" : ""
        }`}
      >
        {column.label}
        {active && <Arrow className="h-3 w-3" />}
      </button>
    </th>
  );
};

const RosterTable = ({ players, columns, season, team }) => {
  const [sort, setSort] = useState({ key: "impact", direction: "desc" });
  const allColumns = [nameColumn, ...columns, IMPACT_COLUMN];
  const sortColumn =
    allColumns.find((column) => column.key === sort.key) || IMPACT_COLUMN;
  const sorted = [...players].sort(compare(sortColumn, sort.direction));

  const onSort = (column) =>
    setSort((previous) =>
      previous.key === column.key
        ? {
            key: column.key,
            direction: previous.direction === "asc" ? "desc" : "asc",
          }
        : {
            key: column.key,
            direction: column.text || column.lowerIsBetter ? "asc" : "desc",
          }
    );

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-max text-sm sm:min-w-[680px]">
        <thead>
          <tr className="text-xs text-gray-400 light:text-gray-500">
            <SortHeader
              column={nameColumn}
              sort={sort}
              onSort={onSort}
              align="left"
            />
            {[...columns, IMPACT_COLUMN].map((column) => (
              <SortHeader
                key={column.key}
                column={column}
                sort={sort}
                onSort={onSort}
              />
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.06] light:divide-slate-200">
          {sorted.map((player) => (
            <tr
              key={player.playerId}
              className="text-gray-200 light:text-gray-700"
            >
              <td className={`${STICKY_CELL} py-2 pr-3`}>
                <Link
                  to={playerPath(player.playerId, season)}
                  className="flex items-center gap-3 font-semibold text-white hover:underline light:text-gray-900"
                >
                  <Headshot
                    src={player.headshot}
                    name={player.name}
                    team={team}
                    size="hidden h-9 w-9 sm:block"
                  />
                  <FitText as="span" className="min-w-0 flex-1">
                    {player.name}
                  </FitText>
                </Link>
              </td>
              {columns.map((column) => (
                <td
                  key={column.key}
                  className="py-2 pl-3 text-right tabular-nums"
                >
                  {(column.format || plain)(column.value(player))}
                </td>
              ))}
              <td
                className={`py-2 pl-3 text-right font-bold tabular-nums ${
                  player.eligible ? "pwhl-accent-text" : "text-gray-500"
                }`}
                title={
                  player.eligible
                    ? undefined
                    : "Below the ice-time minimum for ranking"
                }
              >
                {percent(player.impactPercentile)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const PwhlRoster = () => {
  const { team } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const season = searchParams.get("season");
  const [state, setState] = useState({ data: null, error: "", loading: true });

  useEffect(() => {
    let cancelled = false;
    setState((previous) => ({ ...previous, loading: true, error: "" }));
    pwhlApi
      .roster(team, season)
      .then(
        (data) => !cancelled && setState({ data, error: "", loading: false })
      )
      .catch(
        (error) =>
          !cancelled &&
          setState({ data: null, error: error.message, loading: false })
      );
    return () => {
      cancelled = true;
    };
  }, [team, season]);

  const { data, error, loading } = state;

  useEffect(() => {
    document.title = data
      ? `${data.team.name} Roster | PWHL | Blue Line Breakdown`
      : "PWHL Roster | Blue Line Breakdown";
  }, [data]);

  return (
    <PwhlLayout>
      <PwhlSearch />
      {loading && !data && (
        <div className="flex justify-center py-16">
          <Loader2 className="pwhl-accent-text h-10 w-10 animate-spin" />
        </div>
      )}
      {error && <PwhlMessage tone="error">{error}</PwhlMessage>}

      {data && (
        <div
          className={`content-reveal space-y-5 transition-opacity ${loading ? "opacity-60" : ""}`}
        >
          <section className="liquid-glass-strong flex flex-col items-center gap-5 rounded-[32px] px-6 py-6 md:flex-row">
            <img
              src={data.team.logo}
              alt={data.team.name}
              onError={hideBrokenImage}
              className="h-20 w-20 shrink-0 object-contain"
            />
            <div className="min-w-0 flex-1 text-center md:text-left">
              <Link
                to={teamPath(data.team.id, data.season)}
                className="pwhl-accent-text inline-flex items-center gap-1 text-sm font-semibold hover:underline"
              >
                <ArrowLeft className="h-4 w-4" /> Team profile
              </Link>
              <h1 className="mt-1 text-[2rem] font-extrabold tracking-display text-white light:text-gray-900">
                {data.team.name} Roster
              </h1>
              <CombinedRatingNote combinedSeason={data.combinedSeason}>
                {" "}
                Other stats are {seasonLabel(data.season)} only.
              </CombinedRatingNote>
            </div>
            <div className="w-36">
              <AppSelect
                placeholder="Season"
                value={String(data.season)}
                onChange={(event) =>
                  setSearchParams({ season: event.target.value })
                }
                className="app-field w-full px-4 py-2 pr-10 text-sm normal-case tracking-normal text-white light:text-gray-900"
              >
                {seasonChoices(data).map((value) => (
                  <option key={value} value={String(value)}>
                    {seasonLabel(value)}
                  </option>
                ))}
              </AppSelect>
            </div>
          </section>

          {GROUPS.filter((group) => data[group.key]?.length > 0).map(
            (group) => (
              <PwhlPanel
                key={group.key}
                title={group.title}
                className={FLAT_PANEL}
              >
                <RosterTable
                  players={data[group.key]}
                  columns={group.columns}
                  season={data.season}
                  team={data.team.id}
                />
              </PwhlPanel>
            )
          )}
        </div>
      )}
    </PwhlLayout>
  );
};
