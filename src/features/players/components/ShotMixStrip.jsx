import { tendencyTitleColor } from "features/players/components/tendencyTitleColors";
import { getOrdinal } from "utils/ordinal";

export const SHOT_TYPE_SHADES = {
  Wrist: { fill: "#a8e6ff" },
  Snap: { fill: "#4cc3f7" },
  Slap: { fill: "#0a84ff" },
  Backhand: { fill: "#0052b8" },
  "Tip & Deflection": { fill: "#5658e0" },
};

const SHORT_LABELS = { "Tip & Deflection": "Tip", Backhand: "Back" };

const chartedShots = (shotMix) =>
  shotMix.shots
    .filter((shot) => SHOT_TYPE_SHADES[shot.label])
    .map((shot) => ({ ...shot, shade: SHOT_TYPE_SHADES[shot.label] }));

const percentileLabel = (percentile) =>
  percentile == null ? "–" : getOrdinal(percentile);

const shareLabel = (share) =>
  share == null ? "–" : `${Math.round(Number(share))}%`;

const exportNudge = (shareable, amount) => (shareable ? amount : undefined);

const ShotMixBar = ({ shots, shareable }) => {
  const total = shots.reduce((sum, shot) => sum + shot.attempts, 0) || 1;
  return (
    <div
      className={`flex w-full gap-[2px] overflow-hidden rounded-full ${shareable ? "h-3.5" : "h-2.5"}`}
      role="img"
      aria-label={shots
        .map(
          (shot) =>
            `${shot.label}: ${shot.attempts} shots, ${shareLabel(shot.share)} of shot mix, ${percentileLabel(shot.percentile)} percentile`
        )
        .join(". ")}
    >
      {shots.map((shot) => (
        <div
          key={shot.label}
          className="min-w-0 transition-all duration-1000 ease-out"
          style={{
            width: `${(shot.attempts / total) * 100}%`,
            backgroundColor: shot.shade.fill,
          }}
        />
      ))}
    </div>
  );
};

const tileClass = (shareable) =>
  `min-w-0 rounded-xl border border-white/[0.05] bg-white/[0.025] text-center ${shareable ? "px-1 py-2.5" : "px-1 py-1.5 light:border-slate-200 light:bg-white/55"}`;

const tileLabelClass = (shareable) =>
  `font-semibold text-gray-200 ${shareable ? "text-base" : "text-[0.7rem] light:text-gray-800"}`;

const tileMutedClass = (shareable) =>
  `whitespace-nowrap font-medium tabular-nums text-gray-400 ${shareable ? "text-base leading-tight" : "text-xs light:text-gray-500"}`;

const ShotTile = ({ shot, shareable }) => {
  const label = SHORT_LABELS[shot.label] || shot.label;
  return (
    <div className={tileClass(shareable)}>
      <div
        className={`flex items-center justify-center ${shareable ? "gap-1.5" : "gap-1 xl:gap-1.5"} ${tileLabelClass(shareable)}`}
      >
        <span
          className={`shrink-0 rounded-full ${shareable ? "h-2.5 w-2.5" : "h-1.5 w-1.5"}`}
          style={{ backgroundColor: shot.shade.fill }}
        />
        <span
          className="truncate"
          data-export-nudge={exportNudge(shareable, 6)}
        >
          {label}
        </span>
      </div>
      <div
        className={`flex items-baseline justify-center whitespace-nowrap font-bold tabular-nums text-white ${shareable ? "gap-1 text-lg leading-tight" : "mt-0.5 gap-0.5 text-xs light:text-gray-900 sm:gap-1 sm:text-sm lg:gap-0.5 lg:text-xs xl:gap-1 xl:text-sm"}`}
        data-export-nudge={exportNudge(shareable, 8)}
      >
        {shot.attempts}
        <span
          className={`font-medium text-gray-400 ${shareable ? "text-sm" : "text-[0.65rem] light:text-gray-500 sm:text-xs lg:text-[0.65rem] xl:text-xs"}`}
        >
          {shareLabel(shot.share)}
        </span>
      </div>
      <div
        className={tileMutedClass(shareable)}
        data-export-nudge={exportNudge(shareable, 8)}
      >
        {percentileLabel(shot.percentile)}
      </div>
    </div>
  );
};

const AverageDistanceCard = ({ distance, shareable }) => (
  <div
    className={`flex min-w-0 items-center rounded-xl border border-white/[0.05] bg-white/[0.025] ${shareable ? "flex-col justify-center gap-2 px-2 py-3 text-center" : "justify-between gap-3 px-3 py-2 light:border-slate-200 light:bg-white/55 sm:flex-col sm:justify-center sm:gap-1.5 sm:px-2 sm:text-center"}`}
    title={`Average shot-on-goal distance over ${distance.shots} shots, from inside 89 ft. Percentile ranks closer shooters higher.`}
  >
    <div
      className={`whitespace-nowrap font-semibold ${shareable ? "text-base" : "text-xs"} ${tendencyTitleColor("Shoot", shareable)}`}
      data-export-nudge={exportNudge(shareable, 6)}
    >
      {shareable ? "Avg Dist" : "Avg Distance"}
    </div>
    <div
      className={
        shareable
          ? ""
          : "flex items-baseline gap-2.5 sm:flex-col sm:items-center sm:gap-0.5"
      }
    >
      <div
        className={`whitespace-nowrap font-bold tabular-nums text-white ${shareable ? "text-3xl leading-none" : "text-xl leading-tight light:text-gray-900 sm:text-2xl sm:leading-tight"}`}
        data-export-nudge={exportNudge(shareable, 8)}
      >
        {distance.average}
        <span className={`ml-1 ${tileMutedClass(shareable)}`}>ft</span>
      </div>
      {distance.percentile != null && (
        <div
          className={`${tileMutedClass(shareable)} ${shareable ? "mt-1.5" : ""}`}
          data-export-nudge={exportNudge(shareable, 8)}
        >
          {getOrdinal(distance.percentile)}
        </div>
      )}
    </div>
  </div>
);

export const ShotMixStrip = ({
  shotMix,
  shareable = false,
  linked = false,
  onLinkChange,
}) => {
  const shots = chartedShots(shotMix);

  return (
    <div
      className={`border-t border-white/[0.06] ${shareable ? "mt-4 pt-4" : "mt-5 pt-4 light:border-slate-200"}`}
      onMouseEnter={onLinkChange ? () => onLinkChange(true) : undefined}
      onMouseLeave={onLinkChange ? () => onLinkChange(false) : undefined}
    >
      <div
        className={`rounded-2xl transition-colors duration-300 ${shareable ? "" : "p-2.5"} ${linked ? "bg-[#32ade6]/[0.08] ring-1 ring-[#32ade6]/40" : "ring-1 ring-transparent"}`}
      >
        <div
          className={`grid ${shareable ? "gap-3" : "gap-2 sm:gap-2.5"} ${shotMix.distance ? (shareable ? "grid-cols-[minmax(0,1fr)_21%]" : "sm:grid-cols-[minmax(0,1fr)_23%]") : ""}`}
        >
          <div className="min-w-0">
            <div
              className={`flex items-baseline ${shareable ? "mb-3 gap-2.5" : "mb-2.5 gap-2"}`}
              data-export-nudge={exportNudge(shareable, 6)}
            >
              <h4
                className={`font-semibold ${shareable ? "text-xl" : "text-sm"} ${tendencyTitleColor("Shoot", shareable)}`}
              >
                Shot Mix
              </h4>
              <span
                className={`font-medium tabular-nums text-gray-400 ${shareable ? "text-lg" : "text-xs light:text-gray-500"}`}
              >
                {shotMix.attempts} unblocked
              </span>
            </div>
            <ShotMixBar shots={shots} shareable={shareable} />
            <div
              className={`grid grid-cols-5 ${shareable ? "mt-3 gap-2" : "mt-2.5 gap-1.5"}`}
            >
              {shots.map((shot) => (
                <ShotTile key={shot.label} shot={shot} shareable={shareable} />
              ))}
            </div>
          </div>
          {shotMix.distance && (
            <AverageDistanceCard
              distance={shotMix.distance}
              shareable={shareable}
            />
          )}
        </div>
      </div>
    </div>
  );
};
