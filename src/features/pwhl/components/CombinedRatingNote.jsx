import { careerSpanLabel } from "features/pwhl/format";

export const CombinedRatingNote = ({ combinedSeason, children }) =>
  combinedSeason ? (
    <p className="mt-3 text-sm text-gray-400 light:text-gray-600">
      Returning players&apos; impact covers{" "}
      {careerSpanLabel(combinedSeason.firstSeason, combinedSeason.season)} until
      every team has played {combinedSeason.untilGames} games.
      {children}
    </p>
  ) : null;
