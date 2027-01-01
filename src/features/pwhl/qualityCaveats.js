const QUALITY_CAVEATS = {
  entrySuppressionProxy:
    "Not enough data for an accurate read. PWHL seasons have run 24 to 30 games, which is a small sample for this stat.",
};

export const withQualityCaveats = (stats) =>
  (stats || []).map((stat) =>
    QUALITY_CAVEATS[stat.key]
      ? { ...stat, caveat: QUALITY_CAVEATS[stat.key] }
      : stat
  );
