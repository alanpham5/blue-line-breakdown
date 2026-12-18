import { useState, useEffect, useRef } from "react";
import { Users, Filter, Info } from "lucide-react";
import { SimilarPlayerCard } from "features/players/components/SimilarPlayerCard";
import { PwhlSpotlightCard } from "features/players/components/PwhlSpotlight";
import { AppSelect } from "components/ui/AppSelect";
import { playerUtils } from "utils/playerUtils";
import { Tooltip } from "components/ui/Tooltip";
import { seasonRange } from "utils/season";
const seasons = seasonRange();
const SEASON_SIMILARITY_TEXT =
  "Players are compared by playing style and calibre. The model weighs tendency and quality shape most heavily, then constrains matches by overall impact and cumulative contribution. Changing the season filter changes the comparison pool.";

export const SimilarPlayersSection = ({
  players,
  onPlayerClick,
  playerHref,
  filterYear = null,
  onFilterYearChange,
  title = "Most Similar Players",
  tooltipTitle = "Player Similarity",
  tooltipText = SEASON_SIMILARITY_TEXT,
  spotlight = null,
}) => {
  const shownPlayers = spotlight ? players.slice(0, -1) : players;
  const sharedFieldClassName =
    "app-field px-4 py-3.5 pr-10 text-base text-white light:text-gray-900";
  const [animationKey, setAnimationKey] = useState(0);
  const prevPlayersRef = useRef(null);
  useEffect(() => {
    const currentPlayersSignature = players
      .map((p) => `${p.playerId}-${p.season}`)
      .sort()
      .join(",");
    const prevPlayersSignature = prevPlayersRef.current
      ? prevPlayersRef.current
          .map((p) => `${p.playerId}-${p.season}`)
          .sort()
          .join(",")
      : null;
    if (
      prevPlayersSignature !== null &&
      currentPlayersSignature !== prevPlayersSignature
    ) {
      setAnimationKey((prev) => prev + 1);
    }
    prevPlayersRef.current = players;
  }, [players]);
  return (
    <div className="relative liquid-glass-strong liquid-glass-animate rounded-[32px] p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-4 sm:mb-6">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Users className="h-6 w-6 shrink-0 text-amber-300 light:text-amber-600" />
          <div className="flex items-center gap-1.5 sm:gap-2">
            <h3 className="text-xl sm:text-2xl font-bold tracking-display whitespace-nowrap text-amber-300 light:text-amber-600">
              {title}
            </h3>
            <div className="absolute top-[22px] right-5 sm:static sm:top-auto sm:right-auto">
              <Tooltip
                id="similar-players"
                position="bottom"
                width="w-64 sm:w-72"
                content={
                  <div className="space-y-2">
                    <div className="mb-1 font-semibold text-amber-300 light:text-amber-600">
                      {tooltipTitle}
                    </div>
                    <div className="text-xs leading-relaxed text-gray-300 light:text-gray-600">
                      {tooltipText}
                    </div>
                  </div>
                }
              >
                <button
                  className="shrink-0 text-gray-400 hover:text-gray-200 light:text-gray-500 light:hover:text-gray-700 transition-colors"
                  aria-label="Info about player similarity"
                >
                  <Info className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
              </Tooltip>
            </div>
          </div>
        </div>
        {onFilterYearChange && (
          <div className="hidden items-center gap-2 w-full sm:flex sm:w-auto">
            <Filter className="h-5 w-5 shrink-0 text-amber-300 light:text-amber-600" />
            <AppSelect
              placeholder="All Seasons"
              value={filterYear || ""}
              onChange={(e) => onFilterYearChange(e.target.value || null)}
              className={`${sharedFieldClassName} min-w-0 flex-1 sm:flex-initial`}
            >
              <option value="">All Seasons</option>
              {[...seasons].reverse().map((year) => (
                <option key={year} value={year}>
                  {playerUtils.formatSeason(year)}
                </option>
              ))}
            </AppSelect>
          </div>
        )}
      </div>
      <div
        className={`grid grid-cols-3 gap-2 sm:gap-3 md:flex md:flex-wrap md:justify-center md:gap-4 ${
          spotlight ? "gap-y-10 sm:gap-y-10 md:gap-y-10" : ""
        }`}
      >
        {shownPlayers.map((player) => (
          <div
            key={`${player.playerId}-${player.season}`}
            className="md:w-[calc((90%-4rem)/5)]"
          >
            <SimilarPlayerCard
              player={player}
              href={playerHref?.(player)}
              onClick={onPlayerClick}
              animationKey={animationKey}
            />
          </div>
        ))}
        {spotlight && (
          <div className="md:w-[calc((90%-4rem)/5)]">
            <PwhlSpotlightCard spotlight={spotlight} />
          </div>
        )}
      </div>
    </div>
  );
};
