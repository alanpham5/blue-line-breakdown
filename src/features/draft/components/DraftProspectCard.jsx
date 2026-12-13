import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Users } from "lucide-react";
import { playerUtils } from "utils/playerUtils";
import { useTheme } from "providers/ThemeContext";
import { CompCloud } from "features/prospects/components/CompCloud";
import { formatClubName } from "features/prospects/formatClubName";
import { ProspectArchetypes } from "features/prospects/components/ProspectArchetypes";
import { getProspectArchetypes } from "features/prospects/prospectArchetypes";
import {
  Chip,
  LeaguePill,
  POSITION_NAMES,
  Projection,
  SeasonsSection,
  SectionTitle,
  formatHeight,
} from "features/prospects/components/ProspectCard";

const PickBadge = ({ value }) => (
  <span className="absolute -left-1 -top-1 flex h-8 min-w-[2rem] items-center justify-center rounded-full bg-gradient-to-br from-lime-300 to-green-500 px-1 text-sm font-extrabold tabular-nums text-gray-900 shadow-[0_0_14px_rgba(132,204,22,0.45)]">
    {value}
  </span>
);

const Headshot = ({ prospect, color, badge }) => (
  <div className="relative shrink-0">
    <img
      src={prospect.headshot || playerUtils.getDefaultHeadshot()}
      alt={prospect.name}
      loading="lazy"
      decoding="async"
      className="h-20 w-20 rounded-full object-cover"
      style={{ backgroundColor: color }}
      onError={(event) => {
        event.target.src = playerUtils.getDefaultHeadshot();
      }}
    />
    {badge ? <PickBadge value={badge} /> : null}
  </div>
);

const DraftTeam = ({ draft, season, theme }) => (
  <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-lime-400/15 py-0.5 pl-1 pr-2.5 text-xs font-semibold text-lime-300 light:bg-lime-500/15 light:text-lime-700">
    <img
      src={playerUtils.getTeamLogoUrl(draft.team, season, theme)}
      alt=""
      className="h-4 w-4 object-contain"
    />
    {draft.team} · Pick {draft.overall} · Round {draft.round}
  </span>
);

const PickGap = ({ modelRank, pick }) => {
  const gap = pick - modelRank;
  if (!gap) {
    return (
      <span className="text-xs font-semibold text-gray-400 light:text-slate-500">
        Same as pick
      </span>
    );
  }
  const higher = gap > 0;
  const Arrow = higher ? ArrowUp : ArrowDown;
  return (
    <span
      title={`Model ranked ${Math.abs(gap)} ${Math.abs(gap) === 1 ? "spot" : "spots"} ${higher ? "ahead of" : "behind"} the pick`}
      className={`inline-flex items-center gap-0.5 text-xs font-bold tabular-nums ${
        higher ? "text-[#7dcb48]" : "text-[#ff375f]"
      }`}
    >
      <Arrow className="h-3.5 w-3.5" />
      {Math.abs(gap)} vs pick
    </span>
  );
};

const ModelRankTile = ({ modelRank, pick }) => (
  <div className="flex min-w-[5.5rem] shrink-0 flex-col items-center justify-center rounded-[22px] bg-[#3d8deb]/20 px-3 py-2.5 text-center light:bg-[#d4e8fc]">
    <span className="text-[11px] font-bold uppercase tracking-wider text-[#a9d0fd] light:text-[#256fd4]">
      Model
    </span>
    <span className="text-3xl font-extrabold leading-none tabular-nums tracking-display text-white light:text-gray-900">
      #{modelRank}
    </span>
    {pick ? (
      <span className="mt-1">
        <PickGap modelRank={modelRank} pick={pick} />
      </span>
    ) : null}
  </div>
);

const DetailsToggle = ({ expanded, onToggle, controls }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-expanded={expanded}
    aria-controls={controls}
    className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-full bg-white/[0.06] px-4 py-2 text-sm font-semibold text-gray-200 transition hover:bg-white/10 light:bg-slate-900/[0.05] light:text-slate-700 light:hover:bg-slate-900/[0.08]"
  >
    {expanded ? "Hide seasons & comps" : "Show seasons & comps"}
    <ChevronDown
      className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`}
    />
  </button>
);

export const DraftProspectCard = ({ prospect }) => {
  const { actualTheme } = useTheme();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const draft = prospect.draft;
  const isGoalie = prospect.position === "G";
  const color = playerUtils.getTeamColor(draft?.team, null, actualTheme);
  const detailsId = `draft-details-${prospect.draftKey}`;
  const bio = [
    prospect.age ? `${prospect.age.toFixed(1)} years old` : null,
    prospect.shoots
      ? `${isGoalie ? "Catches" : "Shoots"} ${prospect.shoots}`
      : null,
    formatHeight(prospect.heightInches),
    prospect.weightPounds ? `${prospect.weightPounds} lb` : null,
  ].filter(Boolean);

  return (
    <article className="liquid-glass-strong relative rounded-[32px] p-4 sm:p-6">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <Headshot prospect={prospect} color={color} badge={draft?.overall} />
          <div className="min-w-0 space-y-1.5">
            <h3 className="text-xl font-extrabold leading-tight tracking-display text-white light:text-gray-900 sm:text-2xl">
              {prospect.name}
            </h3>
            <div className="flex flex-wrap items-center gap-1.5">
              <Chip className="bg-white/10 text-white light:bg-slate-900/[0.06] light:text-slate-800">
                {POSITION_NAMES[prospect.position] || prospect.position}
              </Chip>
              {draft && (
                <DraftTeam
                  draft={draft}
                  season={prospect.draftYear || draft.year}
                  theme={actualTheme}
                />
              )}
            </div>
            <p className="text-sm text-gray-300 light:text-gray-600">
              {bio.join(" · ")}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 text-sm text-gray-300 light:text-gray-600">
              {prospect.league && <LeaguePill league={prospect.league} />}
              <span className="min-w-0 truncate">
                {formatClubName(prospect.club) || "–"}
              </span>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-5">
          <ProspectArchetypes
            archetypes={isGoalie ? [] : getProspectArchetypes(prospect)}
          />
          <div className="flex items-center gap-4">
            {prospect.modelRank && (
              <ModelRankTile
                modelRank={prospect.modelRank}
                pick={draft?.overall}
              />
            )}
            <Projection
              projection={prospect.projection}
              nhle={prospect.nhle}
              goalie={prospect.goalie}
            />
          </div>
        </div>
      </div>

      <DetailsToggle
        expanded={detailsOpen}
        onToggle={() => setDetailsOpen((open) => !open)}
        controls={detailsId}
      />
      {detailsOpen && (
        <div id={detailsId} className="mt-5 grid gap-5 lg:grid-cols-2">
          <SeasonsSection
            seasons={prospect.seasons}
            draft={draft}
            goalie={isGoalie}
          />
          <section className="min-w-0">
            <SectionTitle
              icon={Users}
              tone="text-violet-300 light:text-violet-600"
            >
              Comp Cloud
            </SectionTitle>
            <CompCloud comps={prospect.compCloud || []} />
          </section>
        </div>
      )}
    </article>
  );
};
