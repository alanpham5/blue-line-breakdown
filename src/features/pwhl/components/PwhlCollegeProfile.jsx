import { PieChart, Shield } from "lucide-react";
import { getOrdinal } from "utils/ordinal";
import { POSITION_PLURALS, seasonLabel } from "features/pwhl/format";
import { PwhlPanel } from "features/pwhl/components/PwhlLayout";

const SIZES = {
  page: {
    text: "text-sm",
    head: "text-xs",
    group: "text-xs",
    cell: "px-1.5 py-2 sm:px-3",
    pill: "min-w-[2.1rem] px-1.5 py-0.5 text-[0.8rem]",
    roster: "hidden sm:inline",
    numeric: "tabular-nums",
    forceDark: false,
  },
  share: {
    text: "text-[22px]",
    head: "text-[16px]",
    group: "text-[17px]",
    cell: "px-4 py-2.5",
    pill: "min-w-[3.2rem] px-2.5 py-0.5 text-[20px]",
    roster: "",
    numeric: "",
    nudge: 10,
    pillNudge: 9,
    headNudge: 7,
    forceDark: true,
  },
};
const GOALIE_SIZES = {
  page: {
    record: "text-2xl",
    recordMeta: "text-sm",
    label: "text-xs",
    value: "text-3xl",
    ordinal: "text-sm",
    tile: "rounded-2xl p-3 sm:p-4",
    track: "h-1.5",
    marker: 14,
    textNudge: undefined,
    valueNudge: undefined,
    recordNudge: undefined,
    forceDark: false,
  },
  share: {
    record: "text-[34px]",
    recordMeta: "text-[19px]",
    label: "text-[17px]",
    value: "text-[50px]",
    ordinal: "text-[19px]",
    tile: "rounded-3xl p-5",
    track: "h-2.5",
    marker: 22,
    textNudge: 8,
    valueNudge: 22,
    recordNudge: 15,
    forceDark: true,
  },
};
const GAUGE_STOPS = [0, 25, 50, 75, 100];
const TOTAL_COLUMNS = "2 / 4";
const SHARE_COLUMNS = "5 / 8";

const hasValue = (value) => value !== null && value !== undefined;

const peerLabel = (position) =>
  `D-I ${(POSITION_PLURALS[position] || "players").toLowerCase()}`;

const themer = (forceDark) => (dark, light) =>
  forceDark ? dark : `${dark} ${light}`;

const pillColor = (percentile) => {
  const extremity = Math.abs(percentile - 50) / 50;
  const hue = Math.round(percentile * 1.3);
  const lightness = Math.round(95 - 45 * extremity);
  return `hsl(${hue}, 80%, ${lightness}%)`;
};

export const collegeProfileSubtitle = (profile) =>
  [profile.team, seasonLabel(profile.season), profile.class]
    .filter(Boolean)
    .join(" · ");

export const shareLegend = (position) =>
  `Pctl ranks against ${peerLabel(position)} with 10+ GP.`;

const ALIGN = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
};

const Cell = ({ row, column, align = "end", className = "", children }) => (
  <div
    className={`relative z-10 flex items-center ${ALIGN[align]} ${className}`}
    style={{ gridRow: row, gridColumn: column }}
  >
    {children}
  </div>
);

const PercentilePill = ({ value, sizing }) =>
  hasValue(value) ? (
    <span
      className={`inline-flex justify-center rounded-full font-bold tabular-nums text-gray-950 ${sizing.pill}`}
      style={{ backgroundColor: pillColor(value) }}
    >
      <span data-export-nudge={sizing.pillNudge}>{Math.round(value)}</span>
    </span>
  ) : (
    <span className="text-gray-500">–</span>
  );

export const TeamShareTable = ({ shares, roster, team, size = "page" }) => {
  const sizing = SIZES[size];
  const tone = themer(sizing.forceDark);
  const lastRow = shares.length + 3;
  const header = `${sizing.head} font-semibold ${tone("text-gray-400", "light:text-gray-500")}`;
  const group = `${sizing.group} font-bold`;
  return (
    <div
      className={`grid ${sizing.text} ${sizing.numeric} ${tone("text-gray-200", "light:text-gray-700")}`}
      style={{
        gridTemplateColumns:
          "minmax(3.5rem, 1fr) auto auto 0.6rem auto auto auto",
      }}
    >
      <div
        className={`rounded-2xl ${tone("bg-white/[0.035]", "light:bg-slate-100/80")}`}
        style={{ gridRow: `1 / ${lastRow}`, gridColumn: TOTAL_COLUMNS }}
      />
      <div
        className="rounded-2xl bg-[var(--pwhl-accent-soft)]"
        style={{ gridRow: `1 / ${lastRow}`, gridColumn: SHARE_COLUMNS }}
      />
      <Cell
        row={1}
        column={TOTAL_COLUMNS}
        align="center"
        className={`${group} pt-2 ${tone("text-gray-300", "light:text-gray-600")}`}
      >
        <span data-export-nudge={sizing.headNudge}>NCAA</span>
      </Cell>
      <Cell
        row={1}
        column={SHARE_COLUMNS}
        align="center"
        className={`${group} pwhl-accent-text pt-2`}
      >
        <span data-export-nudge={sizing.headNudge}>
          Share of {team || "team"}
        </span>
      </Cell>
      <Cell row={2} column={1} align="start" className={`${header} pr-2`}>
        <span data-export-nudge={sizing.headNudge}>Stat</span>
      </Cell>
      {[
        [2, "Total", "end"],
        [3, "Pctl", "center"],
        [5, "Share", "end"],
        [6, "Rank", "center"],
        [7, "Pctl", "center"],
      ].map(([column, label, align]) => (
        <Cell
          key={column}
          row={2}
          column={column}
          align={align}
          className={`${header} ${sizing.cell} pb-1 pt-1`}
        >
          <span data-export-nudge={sizing.headNudge}>{label}</span>
        </Cell>
      ))}
      {shares.map((stat, index) => {
        const row = index + 3;
        return [
          <Cell
            key={`${stat.key}-label`}
            row={row}
            column={1}
            align="start"
            className={`py-2 pr-2 font-semibold ${tone("text-white", "light:text-gray-900")}`}
          >
            <span data-export-nudge={sizing.nudge}>{stat.label}</span>
          </Cell>,
          <Cell
            key={`${stat.key}-count`}
            row={row}
            column={2}
            className={sizing.cell}
          >
            <span data-export-nudge={sizing.nudge}>{stat.count}</span>
          </Cell>,
          <Cell
            key={`${stat.key}-pctl`}
            row={row}
            column={3}
            align="center"
            className={sizing.cell}
          >
            <PercentilePill value={stat.percentile} sizing={sizing} />
          </Cell>,
          <Cell
            key={`${stat.key}-share`}
            row={row}
            column={5}
            className={`${sizing.cell} font-semibold`}
          >
            <span data-export-nudge={sizing.nudge}>
              {`${Math.round((stat.share || 0) * 100)}%`}
            </span>
          </Cell>,
          <Cell
            key={`${stat.key}-rank`}
            row={row}
            column={6}
            align="center"
            className={`${sizing.cell} whitespace-nowrap`}
          >
            <span data-export-nudge={sizing.nudge}>
              {stat.teamRank ? getOrdinal(stat.teamRank) : "–"}
              {stat.teamRank && roster ? (
                <span className={`text-gray-500 ${sizing.roster}`}>
                  &nbsp;/ {roster}
                </span>
              ) : null}
            </span>
          </Cell>,
          <Cell
            key={`${stat.key}-share-pctl`}
            row={row}
            column={7}
            align="center"
            className={sizing.cell}
          >
            <PercentilePill value={stat.sharePercentile} sizing={sizing} />
          </Cell>,
        ];
      })}
      <div style={{ gridRow: lastRow, gridColumn: "1 / -1" }} className="h-2" />
    </div>
  );
};

export const isGoalieProfile = (profile) => Array.isArray(profile?.box);

const formatBoxValue = (stat) => {
  if (stat.key === "save_pct") return stat.value.toFixed(3).replace(/^0/, "");
  if (stat.key === "gaa") return stat.value.toFixed(2);
  return Math.round(stat.value).toLocaleString();
};

const gaugeGradient = `linear-gradient(90deg, ${GAUGE_STOPS.map(
  (stop) => `${pillColor(stop)} ${stop}%`
).join(", ")})`;

const PercentileGauge = ({ percentile, sizing, tone }) => (
  <div className={`relative w-full rounded-full ${sizing.track}`}>
    <div
      className="absolute inset-0 rounded-full opacity-80"
      style={{ background: gaugeGradient }}
    />
    {hasValue(percentile) && (
      <div
        className={`absolute top-1/2 rounded-full border-2 shadow ${tone(
          "border-[#16121f]",
          "light:border-white"
        )}`}
        style={{
          width: sizing.marker,
          height: sizing.marker,
          left: `calc(${percentile}% - ${sizing.marker / 2}px)`,
          transform: "translateY(-50%)",
          backgroundColor: pillColor(percentile),
        }}
      />
    )}
  </div>
);

const GoalieTile = ({ stat, sizing, tone }) => (
  <div
    className={`flex flex-col gap-3 ${sizing.tile} ${tone(
      "bg-white/[0.04]",
      "light:bg-slate-100/80"
    )}`}
  >
    <div className="flex items-baseline justify-between gap-2">
      <span
        className={`${sizing.label} font-semibold ${tone("text-gray-400", "light:text-gray-500")}`}
      >
        <span data-export-nudge={sizing.textNudge}>{stat.label}</span>
      </span>
      {hasValue(stat.percentile) && (
        <span
          className={`${sizing.ordinal} font-bold tabular-nums ${tone("text-gray-200", "light:text-gray-700")}`}
          data-export-nudge={sizing.textNudge}
        >
          {getOrdinal(Math.round(stat.percentile))}
        </span>
      )}
    </div>
    <div
      className={`${sizing.value} font-extrabold leading-none tabular-nums ${tone("text-white", "light:text-gray-900")}`}
    >
      <span data-export-nudge={sizing.valueNudge}>{formatBoxValue(stat)}</span>
    </div>
    <PercentileGauge percentile={stat.percentile} sizing={sizing} tone={tone} />
  </div>
);

const recordLine = ({ wins, losses, ties }) =>
  [wins, losses, ties].map((value) => value ?? 0).join("–");

export const GoalieBoxScore = ({ profile, size = "page" }) => {
  const sizing = GOALIE_SIZES[size];
  const tone = themer(sizing.forceDark);
  const { record } = profile;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span
          className={`pwhl-accent-text ${sizing.record} font-extrabold tabular-nums`}
          data-export-nudge={sizing.recordNudge}
        >
          {recordLine(record)}
        </span>
        <span
          className={`${sizing.recordMeta} ${tone("text-gray-400", "light:text-gray-500")}`}
          data-export-nudge={sizing.textNudge}
        >
          {record.gamesPlayed ?? 0} GP ·{" "}
          {(record.minutes ?? 0).toLocaleString()} min
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {profile.box.map((stat) => (
          <GoalieTile key={stat.key} stat={stat} sizing={sizing} tone={tone} />
        ))}
      </div>
    </div>
  );
};

export const goalieLegend = (position) =>
  `Percentiles against ${peerLabel(position)} with 10+ GP.`;

export const PwhlCollegeProfile = ({ profile, position }) => {
  const goalie = isGoalieProfile(profile);
  return (
    <PwhlPanel
      title={goalie ? "College Crease" : "College Production"}
      subtitle={collegeProfileSubtitle(profile)}
      icon={goalie ? Shield : PieChart}
      className="flex h-full flex-col"
    >
      {goalie ? (
        <GoalieBoxScore profile={profile} />
      ) : (
        <TeamShareTable
          shares={profile.teamShare}
          roster={profile.teamRoster}
          team={profile.team}
        />
      )}
      <p className="mt-3 text-xs text-gray-400 light:text-gray-500">
        {goalie ? goalieLegend(position) : shareLegend(position)}
      </p>
    </PwhlPanel>
  );
};
