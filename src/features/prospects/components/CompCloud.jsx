import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { playerUtils } from "utils/playerUtils";
import { RING_GREEN, RING_RED } from "features/prospects/ringColors";

const MID_YELLOW = "#fde68a";
const MAX_RADIUS = 60;
const MIN_RADIUS_SHARE = 0.45;
const GAP = 5;
const SPIRAL_STEPS = 4000;
const SPIRAL_TURN = 0.3;
const SPIRAL_GROWTH = 0.35;
const WIDTH_STRETCH = 1.6;
const PADDING = 6;
const PHOTO_RETRIES = 1;
const CLOUD_MAX_HEIGHT = 340;
const GLYPH_WIDTH = 0.6;

const fittedLength = (text, fontSize, maxWidth) =>
  text.length * GLYPH_WIDTH * fontSize > maxWidth ? maxWidth : undefined;

const hexToRgb = (hex) =>
  [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

const mixRgb = (from, to, amount) =>
  from.map((channel, index) =>
    Math.round(channel + (to[index] - channel) * amount)
  );

const LOW_RGB = hexToRgb(RING_RED);
const MID_RGB = hexToRgb(MID_YELLOW);
const HIGH_RGB = hexToRgb(RING_GREEN);

const impactColor = (peakImpact) => {
  const percentile = Math.max(0, Math.min(100, peakImpact ?? 0));
  const extremity = Math.abs(percentile - 50) / 50;
  const end = percentile < 50 ? LOW_RGB : HIGH_RGB;
  const [red, green, blue] = mixRgb(MID_RGB, end, extremity);
  return `rgb(${red}, ${green}, ${blue})`;
};

const radiusFor = (similarity, topSimilarity) =>
  MAX_RADIUS * Math.max(MIN_RADIUS_SHARE, (similarity / topSimilarity) ** 2);

const overlaps = (circle, placed) =>
  placed.some(
    (other) =>
      Math.hypot(circle.x - other.x, circle.y - other.y) <
      circle.r + other.r + GAP
  );

const spiralPoint = (step) => {
  const angle = step * SPIRAL_TURN;
  const distance = step * SPIRAL_GROWTH;
  return {
    x: Math.cos(angle) * distance * WIDTH_STRETCH,
    y: Math.sin(angle) * distance,
  };
};

const packCircles = (comps) => {
  const topSimilarity = Math.max(...comps.map((comp) => comp.similarity || 0));
  const placed = [];
  comps.forEach((comp) => {
    const r = radiusFor(comp.similarity || 0, topSimilarity || 1);
    for (let step = 0; step < SPIRAL_STEPS; step += 1) {
      const circle = { ...spiralPoint(step), r, comp };
      if (!overlaps(circle, placed)) {
        placed.push(circle);
        return;
      }
    }
  });
  const minX = Math.min(...placed.map((c) => c.x - c.r)) - PADDING;
  const maxX = Math.max(...placed.map((c) => c.x + c.r)) + PADDING;
  const minY = Math.min(...placed.map((c) => c.y - c.r)) - PADDING;
  const maxY = Math.max(...placed.map((c) => c.y + c.r)) + PADDING;
  return {
    circles: placed,
    bounds: { x: minX, y: minY, width: maxX - minX, height: maxY - minY },
  };
};

const photoGeometry = ({ x, y, r }) => ({
  cx: x,
  cy: y - r * 0.24,
  radius: r * 0.46,
});

const nameLines = (name = "") => {
  const [first, ...rest] = name.split(" ");
  return rest.length ? [first, rest.join(" ")] : ["", first];
};

const peakLabel = (comp) =>
  comp.peakImpact === null || comp.peakImpact === undefined
    ? "never an NHL regular"
    : `peak impact ${Math.round(comp.peakImpact)}`;

const bubbleInteraction = (open) => ({
  role: "link",
  tabIndex: 0,
  onClick: open,
  onKeyDown: (event) => {
    if (event.key === "Enter") open();
  },
  className:
    "cursor-pointer outline-none transition-opacity hover:opacity-85 focus-visible:opacity-85",
});

const CompBubble = ({ circle, interactive }) => {
  const navigate = useNavigate();
  const { x, y, r, comp } = circle;
  const [firstName, lastName] = nameLines(comp.name);
  const photo = photoGeometry(circle);
  const firstSize = r * 0.17;
  const lastSize = r * 0.25;
  const open = () => navigate(playerUtils.playerProfilePath(comp.playerId));
  return (
    <g {...(interactive ? bubbleInteraction(open) : {})}>
      <title>{`${comp.name} · ${Math.round(comp.similarity)}% match · ${peakLabel(comp)}`}</title>
      <circle cx={x} cy={y} r={r} fill={impactColor(comp.peakImpact)} />
      <circle
        cx={photo.cx}
        cy={photo.cy}
        r={photo.radius}
        fill="rgba(17,24,39,0.12)"
      />
      <text
        x={x}
        y={y + r * 0.42}
        textAnchor="middle"
        fontSize={firstSize}
        textLength={fittedLength(firstName, firstSize, r * 1.6)}
        lengthAdjust="spacingAndGlyphs"
        fontWeight={600}
        fill="#030712"
        fillOpacity={0.7}
      >
        {firstName}
      </text>
      <text
        x={x}
        y={y + r * 0.68}
        textAnchor="middle"
        fontSize={lastSize}
        textLength={fittedLength(lastName, lastSize, r * 1.45)}
        lengthAdjust="spacingAndGlyphs"
        fontWeight={800}
        fill="#030712"
      >
        {lastName}
      </text>
    </g>
  );
};

const photoSource = (headshot, attempt) => {
  if (!headshot || attempt > PHOTO_RETRIES) {
    return playerUtils.getDefaultHeadshot();
  }
  return attempt ? `${headshot}?retry=${attempt}` : headshot;
};

const CompPhoto = ({ circle, bounds, shareable }) => {
  const [attempt, setAttempt] = useState(0);
  const { comp } = circle;
  const photo = photoGeometry(circle);
  const percent = (value, size) => `${(value / size) * 100}%`;
  const usingDefault = !comp.headshot || attempt > PHOTO_RETRIES;
  const source = photoSource(comp.headshot, attempt);
  return (
    <img
      src={shareable ? playerUtils.getCorsWrappedUrl(source) : source}
      crossOrigin={shareable ? "anonymous" : undefined}
      alt=""
      loading={shareable ? "eager" : "lazy"}
      decoding="async"
      onError={() => {
        if (!usingDefault) setAttempt((value) => value + 1);
      }}
      className="pointer-events-none absolute rounded-full object-cover"
      style={{
        left: percent(photo.cx - photo.radius - bounds.x, bounds.width),
        top: percent(photo.cy - photo.radius - bounds.y, bounds.height),
        width: percent(photo.radius * 2, bounds.width),
        height: percent(photo.radius * 2, bounds.height),
      }}
    />
  );
};

export const CompCloud = ({ comps, shareable = false }) => {
  const layout = useMemo(() => packCircles(comps), [comps]);
  if (comps.length === 0) {
    return (
      <p className="text-sm text-gray-400 light:text-gray-500">
        No historical comparables for this prospect.
      </p>
    );
  }
  const { bounds } = layout;
  return (
    <div
      className="relative mx-auto w-full"
      style={{
        aspectRatio: `${bounds.width} / ${bounds.height}`,
        maxWidth: `${(CLOUD_MAX_HEIGHT * bounds.width) / bounds.height}px`,
      }}
    >
      <svg
        viewBox={`${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`}
        className="absolute inset-0 h-full w-full"
        role="group"
        aria-label="Historical comparables"
      >
        {layout.circles.map((circle) => (
          <CompBubble
            key={circle.comp.playerId}
            circle={circle}
            interactive={!shareable}
          />
        ))}
      </svg>
      {layout.circles.map((circle) => (
        <CompPhoto
          key={circle.comp.playerId}
          circle={circle}
          bounds={bounds}
          shareable={shareable}
        />
      ))}
    </div>
  );
};
