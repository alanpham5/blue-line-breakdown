const CONFIDENCE_DOTS = {
  high: "bg-lime-400 shadow-[0_0_8px_rgba(163,230,53,0.6)] light:bg-lime-500",
  medium:
    "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.55)] light:bg-amber-500",
  low: "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.55)]",
};

const CONFIDENCE_TEXT = {
  high: "text-lime-400 light:text-lime-600",
  medium: "text-amber-400 light:text-amber-600",
  low: "text-rose-500 light:text-rose-600",
};

const CONFIDENCE_LABELS = {
  high: "High confidence",
  medium: "Medium confidence",
  low: "Low confidence",
};

const reachText = (projection) => {
  const sample = projection.seasonComplete ? "" : " (season so far)";
  return typeof projection.reachOdds === "number"
    ? `${Math.round(projection.reachOdds * 100)}% to reach ${projection.role} or better${sample}`
    : `${CONFIDENCE_LABELS[projection.confidence]}${sample}`;
};

export const rolesBySeason = (projections) =>
  new Map(
    (projections || []).map((projection) => [projection.season, projection])
  );

const shortRole = (role) => role.replace(/ [FD]$/, "");

export const RoleCell = ({ projection, compact = false }) =>
  projection ? (
    <span
      title={reachText(projection)}
      className={`inline-grid items-center whitespace-nowrap ${compact ? "grid-cols-[auto_0.375rem_2.5em] gap-x-1" : "grid-cols-[auto_0.5rem_2.75em] gap-x-1.5"}`}
    >
      <span className="text-right">{shortRole(projection.role)}</span>
      <span
        aria-hidden="true"
        className={`rounded-full ${compact ? "h-1.5 w-1.5" : "h-2 w-2"} ${CONFIDENCE_DOTS[projection.confidence] || "bg-gray-500"}`}
      />
      <span
        className={`text-right font-bold tabular-nums ${CONFIDENCE_TEXT[projection.confidence] || "text-gray-400"}`}
      >
        {typeof projection.reachOdds === "number"
          ? `${Math.round(projection.reachOdds * 100)}%`
          : ""}
      </span>
    </span>
  ) : null;
