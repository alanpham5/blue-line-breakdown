import { useEffect, useState } from "react";

const SIZE = 100;
const STROKE = 10;
const GAP = 1.5;

const clampShare = (value) => Math.min(1, Math.max(0, Number(value) || 0));

export const ActivityRings = ({ rings, className = "h-24 w-24" }) => {
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setFilled(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <svg
      className={`${className} shrink-0`}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      aria-hidden="true"
    >
      {rings.map((ring, index) => {
        const radius = SIZE / 2 - STROKE / 2 - index * (STROKE + GAP);
        const circumference = 2 * Math.PI * radius;
        const share = filled ? clampShare(ring.share) : 0;
        return (
          <g key={ring.key} transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={radius}
              fill="none"
              strokeWidth={STROKE}
              className={ring.trackClassName}
            />
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={radius}
              fill="none"
              stroke={ring.color}
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - share)}
              style={{
                transition:
                  "stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)",
                filter: `drop-shadow(0 0 4px ${ring.glow})`,
              }}
            />
          </g>
        );
      })}
    </svg>
  );
};
