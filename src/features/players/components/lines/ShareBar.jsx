import { Tooltip } from "components/ui/Tooltip";
import { getOrdinal } from "utils/ordinal";
import { getPercentileHue } from "utils/percentileColor";
import { useTheme } from "providers/ThemeContext";

export const SHARE_STATS = [
  {
    key: "possession",
    label: "Possession",
    short: "CF",
    measured: "CF%",
    name: "shot attempts",
  },
  {
    key: "chances",
    label: "Chances",
    short: "xG",
    measured: "Net xG",
    name: "expected goals",
    net: true,
  },
  { key: "goals", label: "Goals", short: "GF", measured: "GF%", name: "goals" },
];

export const TRANSITION_STATS = [
  {
    key: "ozEntries",
    label: "pOZ Entries",
    short: "pOZEn",
    measured: "pOZEn%",
    name: "proxied offensive zone entries",
    transition: true,
  },
  {
    key: "dzExits",
    label: "pDZ Exits",
    short: "pDZEx",
    measured: "pDZEx%",
    name: "proxied defensive zone exits",
    transition: true,
  },
];

const formatCount = (value, decimals) =>
  value == null ? "-" : Number(value).toFixed(decimals);

export const formatToi = (minutes) => {
  const seconds = Math.round((Number(minutes) || 0) * 60);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};

export const formatShare = (value) =>
  value == null ? "-" : `${(Number(value) * 100).toFixed(1)}%`;

const signed = (value, decimals) => {
  const rounded = Number(value).toFixed(decimals);
  if (Number(rounded) === 0) return (0).toFixed(decimals);
  return `${value > 0 ? "+" : "−"}${Math.abs(value).toFixed(decimals)}`;
};

export const formatNet = (value, decimals = 2) =>
  value == null ? "-" : signed(Number(value), decimals);

const toneColor = (percentile, onLight) => {
  const hue = getPercentileHue(percentile);
  return hue == null ? undefined : `hsl(${hue}, 85%, ${onLight ? 40 : 60}%)`;
};

const shareTone = (value, onLight) =>
  value == null
    ? undefined
    : toneColor(50 + (Number(value) - 0.5) * 250, onLight);

const useOnLight = (shareable) => {
  const { actualTheme } = useTheme();
  return !shareable && actualTheme === "light";
};

const deltaAmount = (delta, stat) =>
  stat?.net ? Math.round(delta * 100) / 100 : Math.round(delta * 1000) / 10;

const formatDelta = (delta, stat) => {
  const amount = deltaAmount(delta, stat);
  const decimals = stat?.net ? 2 : 1;
  if (amount === 0) return `±${(0).toFixed(decimals)}`;
  return `${amount > 0 ? "+" : "−"}${Math.abs(amount).toFixed(decimals)}`;
};

const deltaTone = (delta, stat, shareable) => {
  if (deltaAmount(delta, stat) === 0) {
    return shareable ? "text-gray-400" : "text-gray-400 light:text-slate-600";
  }
  if (delta > 0) {
    return shareable
      ? "text-emerald-400"
      : "text-emerald-400 light:text-emerald-700";
  }
  return shareable ? "text-rose-400" : "text-rose-400 light:text-rose-700";
};

const TooltipRow = ({ label, value }) => (
  <div className="flex justify-between gap-3 tabular-nums">
    <span>{label}</span>
    <span className="font-semibold">{value}</span>
  </div>
);

const NetTooltipRows = ({ stat, values }) => {
  const perSixty = values.net !== undefined;
  const total = perSixty ? values.net : values.value;
  return (
    <>
      <TooltipRow
        label={`${stat.short} for`}
        value={formatCount(values.for, 2)}
      />
      <TooltipRow
        label={`${stat.short} against`}
        value={formatCount(values.against, 2)}
      />
      <TooltipRow label={`Net ${stat.name}`} value={formatNet(total)} />
      {perSixty && (
        <TooltipRow label="Net per 60" value={formatNet(values.value)} />
      )}
      <TooltipRow
        label={`Share of ${stat.name}`}
        value={formatShare(values.share)}
      />
    </>
  );
};

const ShareTooltipRows = ({ stat, values }) => (
  <>
    {stat.transition ? (
      <div className="flex justify-between gap-3 tabular-nums">
        <span>Successful</span>
        <span className="font-semibold">
          {formatCount(values.for, 0)}/{formatCount(values.opportunities, 0)}
        </span>
      </div>
    ) : (
      <>
        <div className="flex justify-between gap-3 tabular-nums">
          <span>{stat.short} for</span>
          <span className="font-semibold">{formatCount(values.for, 0)}</span>
        </div>
        <div className="flex justify-between gap-3 tabular-nums">
          <span>{stat.short} against</span>
          <span className="font-semibold">
            {formatCount(values.against, 0)}
          </span>
        </div>
      </>
    )}
    <div className="flex justify-between gap-3 tabular-nums">
      <span>{stat.transition ? "Success rate" : `Share of ${stat.name}`}</span>
      <span className="font-semibold">{formatShare(values.value)}</span>
    </div>
    {values.adjusted != null && (
      <div className="flex justify-between gap-3 tabular-nums">
        <span>Sample-adjusted</span>
        <span className="font-semibold">{formatShare(values.adjusted)}</span>
      </div>
    )}
  </>
);

export const ShareTooltipContent = ({ stat, values }) => (
  <div className="space-y-1.5">
    <div className="font-semibold text-white light:text-gray-900">
      {stat.label} · {stat.measured}
    </div>
    {stat.net ? (
      <NetTooltipRows stat={stat} values={values} />
    ) : (
      <ShareTooltipRows stat={stat} values={values} />
    )}
    {values.percentile != null && (
      <TooltipRow
        label="League percentile"
        value={getOrdinal(values.percentile)}
      />
    )}
  </div>
);

const netTone = (values, onLight) =>
  values?.percentile != null
    ? toneColor(values.percentile, onLight)
    : toneColor(values?.value > 0 ? 75 : values?.value < 0 ? 25 : 50, onLight);

const netDisplay = (values, onLight) => ({
  showPercentile: false,
  amount: values?.value ?? null,
  width:
    values?.value == null
      ? 0
      : Math.min(100, Math.max(0, values.percentile ?? 50)),
  color: values?.value == null ? undefined : netTone(values, onLight),
  label: formatNet(values?.value),
});

const barDisplay = (stat, values, mode, onLight = false) => {
  if (stat?.net && mode !== "percentile") return netDisplay(values, onLight);
  const showPercentile = mode === "percentile";
  const amount = showPercentile
    ? values?.percentile
    : values?.value == null
      ? null
      : values.value * 100;
  return {
    showPercentile,
    amount,
    width: amount == null ? 0 : Math.min(100, Math.max(0, amount)),
    color: showPercentile
      ? toneColor(values?.percentile, onLight)
      : shareTone(values?.value, onLight),
    label: showPercentile
      ? values?.percentile == null
        ? "-"
        : getOrdinal(values.percentile)
      : formatShare(values?.value),
  };
};

const BarBody = ({ stat, display, delta, shareable = false }) => (
  <>
    <span
      className={
        shareable
          ? "mb-2 flex items-baseline justify-between gap-2"
          : "mb-1 flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-1"
      }
    >
      <span
        className={`min-w-0 truncate font-semibold text-gray-400 ${shareable ? "text-lg" : "text-[11px] light:text-slate-600 sm:text-xs"}`}
        data-export-nudge={shareable ? 6 : undefined}
      >
        {stat.label}
      </span>
      <span className="flex shrink-0 items-baseline gap-1.5">
        <span
          className={`font-bold ${shareable ? "text-2xl" : "text-xs tabular-nums sm:text-sm"}`}
          style={{ color: display.color }}
          data-export-nudge={shareable ? 8 : undefined}
        >
          {display.label}
        </span>
        {delta != null && (
          <span
            className={`font-semibold ${deltaTone(delta, stat, shareable)} ${shareable ? "text-base" : "text-[11px] tabular-nums sm:text-xs"}`}
            data-export-nudge={shareable ? 6 : undefined}
          >
            {formatDelta(delta, stat)}
          </span>
        )}
      </span>
    </span>
    <span
      className={`relative block w-full overflow-hidden rounded-full bg-white/[0.06] ${shareable ? "h-3.5" : "h-2.5 light:bg-slate-300"}`}
    >
      <span
        className="block h-full rounded-full transition-[width] duration-700 ease-out"
        style={{ width: `${display.width}%`, background: display.color }}
      />
      {!display.showPercentile && (
        <span
          className={`absolute inset-y-0 left-1/2 w-px bg-white/30 ${shareable ? "" : "light:bg-slate-400"}`}
          aria-hidden="true"
        />
      )}
    </span>
  </>
);

export const ShareBar = ({
  id,
  stat,
  values,
  mode,
  delta,
  shareable = false,
}) => {
  const display = barDisplay(stat, values, mode, useOnLight(shareable));
  if (shareable) {
    return (
      <div className="block w-full min-w-0">
        <BarBody stat={stat} display={display} delta={delta} shareable />
      </div>
    );
  }
  return (
    <Tooltip
      id={id}
      width="w-56"
      content={<ShareTooltipContent stat={stat} values={values || {}} />}
    >
      <button
        type="button"
        className="block w-full min-w-0 cursor-default rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-[#7ee340]"
        aria-label={`${stat.label}: ${display.label}${delta != null ? `, ${formatDelta(delta, stat)} vs together` : ""}`}
      >
        <BarBody stat={stat} display={display} delta={delta} />
      </button>
    </Tooltip>
  );
};

const RING_RADIUS = 18;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const showsGoalCounts = (stat, display, values) =>
  display.showPercentile &&
  stat?.key === "goals" &&
  values?.for != null &&
  values?.against != null;

const ringLabel = (stat, display, values) => {
  if (showsGoalCounts(stat, display, values)) {
    return `${formatCount(values.for, 0)}:${formatCount(values.against, 0)}`;
  }
  if (display.amount == null) return "-";
  if (display.showPercentile) return String(Math.round(display.amount));
  return stat?.net ? formatNet(display.amount, 1) : display.amount.toFixed(1);
};

const ringTextSize = (label, display, shareable) => {
  if (shareable) return label.length > 5 ? "text-base" : "text-[1.25rem]";
  if (label.length > 4) return "text-[9px] tracking-tighter sm:text-xs";
  if (label.length > 3 || !display.showPercentile) {
    return "text-[10px] tracking-tight sm:text-sm sm:tracking-normal";
  }
  return "text-[11px] sm:text-sm";
};

const RingBody = ({ stat, values, display, shareable = false }) => {
  const label = ringLabel(stat, display, values);
  return (
    <span
      className={`relative flex shrink-0 items-center justify-center ${shareable ? "h-[68px] w-[68px]" : "h-9 w-9 sm:h-[52px] sm:w-[52px]"}`}
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 44 44"
        aria-hidden="true"
      >
        <g transform="rotate(-90 22 22)">
          <circle
            cx="22"
            cy="22"
            r={RING_RADIUS}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            className={shareable ? undefined : "light:stroke-slate-300"}
            strokeWidth="4"
          />
          {display.amount != null && (
            <circle
              cx="22"
              cy="22"
              r={RING_RADIUS}
              fill="none"
              stroke={display.color}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE * (1 - display.width / 100)}
              className="transition-[stroke-dashoffset] duration-700 ease-out"
            />
          )}
        </g>
      </svg>
      <span
        className={`relative whitespace-nowrap font-bold text-white ${shareable ? "" : "light:text-gray-900 tabular-nums"} ${ringTextSize(label, display, shareable)}`}
        data-export-nudge={shareable ? 8 : undefined}
      >
        {label}
      </span>
    </span>
  );
};

export const ShareRing = ({
  id,
  stat,
  values,
  mode,
  shareable = false,
  visibility = "flex",
}) => {
  const display = barDisplay(stat, values, mode, useOnLight(shareable));
  if (shareable) {
    return (
      <div className="flex justify-center">
        <RingBody stat={stat} values={values} display={display} shareable />
      </div>
    );
  }
  return (
    <div className={`${visibility} justify-center`}>
      <Tooltip
        id={id}
        width="w-56"
        content={<ShareTooltipContent stat={stat} values={values || {}} />}
      >
        <button
          type="button"
          className="cursor-default rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#7ee340]"
          aria-label={`${stat.label}: ${
            showsGoalCounts(stat, display, values)
              ? `${ringLabel(stat, display, values)} GF:GA, ${display.label} percentile`
              : display.label
          }`}
        >
          <RingBody stat={stat} values={values} display={display} />
        </button>
      </Tooltip>
    </div>
  );
};
