import { useState } from "react";
import { Info, PieChart } from "lucide-react";
import { Tooltip } from "components/ui/Tooltip";
import { GoalieSaveHeatmap } from "features/players/components/GoalieSaveHeatmap";
import { ShotMixStrip } from "features/players/components/ShotMixStrip";
import {
  describeRingSegment,
  describeWedge,
  layoutRing,
  layoutWedges,
} from "features/players/components/tendencyChart";
import { getOrdinal } from "utils/ordinal";

const SHOOT_LABEL = "Shoot";

const clampPercent = (value) => Math.min(100, Math.max(0, Number(value) || 0));

const tendencyColors = {
  Shoot: {
    start: "#a8eaff",
    middle: "#32ade6",
    end: "#007aff",
  },
  "Offensive Buildup": {
    start: "#dab9ff",
    middle: "#af52de",
    end: "#5856d6",
  },
  "Physical Pressure": {
    start: "#ffe57a",
    middle: "#ffcc00",
    end: "#ff9500",
  },
  "Shot Blocking": {
    start: "#a7f3d0",
    middle: "#34c759",
    end: "#078844",
  },
  "Puck Freeze": {
    start: "#b7efff",
    middle: "#5ac8fa",
    end: "#007aff",
  },
  Rebounds: {
    start: "#ffe6a3",
    middle: "#ff9f0a",
    end: "#ff6b00",
  },
};

const fallbackColors = [
  tendencyColors.Shoot,
  tendencyColors["Offensive Buildup"],
  tendencyColors["Physical Pressure"],
  tendencyColors["Shot Blocking"],
];

const eventShare = (tendency, totalActions, count) =>
  totalActions > 0
    ? (Math.max(0, Number(tendency.percentage) || 0) / totalActions) * 100
    : 100 / count;

const TendencyShareBar = ({ tendencies, totalActions, shareable }) => (
  <div
    className={`flex ${shareable ? "h-9" : "h-6"} w-full overflow-hidden rounded-full border border-white/10 light:border-slate-200`}
    role="img"
    aria-label={tendencies
      .map((tendency) => `${tendency.label}: ${tendency.percentage}% of events`)
      .join(". ")}
  >
    {tendencies.map((tendency) => {
      const share = eventShare(tendency, totalActions, tendencies.length);
      return (
        <div
          key={tendency.label}
          className={`flex min-w-0 items-center justify-center gap-1 whitespace-nowrap px-1.5 ${shareable ? "text-sm" : "text-[0.68rem]"} font-bold tabular-nums text-white transition-all duration-1000 ease-out`}
          style={{
            width: `${share}%`,
            background: `linear-gradient(135deg, ${tendency.colors.start}, ${tendency.colors.middle} 55%, ${tendency.colors.end})`,
          }}
        >
          {share >= 30 && !shareable && (
            <span className="font-semibold">{tendency.label}</span>
          )}
          {share >= 12 && (
            <span className="shareable-tendency-bar-value">
              {Math.round(share)}%
            </span>
          )}
        </div>
      );
    })}
  </div>
);

const DONUT_OUTER_RADIUS = 100;
const DONUT_INNER_RADIUS = 68;
const DONUT_GAP_DEGREES = 2.5;

const DonutCenterValue = ({ tendency, share, shareable }) => (
  <div className="flex flex-col items-center leading-none">
    <span
      className={`${shareable ? "text-[1.9rem]" : "text-[1.4rem]"} font-bold tabular-nums`}
      style={{ color: tendency.colors.middle }}
      data-export-nudge={shareable ? 6 : undefined}
    >
      {Math.round(share)}%
    </span>
    <span
      className={`${shareable ? "mt-1 text-[0.8rem]" : "mt-0.5 text-[0.6rem]"} font-semibold uppercase tracking-[0.08em] text-gray-400 light:text-gray-500`}
      data-export-nudge={shareable ? 3 : undefined}
    >
      {tendency.label}
    </span>
  </div>
);

const TendencyShareDonut = ({ tendencies, totalActions, shareable }) => {
  const shares = tendencies.map((tendency) =>
    eventShare(tendency, totalActions, tendencies.length)
  );
  const segments = layoutRing(shares, DONUT_GAP_DEGREES);
  return (
    <div
      className={`relative mx-auto aspect-square w-full ${shareable ? "max-w-[250px]" : "max-w-[190px]"}`}
    >
      <svg
        className="h-full w-full overflow-visible drop-shadow-[0_18px_28px_rgba(0,0,0,0.24)]"
        viewBox="0 0 220 220"
        role="img"
        aria-label={tendencies
          .map(
            (tendency, index) =>
              `${tendency.label}: ${Math.round(shares[index])}% of events, ${getOrdinal(tendency.percentile)} league percentile`
          )
          .join(". ")}
      >
        <defs>
          {tendencies.map((tendency) => (
            <linearGradient
              key={tendency.gradientId}
              id={`donut-${tendency.gradientId}`}
              x1="12%"
              y1="5%"
              x2="88%"
              y2="100%"
            >
              <stop offset="0%" stopColor={tendency.colors.start} />
              <stop offset="52%" stopColor={tendency.colors.middle} />
              <stop offset="100%" stopColor={tendency.colors.end} />
            </linearGradient>
          ))}
        </defs>
        <circle
          cx="110"
          cy="110"
          r={(DONUT_OUTER_RADIUS + DONUT_INNER_RADIUS) / 2}
          fill="none"
          strokeWidth={DONUT_OUTER_RADIUS - DONUT_INNER_RADIUS}
          className="stroke-white/[0.06] light:stroke-slate-200"
        />
        {tendencies.map((tendency, index) =>
          segments[index].endAngle > segments[index].startAngle ? (
            <path
              key={tendency.label}
              d={describeRingSegment(
                DONUT_OUTER_RADIUS,
                DONUT_INNER_RADIUS,
                segments[index].startAngle,
                segments[index].endAngle
              )}
              fill={`url(#donut-${tendency.gradientId})`}
            />
          ) : null
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
        {tendencies.map((tendency, index) => (
          <DonutCenterValue
            key={tendency.label}
            tendency={tendency}
            share={shares[index]}
            shareable={shareable}
          />
        ))}
      </div>
    </div>
  );
};

const TendencyPercentileChips = ({ tendencies, shareable }) => (
  <div className="grid grid-cols-2 gap-2">
    {tendencies.map((tendency) => (
      <div
        key={tendency.label}
        className={`flex items-center justify-between gap-1.5 rounded-xl border border-white/[0.05] bg-white/[0.025] light:border-slate-200 light:bg-white/55 ${shareable ? "px-3 py-2.5" : "px-2 py-1.5"}`}
      >
        <span
          className={`flex min-w-0 items-center gap-1.5 whitespace-nowrap ${shareable ? "text-base" : "text-[0.7rem]"} font-semibold text-gray-300 light:text-gray-700`}
        >
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: tendency.colors.middle }}
          />
          <span className="shareable-tendency-chip-label min-w-0 truncate">
            {tendency.label}
          </span>
        </span>
        <span className="flex shrink-0 items-baseline gap-0.5">
          <span
            className={`shareable-tendency-chip-value ${shareable ? "text-xl" : "text-sm"} font-bold tabular-nums text-white light:text-gray-900`}
          >
            {Math.round(tendency.percentile)}
          </span>
          <span className="shareable-tendency-chip-unit text-[0.55rem] font-semibold uppercase text-gray-500">
            pctl
          </span>
        </span>
      </div>
    ))}
  </div>
);

export const PlayerTendenciesCard = ({
  tendencies,
  showInfo = true,
  forceDark = false,
  shareable = false,
  shotMap = null,
  shotMapPending = false,
  bar = false,
  compact = false,
  shotMix = null,
  wide = false,
}) => {
  const [shootLinked, setShootLinked] = useState(false);
  const isBar = bar || Boolean(shotMap);
  const isDonut = bar && !shotMap && !shotMapPending;
  const linksShotMix = Boolean(shotMix) && !shareable && !isBar;
  const isShoot = (tendency) => tendency.label === SHOOT_LABEL;
  const dimmed = (tendency) => shootLinked && !isShoot(tendency);
  const shootHover = (tendency) =>
    linksShotMix && isShoot(tendency)
      ? {
          onMouseEnter: () => setShootLinked(true),
          onMouseLeave: () => setShootLinked(false),
        }
      : {};
  const visibleTendencies = tendencies.slice(0, 4);
  const totalActions = visibleTendencies.reduce(
    (total, tendency) => total + Math.max(0, Number(tendency.percentage) || 0),
    0
  );
  const legendTendencies = visibleTendencies.map((tendency, index) => ({
    ...tendency,
    colors: tendencyColors[tendency.label] || fallbackColors[index],
    gradientId: `tendency-gradient-${index}`,
  }));
  const chartTendencies = layoutWedges(legendTendencies);

  return (
    <section
      className={`liquid-glass-strong liquid-glass-animate flex h-full flex-col rounded-[32px] ${shareable ? "p-6" : "p-5 sm:p-6"} ${forceDark ? "force-dark-player-card" : ""}`}
    >
      <div
        className={`${shareable || isBar ? "mb-3" : "mb-5"} flex items-start justify-between gap-3`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <PieChart
            className={`${shareable ? "h-8 w-8" : "h-6 w-6"} shrink-0 text-violet-300 light:text-violet-600`}
          />
          <div>
            <h3
              className={`${shareable ? "shareable-icon-label text-3xl" : "text-xl sm:text-2xl"} font-bold tracking-display text-violet-300 light:text-violet-600`}
            >
              Tendencies
            </h3>
            {!shareable && !isBar && (
              <p className="mt-0.5 text-xs text-gray-400 light:text-gray-500">
                angle = event share · radius = percentile
              </p>
            )}
          </div>
        </div>
        {showInfo && (
          <Tooltip
            id="player-tendencies"
            position="bottom"
            width="w-64 sm:w-72"
            content={
              <div className="space-y-2">
                <div className="font-semibold text-violet-300 light:text-violet-600">
                  How to read this chart
                </div>
                <div>
                  {isDonut
                    ? "The ring splits tracked events between puck freezes and rebounds; a longer arc means it happens more often. Each chip shows the league percentile."
                    : isBar
                      ? `The bar splits tracked events between the two actions; a longer segment means it happens more often. Each chip shows the league percentile.${shotMap ? " The rink map colors save percentage by shot location against the league." : ""}`
                      : "A wider slice means the action makes up more of the player's events. Its reach toward the outer ring is the league percentile of how many times the player did it. Each action keeps a consistent color."}
                  {shotMix &&
                    !isBar &&
                    " The shot mix bar splits unblocked attempts by shot type, with each type's percentile against the same position."}
                </div>
              </div>
            }
          >
            <button
              className="shrink-0 text-gray-400 transition-colors hover:text-gray-200 light:text-gray-500 light:hover:text-gray-700"
              aria-label="Info about player tendencies"
            >
              <Info className="h-4 w-4" />
            </button>
          </Tooltip>
        )}
      </div>

      {isDonut ? (
        <div
          className={`flex flex-1 flex-col justify-center ${shareable ? "gap-5" : "gap-4"}`}
        >
          <TendencyShareDonut
            tendencies={legendTendencies}
            totalActions={totalActions}
            shareable={shareable}
          />
          <TendencyPercentileChips
            tendencies={legendTendencies}
            shareable={shareable}
          />
        </div>
      ) : isBar ? (
        <div
          className={`flex flex-1 flex-col ${shareable ? "justify-center gap-3" : "gap-2.5"}`}
        >
          <TendencyShareBar
            tendencies={legendTendencies}
            totalActions={totalActions}
            shareable={shareable}
          />
          <TendencyPercentileChips
            tendencies={legendTendencies}
            shareable={shareable}
          />
          {shotMap && <GoalieSaveHeatmap shotMap={shotMap} />}
        </div>
      ) : (
        <>
          <div
            className={`grid flex-1 ${shareable && wide ? "grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-center gap-8" : shareable ? "grid-cols-[230px_minmax(0,1fr)] gap-5" : compact ? "items-center gap-5 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]" : "items-center gap-6 sm:grid-cols-[minmax(210px,0.8fr)_minmax(280px,1.2fr)] lg:gap-10"}`}
          >
            <div className="flex items-center justify-center">
              <svg
                className={`aspect-square w-full ${shareable && wide ? "max-w-[400px]" : shareable ? "max-w-[230px]" : "max-w-[280px]"} overflow-visible drop-shadow-[0_18px_28px_rgba(0,0,0,0.24)]`}
                viewBox="0 0 220 220"
                role="img"
                aria-label={chartTendencies
                  .map(
                    (tendency) =>
                      `${tendency.label}: ${tendency.percentage}% of events, ${getOrdinal(tendency.percentile)} league percentile`
                  )
                  .join(". ")}
              >
                <defs>
                  <radialGradient
                    id="tendency-backdrop"
                    cx="32%"
                    cy="24%"
                    r="88%"
                  >
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.13" />
                    <stop offset="58%" stopColor="#94a3b8" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#020617" stopOpacity="0.2" />
                  </radialGradient>
                  {chartTendencies.map((tendency) => (
                    <linearGradient
                      key={tendency.gradientId}
                      id={tendency.gradientId}
                      x1="12%"
                      y1="5%"
                      x2="88%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor={tendency.colors.start} />
                      <stop offset="52%" stopColor={tendency.colors.middle} />
                      <stop offset="100%" stopColor={tendency.colors.end} />
                    </linearGradient>
                  ))}
                </defs>
                <circle
                  cx="110"
                  cy="110"
                  r="92"
                  fill="url(#tendency-backdrop)"
                  className="stroke-white/10 light:stroke-slate-300"
                  strokeWidth="1"
                />

                {chartTendencies.map((tendency) => (
                  <path
                    key={tendency.label}
                    d={describeWedge(
                      92 * (clampPercent(tendency.percentile) / 100),
                      tendency.startAngle,
                      tendency.endAngle
                    )}
                    fill={`url(#${tendency.gradientId})`}
                    className="transition-all duration-700 ease-out"
                    style={{ opacity: dimmed(tendency) ? 0.25 : 1 }}
                    {...shootHover(tendency)}
                  />
                ))}
              </svg>
            </div>

            <div
              className={`grid ${shareable && wide ? "grid-cols-1 gap-2.5" : shareable ? "auto-rows-fr grid-cols-1 gap-3" : compact ? "gap-2.5" : "gap-2.5 lg:grid-cols-2"}`}
            >
              {legendTendencies.map((tendency) => (
                <div
                  key={tendency.label}
                  className={`relative overflow-hidden rounded-2xl border border-white/[0.05] bg-white/[0.025] transition-all duration-300 light:border-slate-200 light:bg-white/55 ${shareable ? "flex items-center px-4 py-3" : "px-4 py-2.5"} ${dimmed(tendency) ? "opacity-40" : ""} ${shootLinked && isShoot(tendency) ? "ring-1 ring-[#32ade6]/50" : ""}`}
                  {...shootHover(tendency)}
                >
                  <span
                    className="absolute inset-y-2 left-2.5 w-1 rounded-full shadow-[0_0_12px_currentColor]"
                    style={{
                      backgroundColor: tendency.colors.middle,
                      color: tendency.colors.middle,
                    }}
                  />
                  <div className="w-full min-w-0 text-center">
                    <p
                      className={`${shareable ? "text-lg" : "text-sm"} truncate text-center font-semibold text-gray-200 light:text-gray-800`}
                    >
                      {tendency.label}
                    </p>
                    <div
                      className={`${shareable ? "mt-1" : "mt-1.5"} grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] divide-x divide-white/[0.08] light:divide-slate-200`}
                    >
                      <div
                        className={`${shareable ? "flex-col gap-1.5" : "items-baseline gap-1"} flex min-w-0 justify-center px-2 text-center`}
                      >
                        <span
                          className={`${shareable ? "text-[1.5rem] leading-tight" : "text-base"} font-bold tabular-nums text-white light:text-gray-900`}
                          data-export-nudge={shareable ? 5 : undefined}
                        >
                          {tendency.percentage}%
                        </span>
                        <span
                          className={`${shareable ? "text-[0.72rem] leading-tight" : "text-[0.62rem]"} font-semibold uppercase tracking-[0.06em] text-gray-500 light:text-gray-500`}
                        >
                          events
                        </span>
                      </div>
                      <div
                        className={`${shareable ? "flex-col gap-1.5" : "items-baseline gap-1"} flex min-w-0 justify-center px-2 text-center`}
                      >
                        <span
                          className={`${shareable ? "text-[1.5rem] leading-tight" : "text-base"} font-bold tabular-nums text-white light:text-gray-900`}
                          data-export-nudge={shareable ? 5 : undefined}
                        >
                          {getOrdinal(tendency.percentile)}
                        </span>
                        <span
                          className={`${shareable ? "text-[0.72rem] leading-tight" : "text-[0.62rem]"} font-semibold uppercase tracking-[0.06em] text-gray-500 light:text-gray-500`}
                        >
                          Percentile
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {shotMix && (
            <ShotMixStrip
              shotMix={shotMix}
              shareable={shareable}
              linked={shootLinked}
              onLinkChange={linksShotMix ? setShootLinked : undefined}
            />
          )}
        </>
      )}
    </section>
  );
};
