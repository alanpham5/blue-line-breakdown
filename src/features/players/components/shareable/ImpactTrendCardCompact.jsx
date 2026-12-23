import { Trophy, User } from "lucide-react";
import {
  ImpactTrendChart,
  TREND_PALETTES,
  careerHeadlineRating,
} from "features/players/components/ImpactTrendChart";

export const ImpactTrendCardCompact = ({
  trend = [],
  seasons = [],
  role,
  onIceRating = null,
  currentSeason = null,
}) => {
  const headline = careerHeadlineRating(seasons, trend, currentSeason);
  return (
    <div
      className="liquid-glass-strong flex h-full min-w-0 flex-col rounded-[28px] px-5 py-4"
      style={{ position: "static", overflow: "visible" }}
    >
      <div className="flex w-full min-w-0 items-center gap-4">
        <Trophy className="h-7 w-7 shrink-0 text-[#7dcb48]" />
        <div className="min-w-0 flex-1">
          <h3 className="shareable-icon-label whitespace-nowrap text-[1.75rem] font-bold leading-snug tracking-display text-[#7dcb48]">
            Impact Rating
          </h3>
          <div className="text-lg font-medium text-gray-400">
            Last {trend.length} season{trend.length === 1 ? "" : "s"}
          </div>
        </div>
        {headline && (
          <div className="shrink-0 text-right">
            <div className="shareable-war-score text-[2.25rem] font-bold leading-none tracking-display text-white">
              {headline.impactPercentile.toFixed(1)}
            </div>
            <div className="mt-1 text-base font-semibold text-gray-400">
              {headline.label}
            </div>
          </div>
        )}
      </div>
      <div className="mt-1 flex flex-1 items-center">
        <ImpactTrendChart
          trend={trend}
          currentSeason={currentSeason}
          highlightedSeason={headline?.season}
          palette={TREND_PALETTES.dark}
          animate={false}
        />
      </div>
      {onIceRating}
      {role && (
        <div className="mt-2 flex w-full items-center justify-between gap-3 border-t border-white/10 pt-2">
          <div className="flex items-center gap-2 text-gray-400">
            <User className="h-5 w-5 text-sky-300" />
            <span className="shareable-role-label text-base font-semibold">
              Career Role
            </span>
          </div>
          <div className="shareable-role-value text-right text-2xl font-semibold leading-tight text-white">
            {role}
          </div>
        </div>
      )}
    </div>
  );
};
