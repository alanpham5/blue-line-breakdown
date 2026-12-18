import { useId } from "react";

export const RINK = {
  left: -42.5,
  right: 42.5,
  endBoards: -11,
  blueLine: 65,
  cornerRadius: 28,
};
export const ICE_PALETTE = {
  ice: "#f1f5f9",
  boards: "#cbd5e1",
  markings: "#94a3b8",
  goalLine: "#f87171",
  blueLine: "#3b82f6",
  shot: "#0f172a",
};
const VIEW_PADDING = 1;
const BLUE_LINE_CENTRE = 64.5;

export const insideZone = ([lateral, depth]) =>
  depth >= RINK.endBoards &&
  depth <= RINK.blueLine &&
  lateral >= RINK.left &&
  lateral <= RINK.right;

const cornerX = RINK.right - RINK.cornerRadius;
const cornerY = RINK.endBoards + RINK.cornerRadius;
const boardsPath = [
  `M ${RINK.left} ${RINK.blueLine}`,
  `L ${RINK.left} ${cornerY}`,
  `A ${RINK.cornerRadius} ${RINK.cornerRadius} 0 0 1 ${-cornerX} ${RINK.endBoards}`,
  `L ${cornerX} ${RINK.endBoards}`,
  `A ${RINK.cornerRadius} ${RINK.cornerRadius} 0 0 1 ${RINK.right} ${cornerY}`,
  `L ${RINK.right} ${RINK.blueLine}`,
].join(" ");
const goalLineHalfWidth =
  cornerX + Math.sqrt(RINK.cornerRadius ** 2 - (cornerY - 0) ** 2);

const RinkMarkings = () => (
  <g fill="none" stroke={ICE_PALETTE.markings} strokeWidth="0.35">
    <line
      x1={-goalLineHalfWidth}
      x2={goalLineHalfWidth}
      y1="0"
      y2="0"
      stroke={ICE_PALETTE.goalLine}
      strokeWidth="0.4"
    />
    <path d="M -6 0 A 6 6 0 0 0 6 0" />
    <rect x="-3" y="-3.3" width="6" height="3.3" strokeWidth="0.5" />
    {[-22, 22].map((x) => (
      <g key={x}>
        <circle cx={x} cy="20" r="15" />
        <circle
          cx={x}
          cy="20"
          r="1"
          fill={ICE_PALETTE.goalLine}
          stroke="none"
        />
      </g>
    ))}
    <line
      x1={RINK.left}
      x2={RINK.right}
      y1={BLUE_LINE_CENTRE}
      y2={BLUE_LINE_CENTRE}
      stroke={ICE_PALETTE.blueLine}
      strokeWidth="1"
    />
  </g>
);

const VIEW_BOX = [
  RINK.left - VIEW_PADDING,
  RINK.endBoards - VIEW_PADDING,
  RINK.right - RINK.left + VIEW_PADDING * 2,
  RINK.blueLine - RINK.endBoards + VIEW_PADDING * 2,
].join(" ");

export const HalfRink = ({ label, defs, underlay, children }) => {
  const clipId = `pwhl-rink-${useId().replace(/:/g, "")}`;
  return (
    <svg
      viewBox={VIEW_BOX}
      className="block h-auto w-full"
      role="img"
      aria-label={label}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={`${boardsPath} Z`} />
        </clipPath>
        {defs}
      </defs>
      <path d={`${boardsPath} Z`} fill={ICE_PALETTE.ice} />
      <g clipPath={`url(#${clipId})`}>
        {underlay}
        <RinkMarkings />
        {children}
      </g>
      <path
        d={boardsPath}
        fill="none"
        stroke={ICE_PALETTE.boards}
        strokeWidth="0.6"
      />
    </svg>
  );
};
