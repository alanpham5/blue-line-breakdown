import { TrendingUp } from "lucide-react";
import { getOrdinal } from "utils/ordinal";
import { shortSeasonLabel } from "features/pwhl/format";
import { PwhlPanel } from "features/pwhl/components/PwhlLayout";

const WIDTH = 320;
const HEIGHT = 150;
const LEFT = 30;
const RIGHT = WIDTH - 18;
const TOP = 22;
const BOTTOM = HEIGHT - 26;
const GRID = [0, 50, 100];

const xFor = (index, count) =>
  count <= 1
    ? (LEFT + RIGHT) / 2
    : LEFT + ((RIGHT - LEFT) * index) / (count - 1);

const yFor = (percentile) => BOTTOM - ((BOTTOM - TOP) * percentile) / 100;

const rateLabel = (point, isGoalie) => {
  if (point.value === null || point.value === undefined) return "";
  return isGoalie
    ? `${point.value.toFixed(3).replace(/^0/, "")} SV%`
    : `${point.value.toFixed(2)} P/GP`;
};

const describe = (point, isGoalie) =>
  [
    shortSeasonLabel(point.season),
    point.team,
    `${point.gamesPlayed ?? 0} GP`,
    rateLabel(point, isGoalie),
    point.percentile === null
      ? "Too few games to rank"
      : `${getOrdinal(point.percentile)} percentile`,
  ]
    .filter(Boolean)
    .join(" · ");

export const DevelopmentChart = ({ points, isGoalie, forceDark = false }) => {
  const tone = (dark, light) => (forceDark ? dark : `${dark} ${light}`);
  const placed = points.map((point, index) => ({
    ...point,
    x: xFor(index, points.length),
    y: point.percentile === null ? null : yFor(point.percentile),
  }));
  const ranked = placed.filter((point) => point.y !== null);
  const path = ranked
    .map((point, index) => `${index ? "L" : "M"}${point.x},${point.y}`)
    .join(" ");
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="h-auto w-full"
      role="img"
      aria-label={`College ${isGoalie ? "save percentage" : "points per game"} percentile by season: ${placed
        .map((point) => describe(point, isGoalie))
        .join("; ")}`}
    >
      {GRID.map((value) => (
        <g key={value}>
          <line
            x1={LEFT}
            x2={RIGHT}
            y1={yFor(value)}
            y2={yFor(value)}
            className={tone("stroke-white/10", "light:stroke-slate-200")}
            strokeDasharray={value === 50 ? "3 4" : undefined}
          />
          <text
            x={LEFT - 8}
            y={yFor(value) + 3}
            textAnchor="end"
            className={tone("fill-gray-500", "light:fill-gray-400")}
            fontSize="9"
          >
            {value}
          </text>
        </g>
      ))}
      <path
        d={path}
        fill="none"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        stroke="#7dcb48"
      />
      {placed.map((point) => (
        <g key={point.season}>
          <title>{describe(point, isGoalie)}</title>
          {point.y !== null && (
            <>
              <circle
                cx={point.x}
                cy={point.y}
                r="4.5"
                strokeWidth="2.5"
                stroke="#7dcb48"
                className={tone("fill-[#10160c]", "light:fill-white")}
              />
              <text
                x={point.x}
                y={point.y - 10}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                className={tone("fill-white", "light:fill-gray-900")}
              >
                {Math.round(point.percentile)}
              </text>
            </>
          )}
          <text
            x={point.x}
            y={HEIGHT - 8}
            textAnchor="middle"
            fontSize="10"
            className={tone("fill-gray-400", "light:fill-gray-500")}
          >
            {shortSeasonLabel(point.season)}
          </text>
        </g>
      ))}
    </svg>
  );
};

export const developmentSubtitle = (isGoalie) =>
  `${isGoalie ? "Save %" : "Points per game"} percentile by season`;

export const PwhlCollegeDevelopment = ({ points, isGoalie }) => (
  <PwhlPanel
    title="College Development"
    subtitle={developmentSubtitle(isGoalie)}
    icon={TrendingUp}
  >
    <DevelopmentChart points={points} isGoalie={isGoalie} />
  </PwhlPanel>
);
