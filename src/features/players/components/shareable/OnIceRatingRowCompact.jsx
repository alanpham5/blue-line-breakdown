import { ArrowRightLeft } from "lucide-react";
import {
  formatSignedValue,
  percentileColor,
} from "features/players/leaderboard/leaderboardConfig";
import {
  onIceRatingsFor,
  selectedOnIceRating,
} from "features/players/components/onIceRatings";
import { getOrdinal } from "utils/ordinal";

export const OnIceRatingRowCompact = ({
  player,
  careerSeasons = null,
  currentSeason = null,
  selectedKey,
}) => {
  const rating = selectedOnIceRating(
    onIceRatingsFor(player, careerSeasons, currentSeason),
    selectedKey
  );
  if (!rating) return null;
  return (
    <div className="mt-2 flex w-full items-center justify-between gap-3 border-t border-white/10 pt-2">
      <div className="flex items-center gap-2 text-gray-400">
        <ArrowRightLeft className="h-5 w-5 text-[#7dcb48]" />
        <span className="shareable-role-label text-base font-semibold">
          {rating.label}
        </span>
        {rating.bestLabel && (
          <span className="shareable-role-label whitespace-nowrap text-base font-medium text-gray-500">
            {rating.bestLabel}
          </span>
        )}
      </div>
      <div className="flex shrink-0 items-baseline gap-2">
        <span className="shareable-role-value text-2xl font-bold leading-tight tabular-nums text-white">
          {formatSignedValue(rating.value)}
          {rating.unit && ` ${rating.unit}`}
        </span>
        {rating.percentile != null && (
          <span
            className="text-lg font-bold tabular-nums"
            data-export-nudge="7"
            style={{ color: percentileColor(rating.percentile) }}
          >
            {getOrdinal(rating.percentile)}
          </span>
        )}
      </div>
    </div>
  );
};
