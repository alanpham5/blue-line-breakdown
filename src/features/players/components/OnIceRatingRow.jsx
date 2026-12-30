import { Link } from "react-router-dom";
import { ArrowRightLeft, Info } from "lucide-react";
import { GlidingPill } from "components/ui/GlidingPill";
import { Tooltip } from "components/ui/Tooltip";
import {
  formatPercentile,
  formatSignedValue,
  percentileColor,
} from "features/players/leaderboard/leaderboardConfig";
import {
  onIceRatingsFor,
  selectedOnIceRating,
} from "features/players/components/onIceRatings";
import { BEST_SEASON_NOTE } from "features/players/components/careerBest";
import { getOrdinal } from "utils/ordinal";

const RatingSwitch = ({ ratings, selectedKey, onSelect }) => (
  <div
    role="radiogroup"
    aria-label="On-ice rating"
    className="relative isolate inline-flex shrink-0 rounded-full border border-white/10 bg-white/5 p-0.5 text-xs light:border-slate-200 light:bg-white/80"
  >
    <GlidingPill
      activeKey={selectedKey}
      className="rounded-full bg-white/15 light:bg-slate-900/10"
    />
    {ratings.map(({ key, label, title }) => {
      const active = key === selectedKey;
      return (
        <button
          key={key}
          type="button"
          role="radio"
          aria-checked={active}
          title={title}
          onClick={() => onSelect(key)}
          className={`whitespace-nowrap rounded-full px-2 py-1 font-semibold transition-colors ${
            active
              ? "text-white light:text-gray-900"
              : "text-gray-400 hover:text-white light:text-slate-500 light:hover:text-slate-900"
          }`}
        >
          {label}
        </button>
      );
    })}
  </div>
);

const RatingInfo = ({ rating, note, aboutPath }) => (
  <Tooltip
    id="on-ice-rating"
    position="bottom"
    width="w-56 max-w-xs"
    interactive
    content={
      <div className="space-y-1.5">
        <div className="font-semibold text-[#7dcb48]">{rating.name}</div>
        <div className="text-sm font-semibold text-white light:text-gray-900">
          {formatPercentile(rating.percentile)} percentile
        </div>
        {note && <div>{note}</div>}
        <Link
          to={aboutPath || rating.aboutPath}
          className="inline-flex font-medium text-sky-300 underline-offset-2 hover:underline light:text-sky-700"
        >
          {rating.aboutLabel}
        </Link>
      </div>
    }
  >
    <button
      type="button"
      className="inline-flex h-5 w-5 shrink-0 items-center justify-center text-gray-400 transition-colors hover:text-gray-200 light:text-gray-500 light:hover:text-gray-700"
      aria-label={`Info about ${rating.name.toLowerCase()}`}
    >
      <Info className="h-[13px] w-[13px] sm:h-4 sm:w-4" />
    </button>
  </Tooltip>
);

export const OnIceRatingRow = ({
  player,
  careerSeasons = null,
  currentSeason = null,
  selectedKey,
  onSelect,
  note,
  aboutPath = null,
}) => {
  const ratings = onIceRatingsFor(player, careerSeasons, currentSeason);
  const rating = selectedOnIceRating(ratings, selectedKey);
  if (!rating) return null;
  return (
    <div className="mt-2 flex w-full min-w-0 items-center justify-between gap-2 border-t border-white/10 pt-2 light:border-slate-200">
      <div className="flex shrink-0 items-center gap-1.5 text-gray-400 light:text-gray-500 sm:gap-2">
        <ArrowRightLeft className="h-4 w-4 text-[#7dcb48]" />
        {ratings.length > 1 ? (
          <RatingSwitch
            ratings={ratings}
            selectedKey={rating.key}
            onSelect={onSelect}
          />
        ) : (
          <span className="text-xs font-semibold">{rating.label}</span>
        )}
        <RatingInfo
          rating={rating}
          note={rating.bestLabel ? BEST_SEASON_NOTE : note}
          aboutPath={aboutPath}
        />
      </div>
      <div className="shrink-0 text-right">
        <div className="flex items-baseline justify-end gap-2 whitespace-nowrap tabular-nums">
          <span className="text-xl font-bold leading-none tracking-display text-white light:text-gray-900 sm:text-[1.4rem] sm:leading-none">
            {formatSignedValue(rating.value)}
            {rating.unit && (
              <span className="ml-1 text-xs font-semibold text-gray-400 light:text-gray-500">
                {rating.unit}
              </span>
            )}
          </span>
          {rating.percentile != null && (
            <span
              className="text-sm font-bold"
              style={{ color: percentileColor(rating.percentile) }}
            >
              {getOrdinal(rating.percentile)}
            </span>
          )}
        </div>
        {rating.bestLabel && (
          <div className="mt-0.5 text-xs font-semibold leading-tight text-gray-400 light:text-gray-500">
            {rating.bestLabel}
          </div>
        )}
      </div>
    </div>
  );
};
