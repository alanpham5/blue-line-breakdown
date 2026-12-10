import { Link } from "react-router-dom";
import { Headshot } from "features/pwhl/components/PwhlPlayers";
import { playerPath } from "features/pwhl/format";
import { playerUtils } from "utils/playerUtils";

export const PWHL_SPOTLIGHT_MIN_IMPACT = 75;

const spotlightDetail = (spotlight) =>
  `${spotlight.team} · ${playerUtils.formatCareerSpan(
    spotlight.firstSeason,
    spotlight.lastSeason
  )}`;

const SpotlightBadge = ({ similarity, className }) => (
  <div
    className={`absolute flex items-center justify-center rounded-full bg-gradient-to-b from-violet-300 to-violet-500 font-bold leading-none text-violet-950 ${className}`}
  >
    <span className="shareable-similarity-score block leading-none">
      {Math.round(similarity)}
    </span>
  </div>
);

export const PwhlSpotlightCard = ({ spotlight }) => (
  <div className="-mt-8 rounded-3xl bg-violet-500/[0.08] pt-2.5 light:bg-violet-500/[0.07]">
    <div className="flex h-5 items-center justify-center text-[0.75rem] font-bold uppercase tracking-[0.12em] text-violet-300 light:text-violet-600">
      PWHL Spotlight
    </div>
    <Link
      to={playerPath(spotlight.playerId, null)}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="group flex min-w-0 flex-col items-center py-2 text-center transition-all duration-300 hover:-translate-y-1"
    >
      <div className="relative mb-2">
        <Headshot
          src={spotlight.headshot}
          name={spotlight.name}
          team={spotlight.team}
          size="h-16 w-16 sm:h-20 sm:w-20"
        />
        <SpotlightBadge
          similarity={spotlight.similarity}
          className="-bottom-0.5 -right-0.5 h-7 w-7 text-[10px] sm:-bottom-1 sm:-right-1 sm:h-8 sm:w-8 sm:text-xs"
        />
      </div>
      <p className="text-xs font-semibold leading-tight text-white light:text-gray-900 sm:text-sm">
        {spotlight.name}
      </p>
      <p className="mt-1 text-[10px] text-gray-400 light:text-gray-500 sm:text-[11px]">
        {spotlightDetail(spotlight)}
      </p>
    </Link>
  </div>
);

const SpotlightShareLabel = ({ className }) => (
  <div
    className={`text-center text-[16px] font-bold uppercase tracking-[0.08em] text-violet-300 ${className}`}
    data-export-nudge={4}
  >
    PWHL Spotlight
  </div>
);

const SpotlightShareEntry = ({ spotlight, size, nameClassName }) => (
  <div className="flex flex-col items-center text-center">
    <div className="relative">
      <Headshot
        src={playerUtils.getCorsWrappedUrl(spotlight.headshot)}
        name={spotlight.name}
        team={spotlight.team}
        size={size}
        forceDark
      />
      <SpotlightBadge
        similarity={spotlight.similarity}
        className="-bottom-1 -right-1 h-9 w-9 text-sm"
      />
    </div>
    <div className={`mt-2 font-bold leading-tight text-white ${nameClassName}`}>
      {spotlight.name}
    </div>
    <div className="mt-0.5 text-[17px] font-medium text-gray-400">
      {spotlightDetail(spotlight)}
    </div>
  </div>
);

export const PwhlSpotlightShareColumnEntry = ({ spotlight }) => (
  <div className="-mx-2 rounded-[22px] bg-violet-500/10 px-2 pb-5 pt-2">
    <SpotlightShareLabel className="mb-2" />
    <SpotlightShareEntry
      spotlight={spotlight}
      size="h-[92px] w-[92px]"
      nameClassName="text-[21px]"
    />
  </div>
);

export const PwhlSpotlightShareRowEntry = ({ spotlight }) => (
  <div className="-mt-9 rounded-[22px] bg-violet-500/10 pb-3 pt-2">
    <SpotlightShareLabel className="mb-2 h-5" />
    <SpotlightShareEntry
      spotlight={spotlight}
      size="h-[76px] w-[76px]"
      nameClassName="text-[18px]"
    />
  </div>
);
