const PLAYER_CARDS = 6;
const RATING_BARS = 3;
const STAT_TILES = 4;

const range = (length) => Array.from({ length }, (_, index) => index);

const Bar = ({ className }) => (
  <div className={`bg-white/10 light:bg-slate-200 ${className}`} />
);

const SectionHeading = () => (
  <div className="flex h-8 items-center">
    <Bar className="h-7 w-48 rounded-xl" />
  </div>
);

const PlayerCardSkeleton = () => (
  <div className="liquid-glass flex w-[110px] shrink-0 flex-col items-center rounded-2xl p-3 sm:w-[190px] sm:p-4">
    <Bar className="mb-2 h-16 w-16 rounded-full sm:mb-3 sm:h-24 sm:w-24" />
    <div className="flex h-[15px] items-center sm:h-5">
      <Bar className="h-2.5 w-16 rounded-lg sm:h-4 sm:w-24" />
    </div>
    <div className="flex h-[15px] items-center sm:h-4">
      <Bar className="h-2 w-12 rounded-lg sm:h-3 sm:w-16" />
    </div>
  </div>
);

const RatingBarSkeleton = () => (
  <div className="space-y-1.5">
    <div className="flex h-5 items-center justify-between">
      <Bar className="h-3 w-32 rounded" />
      <Bar className="h-3 w-10 rounded" />
    </div>
    <Bar className="h-2 w-full rounded-full" />
  </div>
);

const StatTileSkeleton = () => (
  <div className="liquid-glass flex flex-col items-center rounded-2xl p-3">
    <div className="mb-1 flex h-[15px] items-center">
      <Bar className="h-2 w-12 rounded" />
    </div>
    <Bar className="h-7 w-12 rounded" />
  </div>
);

export const FeaturedSkeleton = () => (
  <div className="animate-pulse space-y-12">
    <section className="space-y-4">
      <SectionHeading />
      <div className="flex sm:px-[52px]">
        <div className="-my-4 flex min-w-0 flex-1 gap-4 overflow-hidden px-3 py-10">
          {range(PLAYER_CARDS).map((card) => (
            <PlayerCardSkeleton key={card} />
          ))}
        </div>
      </div>
    </section>

    <section className="space-y-4">
      <SectionHeading />
      <div className="liquid-glass-strong rounded-[32px] p-6 sm:p-8">
        <div className="grid grid-cols-1 items-center gap-8 pt-6 md:grid-cols-12 md:pt-4">
          <div className="flex flex-col items-center md:col-span-5">
            <Bar className="mb-4 h-32 w-32 rounded-full sm:h-40 sm:w-40" />
            <Bar className="mb-1 h-9 w-56 rounded-xl sm:h-10" />
            <div className="flex h-5 items-center">
              <Bar className="h-3.5 w-24 rounded-lg" />
            </div>
          </div>
          <div className="space-y-5 md:col-span-7">
            <div className="liquid-glass space-y-4 rounded-2xl p-5 sm:p-6">
              {range(RATING_BARS).map((bar) => (
                <RatingBarSkeleton key={bar} />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {range(STAT_TILES).map((tile) => (
                <StatTileSkeleton key={tile} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
);
