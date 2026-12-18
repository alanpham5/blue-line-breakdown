import { useId, useMemo } from "react";
import { Crosshair, Info } from "lucide-react";
import { Tooltip } from "components/ui/Tooltip";
import { SectionLabel } from "features/players/components/PlayerDifficultyCard";
import { getOrdinal } from "utils/ordinal";
import {
  HalfRink,
  ICE_PALETTE,
  insideZone,
} from "features/pwhl/components/PwhlRink";

const ATTEMPTS_COLOR = "#22d3ee";
const POWER_PLAY_COLOR = "#f59e0b";
const PENALTY_KILL_COLOR = "#a78bfa";
const RING_RADIUS = 18;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const TEXT_SIZES = {
  page: {
    title: "text-lg",
    statLabel: "text-sm",
    statValue: "text-base",
  },
  share: {
    title: "text-[1.65rem]",
    statLabel: "text-xl",
    statValue: "text-[1.6rem]",
  },
};
const textSizes = (shareable) => TEXT_SIZES[shareable ? "share" : "page"];
const HEAT_FULL_SCALE = 0.4;
const HEAT_MIN_VISIBLE = 0.02;
const HEAT_MAX_OPACITY = 0.85;
const MORE_SHOTS_COLOR = "#dc2626";
const SHOT_MAP_PEER_LABELS = { forwards: "forward", defenders: "defender" };

const formatSeconds = (seconds) => {
  const total = Math.round(Number(seconds) || 0);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

const formatPercent = (value) =>
  value == null ? "-" : `${Math.round(value)}%`;

const attemptSegments = (shotAttempts) => [
  {
    label: "For",
    color: FOR_COLOR,
    value: shotAttempts.for,
    detail: formatPercent(shotAttempts.share),
  },
  {
    label: "Against",
    color: AGAINST_COLOR,
    value: shotAttempts.against,
    detail: formatPercent(
      shotAttempts.share == null ? null : 100 - shotAttempts.share
    ),
  },
];

const usageRings = (usage) =>
  [
    usage.shotAttempts && {
      label: "5v5 Attempts",
      color: ATTEMPTS_COLOR,
      labelClassName: "text-cyan-400 light:text-cyan-700",
      value: formatPercent(usage.shotAttempts.share),
      percentile: usage.shotAttempts.percentile,
    },
    usage.specialTeams && {
      label: "PP / GP",
      color: POWER_PLAY_COLOR,
      labelClassName: "text-amber-500 light:text-amber-700",
      value: formatSeconds(usage.specialTeams.powerPlaySecondsPerGame),
      percentile: usage.specialTeams.powerPlayPercentile,
    },
    usage.specialTeams && {
      label: "PK / GP",
      color: PENALTY_KILL_COLOR,
      labelClassName: "text-violet-400 light:text-violet-700",
      value: formatSeconds(usage.specialTeams.penaltyKillSecondsPerGame),
      percentile: usage.specialTeams.penaltyKillPercentile,
    },
  ].filter(Boolean);

const heatCells = (heat) =>
  (heat?.values || []).flatMap((value, index) => {
    if (value < HEAT_MIN_VISIBLE) return [];
    return [
      {
        x: heat.left + (index % heat.columns) * heat.cellFeet,
        y: heat.top + Math.floor(index / heat.columns) * heat.cellFeet,
        opacity: HEAT_MAX_OPACITY * Math.min(1, value / HEAT_FULL_SCALE),
        size: heat.cellFeet,
      },
    ];
  });

const ShotHeatmap = ({ locations, heat }) => {
  const blurId = `pwhl-heat-${useId().replace(/:/g, "")}`;
  const inside = useMemo(() => locations.filter(insideZone), [locations]);
  const cells = useMemo(() => heatCells(heat), [heat]);
  const goals = inside.filter((location) => location[2]);
  return (
    <HalfRink
      label={`Shot locations: ${inside.length} shots, ${goals.length} goals in the offensive zone`}
      defs={
        <filter id={blurId} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="1.5" />
        </filter>
      }
      underlay={
        <g filter={`url(#${blurId})`}>
          {cells.map((cell) => (
            <rect
              key={`${cell.x}-${cell.y}`}
              x={cell.x}
              y={cell.y}
              width={cell.size + 0.05}
              height={cell.size + 0.05}
              fill={MORE_SHOTS_COLOR}
              fillOpacity={cell.opacity}
            />
          ))}
        </g>
      }
    >
      {inside.map(([lateral, depth, goal], index) =>
        goal ? null : (
          <circle
            key={`shot-${index}`}
            cx={lateral}
            cy={depth}
            r="0.55"
            fill={ICE_PALETTE.shot}
            fillOpacity="0.35"
          />
        )
      )}
      {goals.map(([lateral, depth], index) => (
        <circle
          key={`goal-${index}`}
          cx={lateral}
          cy={depth}
          r="1.15"
          fill={ICE_PALETTE.shot}
          stroke="#ffffff"
          strokeWidth="0.45"
        />
      ))}
    </HalfRink>
  );
};

const exportNudge = (shareable, pixels) =>
  shareable ? { "data-export-nudge": pixels } : {};

const ShotStat = ({ label, value, shareable }) => (
  <div>
    <p
      className={`${textSizes(shareable).statLabel} font-semibold uppercase tracking-[0.06em] text-gray-400 light:text-gray-500`}
      {...exportNudge(shareable, 5)}
    >
      {label}
    </p>
    <p
      className={`${textSizes(shareable).statValue} font-medium tabular-nums text-white light:text-gray-900`}
      {...exportNudge(shareable, 9)}
    >
      {value}
    </p>
  </div>
);

const ShotLegend = ({ comparedTo, shareable }) => (
  <div
    className={`${shareable ? "mt-2 text-base" : "mt-1.5 text-xs"} text-gray-400 light:text-gray-500`}
  >
    <span
      className={`block ${shareable ? "h-2" : "h-1.5"} rounded-full`}
      style={{
        background: `linear-gradient(90deg, transparent, ${MORE_SHOTS_COLOR})`,
      }}
    />
    <span
      className="mt-0.5 flex justify-between gap-2"
      {...exportNudge(shareable, 4)}
    >
      <span>Avg</span>
      <span>More than avg {SHOT_MAP_PEER_LABELS[comparedTo] || "skater"}</span>
    </span>
  </div>
);

const ShotMap = ({ shotLocations, shareable }) => (
  <div>
    <div className="mb-2">
      <SectionLabel
        shareable={shareable}
        sizeClassName={textSizes(shareable).title}
      >
        Shot Map
      </SectionLabel>
    </div>
    <div className="flex items-center justify-center gap-6">
      <div
        className={`w-full ${shareable ? "max-w-[360px]" : "max-w-[18rem]"}`}
      >
        <ShotHeatmap
          locations={shotLocations.locations}
          heat={shotLocations.heat}
        />
        {shotLocations.heat && (
          <ShotLegend
            comparedTo={shotLocations.comparedTo}
            shareable={shareable}
          />
        )}
      </div>
      <div
        className={`flex shrink-0 flex-col ${shareable ? "gap-4" : "gap-3"}`}
      >
        <ShotStat
          label="Shots"
          value={shotLocations.shots}
          shareable={shareable}
        />
        <ShotStat
          label="Goals"
          value={shotLocations.goals}
          shareable={shareable}
        />
        <ShotStat
          label="Avg Dist"
          value={`${Math.round(shotLocations.averageDistance)} ft`}
          shareable={shareable}
        />
        <div
          className={`flex items-center gap-3 ${shareable ? "text-base" : "text-xs"} text-gray-400 light:text-gray-500`}
        >
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
            <span {...exportNudge(shareable, 7)}>Shot</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full border border-white bg-slate-900" />
            <span {...exportNudge(shareable, 7)}>Goal</span>
          </span>
        </div>
      </div>
    </div>
  </div>
);

const UsageInfo = () => (
  <Tooltip
    id="pwhl-usage"
    position="bottom"
    width="w-64 sm:w-72"
    content={
      <div className="space-y-2">
        <div className="font-semibold text-amber-300 light:text-amber-600">
          Where she shoots and how she was used
        </div>
        <div>
          The shot map shows every shot on goal, turned to attack one net. Red
          areas are where she shoots more often than an average player at her
          position; small samples are pulled toward average.
        </div>
        <div>
          Usage comes from the league&apos;s shift charts. 5v5 Attempts is her
          on-ice share of 5-on-5 shots on goal and blocked shots (the league
          records no missed shots). PP and PK are power-play and penalty-kill
          time per game.
        </div>
        <div>
          Each ring fills to her league percentile against the same position.
          For PP and PK a fuller ring means more of that usage, not better.
        </div>
      </div>
    }
  >
    <button
      className="shrink-0 text-gray-400 transition-colors hover:text-gray-200 light:text-gray-500 light:hover:text-gray-700"
      aria-label="Info about shooting and usage"
    >
      <Info className="h-4 w-4" />
    </button>
  </Tooltip>
);

const UsageRing = ({ ring, shareable }) => {
  const filled = Math.min(100, Math.max(0, Number(ring.percentile) || 0));
  return (
    <div
      className={`flex min-w-0 flex-col items-center rounded-xl border border-white/[0.05] bg-white/[0.025] text-center ${shareable ? "px-2 py-3" : "px-1 py-2.5 light:border-slate-200 light:bg-white/55"}`}
    >
      <div
        className={`relative ${shareable ? "h-[6.5rem] w-[6.5rem]" : "h-[4.5rem] w-[4.5rem] sm:h-20 sm:w-20"}`}
      >
        <svg className="h-full w-full" viewBox="0 0 44 44" aria-hidden="true">
          <g transform="rotate(-90 22 22)">
            <circle
              cx="22"
              cy="22"
              r={RING_RADIUS}
              fill="none"
              stroke={ring.color}
              strokeOpacity="0.18"
              strokeWidth="3.5"
            />
            <circle
              cx="22"
              cy="22"
              r={RING_RADIUS}
              fill="none"
              stroke={ring.color}
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE * (1 - filled / 100)}
              className="transition-all duration-1000 ease-out"
            />
          </g>
        </svg>
        <span
          className={`absolute inset-0 flex items-center justify-center font-bold tabular-nums text-white light:text-gray-900 ${shareable ? "text-2xl" : "text-sm sm:text-base"}`}
        >
          <span {...exportNudge(shareable, 8)}>{ring.value}</span>
        </span>
      </div>
      <p
        className={`mt-1.5 whitespace-nowrap font-semibold ${ring.labelClassName} ${shareable ? "text-lg" : "text-xs sm:text-sm"}`}
        {...exportNudge(shareable, 6)}
      >
        {ring.label}
      </p>
      <p
        className={`whitespace-nowrap font-medium tabular-nums text-gray-400 light:text-gray-500 ${shareable ? "text-lg" : "text-xs sm:text-sm"}`}
        {...exportNudge(shareable, 6)}
      >
        {ring.percentile == null ? "-" : getOrdinal(ring.percentile)}
      </p>
    </div>
  );
};

const UsageRings = ({ usage, shareable }) => {
  const rings = usageRings(usage);
  if (!rings.length) return null;
  return (
    <div>
      <div className="mb-2">
        <SectionLabel
          shareable={shareable}
          sizeClassName={textSizes(shareable).title}
        >
          Usage
        </SectionLabel>
      </div>
      <div
        className={`grid ${shareable ? "gap-3" : "gap-2"}`}
        style={{
          gridTemplateColumns: `repeat(${rings.length}, minmax(0, 1fr))`,
        }}
      >
        {rings.map((ring) => (
          <UsageRing key={ring.label} ring={ring} shareable={shareable} />
        ))}
      </div>
    </div>
  );
};

export const hasPwhlUsage = (data) =>
  Boolean(data?.usage || data?.shotLocations?.shots);

export const PwhlUsageCard = ({
  usage,
  shotLocations,
  showInfo = true,
  forceDark = false,
  shareable = false,
}) => (
  <section
    className={`liquid-glass-strong liquid-glass-animate flex h-full flex-col rounded-[32px] ${shareable ? "min-h-0 p-6" : "min-h-[370px] p-5 sm:p-6"} ${forceDark ? "force-dark-player-card" : ""}`}
  >
    <div
      className={`${shareable ? "mb-3" : "mb-5"} flex items-start justify-between gap-3`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <Crosshair
          className={`${shareable ? "h-8 w-8" : "h-6 w-6"} shrink-0 text-amber-300 light:text-amber-600`}
        />
        <div>
          <h3
            className={`${shareable ? "shareable-icon-label text-3xl" : "text-xl sm:text-2xl"} font-bold tracking-display text-amber-300 light:text-amber-600`}
          >
            Shooting &amp; Usage
          </h3>
          {!shareable && (
            <p className="mt-0.5 text-xs text-gray-400 light:text-gray-500">
              ring = percentile vs. league
            </p>
          )}
        </div>
      </div>
      {showInfo && <UsageInfo />}
    </div>
    <div className={`flex flex-1 flex-col ${shareable ? "gap-6" : "gap-5"}`}>
      {shotLocations?.shots > 0 && (
        <ShotMap shotLocations={shotLocations} shareable={shareable} />
      )}
      {usage && <UsageRings usage={usage} shareable={shareable} />}
    </div>
  </section>
);
