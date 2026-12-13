import { useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarRange,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Download,
  Share,
  Users,
} from "lucide-react";
import { playerUtils } from "utils/playerUtils";
import { seasonSpan } from "utils/season";
import { getOrdinal } from "utils/ordinal";
import { useTheme } from "providers/ThemeContext";
import { ActivityRings } from "features/prospects/components/ActivityRings";
import { CompCloud } from "features/prospects/components/CompCloud";
import { formatClubName } from "features/prospects/formatClubName";
import { RING_CYAN, RING_GREEN, RING_RED } from "features/prospects/ringColors";
import { ProspectArchetypes } from "features/prospects/components/ProspectArchetypes";
import {
  RoleCell,
  rolesBySeason,
} from "features/prospects/components/RoleProjection";
import { getProspectArchetypes } from "features/prospects/prospectArchetypes";

const NHLE_FULL_RING = 40;
const RELATIVE_SAVE_RING_SPAN = 2;
const LATEST_SEASON_ROWS = 6;
export const POSITION_NAMES = {
  C: "Center",
  L: "Left Wing",
  R: "Right Wing",
  D: "Defense",
  G: "Goalie",
};
const SEASON_COLUMNS = [
  { key: "gamesPlayed", label: "GP", tone: "text-white light:text-slate-900" },
  { key: "goals", label: "G", tone: "text-rose-400 light:text-rose-600" },
  { key: "assists", label: "A", tone: "text-[#7dcb48]" },
  { key: "points", label: "P", tone: "text-sky-300 light:text-sky-700" },
  {
    key: "penaltyMinutes",
    label: "PIM",
    tone: "text-amber-300 light:text-amber-700",
  },
  {
    key: "plusMinus",
    label: "+/-",
    tone: "text-gray-300 light:text-slate-600",
    visibility: "hidden sm:table-cell export:table-cell",
  },
];
const GOALIE_SEASON_COLUMNS = [
  { key: "gamesPlayed", label: "GP", tone: "text-white light:text-slate-900" },
  { key: "savePct", label: "SV%", tone: "text-sky-300 light:text-sky-700" },
  {
    key: "goalsAgainstAverage",
    label: "GAA",
    tone: "text-amber-300 light:text-amber-700",
  },
];
const LEAGUE_TONES = {
  nhl: "bg-lime-400/15 text-lime-300 light:bg-lime-500/15 light:text-lime-700",
  minor: "bg-sky-400/15 text-sky-300 light:bg-sky-500/15 light:text-sky-700",
  europe:
    "bg-violet-400/15 text-violet-300 light:bg-violet-500/15 light:text-violet-700",
  college:
    "bg-amber-400/15 text-amber-300 light:bg-amber-500/15 light:text-amber-700",
  chl: "bg-rose-400/15 text-rose-300 light:bg-rose-500/15 light:text-rose-700",
  junior:
    "bg-teal-400/15 text-teal-300 light:bg-teal-500/15 light:text-teal-700",
};
const LEAGUE_GROUPS = {
  NHL: "nhl",
  AHL: "minor",
  ECHL: "minor",
  NCAA: "college",
  USports: "college",
  OHL: "chl",
  WHL: "chl",
  QMJHL: "chl",
  KHL: "europe",
  SHL: "europe",
  Liiga: "europe",
  NL: "europe",
  SL: "europe",
  Czechia: "europe",
  Czechia2: "europe",
  DEL: "europe",
  DEL2: "europe",
  ICEHL: "europe",
  Slovakia: "europe",
  HockeyAllsvenskan: "europe",
  VHL: "europe",
  Mestis: "europe",
};
const RING_STYLES = {
  odds: {
    color: RING_RED,
    glow: "rgba(255,55,95,0.45)",
    track: "stroke-[rgba(112,26,46,0.55)] light:stroke-rose-100",
    text: "text-[#ff375f]",
  },
  peak: {
    color: RING_GREEN,
    glow: "rgba(125,203,72,0.45)",
    track: "stroke-[rgba(56,82,34,0.55)] light:stroke-lime-100",
    text: "text-[#7dcb48]",
  },
  nhle: {
    color: RING_CYAN,
    glow: "rgba(18,223,246,0.45)",
    track: "stroke-[rgba(20,78,98,0.55)] light:stroke-cyan-100",
    text: "text-[#12dff6] light:text-cyan-600",
  },
};

const BUST_RISK_TONE = "text-amber-400 light:text-amber-600";

const formatPercent = (share) =>
  share === null ? "–" : `${Math.round(share * 100)}%`;

export const formatHeight = (inches) =>
  inches ? `${Math.floor(inches / 12)}'${inches % 12}"` : null;

export const formatSavePct = (value) =>
  value === null || value === undefined
    ? "–"
    : value.toFixed(3).replace(/^0/, "");

export const formatSigned = (value) =>
  value === null || value === undefined
    ? "–"
    : `${value > 0 ? "+" : ""}${value.toFixed(2)}`;

const formatStat = (key, value) => {
  if (value === null || value === undefined) return "–";
  if (key === "plusMinus" && value > 0) return `+${value}`;
  if (key === "savePct") return formatSavePct(value);
  if (key === "goalsAgainstAverage") return value.toFixed(2);
  return value;
};

const formatOne = (value) =>
  value === null || value === undefined ? "–" : value.toFixed(1);

const relativeSaveShare = (value) =>
  Math.min(
    1,
    Math.max(
      0,
      ((value ?? -RELATIVE_SAVE_RING_SPAN) + RELATIVE_SAVE_RING_SPAN) /
        (2 * RELATIVE_SAVE_RING_SPAN)
    )
  );

const leagueTone = (league) => LEAGUE_TONES[LEAGUE_GROUPS[league] || "junior"];

export const draftLabel = (draft) =>
  draft
    ? `${draft.year} ${getOrdinal(draft.round)} round, #${draft.overall}`
    : "Undrafted";

export const Chip = ({ className, children }) => (
  <span
    className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${className}`}
  >
    {children}
  </span>
);

export const LeaguePill = ({ league }) => (
  <Chip className={leagueTone(league)}>{league}</Chip>
);

const RingLegend = ({ label, value, sub, tone }) => (
  <div className="min-w-0">
    <div className="text-xs font-semibold text-gray-400 light:text-gray-500">
      {label}
    </div>
    <div
      className={`text-xl font-extrabold leading-tight tabular-nums tracking-display ${tone}`}
    >
      {value}
      {sub && (
        <span className="ml-1 text-xs font-semibold text-gray-400 light:text-gray-500">
          {sub}
        </span>
      )}
    </div>
  </div>
);

const statRing = (nhle, goalie) => ({
  key: "nhle",
  share: goalie
    ? relativeSaveShare(goalie.relativeSavePct)
    : (nhle.points ?? 0) / NHLE_FULL_RING,
  color: RING_STYLES.nhle.color,
  glow: RING_STYLES.nhle.glow,
  trackClassName: RING_STYLES.nhle.track,
});

const StatLegend = ({ nhle, goalie }) =>
  goalie ? (
    <RingLegend
      label="SV% vs league"
      value={formatSigned(goalie.relativeSavePct)}
      sub={
        goalie.season
          ? `${formatSavePct(goalie.savePct)} · ${seasonSpan(goalie.season)}`
          : formatSavePct(goalie.savePct)
      }
      tone={RING_STYLES.nhle.text}
    />
  ) : (
    <RingLegend
      label="NHLe points"
      value={formatOne(nhle.points)}
      sub={nhle.season ? `per 82 · ${nhleSeasons(nhle)}` : "per 82"}
      tone={RING_STYLES.nhle.text}
    />
  );

export const Projection = ({ projection, nhle, goalie }) => {
  const odds =
    typeof projection.nhlOdds === "number" ? projection.nhlOdds : null;
  const bustRisk =
    typeof projection.bustRisk === "number" ? projection.bustRisk : null;
  return (
    <div className="flex items-center gap-4">
      <ActivityRings
        className="h-[6.5rem] w-[6.5rem]"
        rings={[
          {
            key: "odds",
            share: odds,
            color: RING_STYLES.odds.color,
            glow: RING_STYLES.odds.glow,
            trackClassName: RING_STYLES.odds.track,
          },
          {
            key: "peak",
            share: (projection.peakIfNhl ?? 0) / 100,
            color: RING_STYLES.peak.color,
            glow: RING_STYLES.peak.glow,
            trackClassName: RING_STYLES.peak.track,
          },
          statRing(nhle, goalie),
        ]}
      />
      <div className="grid gap-1.5">
        <div className="flex gap-5">
          <RingLegend
            label="NHL odds"
            value={formatPercent(odds)}
            tone={RING_STYLES.odds.text}
          />
          {bustRisk !== null && (
            <RingLegend
              label="Bust risk"
              value={formatPercent(bustRisk)}
              tone={BUST_RISK_TONE}
            />
          )}
        </div>
        <RingLegend
          label="eImpact if NHL"
          value={formatOne(projection.peakIfNhl)}
          tone={RING_STYLES.peak.text}
        />
        <StatLegend nhle={nhle} goalie={goalie} />
      </div>
    </div>
  );
};

const nhleSeasons = ({ season, lastSeason }) =>
  lastSeason && lastSeason !== season
    ? `${season}-${(lastSeason + 1).toString().slice(-2)}`
    : seasonSpan(season);

const draftYearLabel = (season, draft) => {
  if (!draft?.year) return null;
  const offset = season - (draft.year - 1);
  if (offset === 0) return "DY";
  return offset > 0 ? `DY+${offset}` : `DY${offset}`;
};

const clubNames = (team) =>
  (formatClubName(team) || "").split(/\s*\/\s*/).filter(Boolean);

const SeasonTable = ({
  seasons,
  draft,
  goalie,
  roleProjections,
  boldPoints,
}) => {
  const columns = goalie ? GOALIE_SEASON_COLUMNS : SEASON_COLUMNS;
  const roles = rolesBySeason(roleProjections);
  const showRoles = !goalie && roles.size > 0;
  return (
    <table className="w-full border-separate border-spacing-y-1 text-xs tabular-nums sm:text-[13px] export:text-[13px]">
      <thead>
        <tr className="text-xs font-semibold text-gray-400 light:text-gray-500">
          <th className="px-1.5 pb-1 text-left font-semibold sm:px-2">
            Season
          </th>
          <th className="px-1 pb-1 text-left font-semibold sm:px-1.5">Team</th>
          {columns.map((column) => (
            <th
              key={column.key}
              className={`px-1 pb-1 text-right font-semibold sm:px-1.5 ${column.visibility || ""}`}
            >
              {column.label}
            </th>
          ))}
          <th className="px-1.5 pb-1 text-right font-semibold sm:px-2">
            {goalie ? "vs Lg" : "NHLe"}
            {showRoles && (
              <span className="sm:hidden export:hidden"> / Proj. Role</span>
            )}
          </th>
          {showRoles && (
            <th className="hidden px-1.5 pb-1 text-right font-semibold sm:table-cell sm:px-2 export:table-cell">
              Proj. Role
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {seasons.map((line, index) => {
          const draftYear = draftYearLabel(line.season, draft);
          const firstOfSeason =
            index === 0 || seasons[index - 1].season !== line.season;
          return (
            <tr
              key={`${line.season}-${line.league}-${line.team}`}
              className="bg-white/[0.04] light:bg-slate-900/[0.035]"
            >
              <td className="whitespace-nowrap rounded-l-xl px-1.5 py-1.5 font-semibold leading-tight text-white light:text-gray-900 sm:px-2">
                {seasonSpan(line.season)}
                {draftYear && (
                  <div className="text-[11px] font-semibold text-lime-300/80 light:text-lime-700">
                    {draftYear}
                  </div>
                )}
              </td>
              <td className="w-full max-w-0 px-1 py-1.5 sm:px-1.5 export:max-w-none">
                <span
                  className={`inline-block max-w-full truncate rounded-full px-2 py-px align-middle text-[11px] font-semibold ${leagueTone(line.league)}`}
                >
                  {line.league}
                </span>
                {clubNames(line.team).map((club) => (
                  <div
                    key={club}
                    className="truncate text-[11px] leading-tight text-gray-400 light:text-slate-500 export:overflow-visible export:whitespace-normal"
                  >
                    {club}
                  </div>
                ))}
              </td>
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={`px-1 py-1.5 text-right sm:px-1.5 ${boldPoints && column.key === "points" ? "text-[1.15em] font-black" : "font-semibold"} ${column.tone} ${column.visibility || ""}`}
                >
                  {formatStat(column.key, line[column.key])}
                </td>
              ))}
              <td
                className={`rounded-r-xl px-1.5 py-1.5 text-right font-extrabold sm:px-2 ${showRoles ? "sm:rounded-r-none export:rounded-r-none" : ""} ${RING_STYLES.nhle.text}`}
              >
                {goalie
                  ? formatSigned(line.relativeSavePct)
                  : formatOne(line.nhlePoints)}
                {showRoles && firstOfSeason && roles.has(line.season) && (
                  <div className="mt-0.5 text-[10px] font-semibold text-white light:text-gray-900 sm:hidden export:hidden">
                    <RoleCell projection={roles.get(line.season)} compact />
                  </div>
                )}
              </td>
              {showRoles && (
                <td className="hidden rounded-r-xl px-1.5 py-1.5 text-right text-xs font-semibold text-white light:text-gray-900 sm:table-cell sm:px-2 export:table-cell">
                  {firstOfSeason && (
                    <RoleCell projection={roles.get(line.season)} />
                  )}
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

export const SectionTitle = ({ icon: Icon, tone, action, children }) => (
  <div className="mb-1 flex min-h-[28px] items-center gap-2 px-1">
    <Icon className={`h-4 w-4 ${tone}`} />
    <h4 className="text-base font-bold tracking-display text-white light:text-gray-900">
      {children}
    </h4>
    {action && <div className="ml-auto">{action}</div>}
  </div>
);

export const SeasonsSection = ({
  seasons,
  draft,
  shareable,
  goalie,
  roleProjections,
  boldPoints,
}) => {
  const [showOlder, setShowOlder] = useState(false);
  const hasOlder = seasons.length > LATEST_SEASON_ROWS;
  const canToggle = hasOlder && !shareable;
  const shown =
    hasOlder && !showOlder ? seasons.slice(-LATEST_SEASON_ROWS) : seasons;
  return (
    <section className="min-w-0">
      <SectionTitle
        icon={CalendarRange}
        tone="text-sky-300 light:text-sky-600"
        action={
          canToggle && (
            <button
              type="button"
              onClick={() => setShowOlder((open) => !open)}
              aria-expanded={showOlder}
              className="inline-flex items-center gap-1 rounded-full bg-sky-400/10 px-3 py-1 text-xs font-semibold text-sky-300 transition hover:bg-sky-400/20 light:bg-sky-500/10 light:text-sky-700 light:hover:bg-sky-500/20"
            >
              <ChevronUp
                className={`h-3.5 w-3.5 transition-transform ${showOlder ? "rotate-180" : ""}`}
              />
              {showOlder ? "Hide older" : "Show older"}
            </button>
          )
        }
      >
        Seasons
      </SectionTitle>
      {seasons.length > 0 ? (
        <SeasonTable
          seasons={shown}
          draft={draft}
          goalie={goalie}
          roleProjections={roleProjections}
          boldPoints={boldPoints}
        />
      ) : (
        <p className="px-1 text-sm text-gray-400 light:text-gray-500">
          No league seasons on record.
        </p>
      )}
    </section>
  );
};

const ShareButton = ({ name, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-gray-200 transition hover:bg-white/15 hover:text-white light:bg-slate-900/[0.06] light:text-slate-700 light:hover:bg-slate-900/10 light:hover:text-slate-900 sm:right-5 sm:top-5"
    aria-label={`Share ${name} prospect card`}
  >
    <Download className="hidden h-4 w-4 sm:block" />
    <Share className="h-4 w-4 sm:hidden" />
  </button>
);

const ProspectName = ({ prospect, linked }) =>
  linked ? (
    <Link
      to={playerUtils.playerProfilePath(prospect.playerId)}
      className="inline-flex items-center gap-1 transition-colors hover:text-sky-300 light:hover:text-sky-700"
    >
      {prospect.name}
      <ChevronRight className="h-5 w-5 text-gray-500" />
    </Link>
  ) : (
    prospect.name
  );

const DetailsToggle = ({ expanded, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-expanded={expanded}
    className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-full bg-white/[0.06] px-4 py-2 text-sm font-semibold text-gray-200 transition hover:bg-white/10 light:bg-slate-900/[0.05] light:text-slate-700 light:hover:bg-slate-900/[0.08] md:hidden"
  >
    {expanded ? "Hide seasons & comps" : "Show seasons & comps"}
    <ChevronDown
      className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`}
    />
  </button>
);

export const ProspectCard = ({ prospect, shareable = false, onShare }) => {
  const { actualTheme } = useTheme();
  const theme = shareable ? "dark" : actualTheme;
  const teamColor = playerUtils.getTeamColor(prospect.team, null, theme);
  const headshot = prospect.headshot || playerUtils.getDefaultHeadshot();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const isGoalie = prospect.position === "G";
  const hasNhlTime =
    prospect.priorNhlGames > 0 ||
    prospect.seasons.some((line) => line.league === "NHL");
  const bio = [
    prospect.age ? `${prospect.age.toFixed(1)} years old` : null,
    prospect.shoots
      ? `${isGoalie ? "Catches" : "Shoots"} ${prospect.shoots}`
      : null,
    formatHeight(prospect.heightInches),
    prospect.weightPounds ? `${prospect.weightPounds} lb` : null,
  ].filter(Boolean);

  return (
    <article className="liquid-glass-strong liquid-glass-animate relative rounded-[32px] p-4 sm:p-6 export:rounded-[28px] export:p-6">
      {!shareable && onShare && (
        <ShareButton name={prospect.name} onClick={onShare} />
      )}
      <div
        className={`flex flex-col gap-5 md:flex-row md:items-center md:justify-between export:flex-row export:items-center export:justify-between ${!shareable && onShare ? "pr-11 sm:pr-12" : ""}`}
      >
        <div className="flex min-w-0 items-center gap-4">
          <div className="relative shrink-0">
            <img
              src={
                shareable ? playerUtils.getCorsWrappedUrl(headshot) : headshot
              }
              crossOrigin={shareable ? "anonymous" : undefined}
              alt={prospect.name}
              loading={shareable ? "eager" : "lazy"}
              decoding="async"
              className="h-20 w-20 rounded-full object-cover"
              style={{ backgroundColor: teamColor }}
              onError={(event) => {
                const fallback = playerUtils.getDefaultHeadshot();
                event.target.src = shareable
                  ? playerUtils.getCorsWrappedUrl(fallback)
                  : fallback;
              }}
            />
            <span className="absolute -left-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-lime-300 to-green-500 text-sm font-extrabold tabular-nums text-gray-900 shadow-[0_0_14px_rgba(132,204,22,0.45)]">
              {prospect.rank}
            </span>
          </div>
          <div className="min-w-0 space-y-1.5">
            <h3 className="text-xl font-extrabold leading-tight tracking-display text-white light:text-gray-900 sm:text-2xl export:text-2xl">
              <ProspectName
                prospect={prospect}
                linked={hasNhlTime && !shareable}
              />
            </h3>
            <div className="flex flex-wrap items-center gap-1.5">
              <Chip className="bg-white/10 text-white light:bg-slate-900/[0.06] light:text-slate-800">
                {POSITION_NAMES[prospect.position] || prospect.position}
              </Chip>
              <Chip className="bg-lime-400/15 text-lime-300 light:bg-lime-500/15 light:text-lime-700">
                {draftLabel(prospect.draft)}
              </Chip>
            </div>
            <p className="text-sm text-gray-300 light:text-gray-600">
              {bio.join(" · ")}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 text-sm text-gray-300 light:text-gray-600">
              {prospect.league && <LeaguePill league={prospect.league} />}
              <span className="min-w-0 truncate">
                {formatClubName(prospect.club) || "–"}
              </span>
              {!prospect.playingThisSeason && (
                <span className="text-xs text-gray-500">
                  no games this season
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-5 export:flex-row export:items-center export:gap-5">
          <ProspectArchetypes
            archetypes={isGoalie ? [] : getProspectArchetypes(prospect)}
            forceDark={shareable}
          />
          <Projection
            projection={prospect.projection}
            nhle={prospect.nhle}
            goalie={prospect.goalie}
          />
        </div>
      </div>

      {!shareable && (
        <DetailsToggle
          expanded={detailsOpen}
          onToggle={() => setDetailsOpen((open) => !open)}
        />
      )}
      <div
        className={`mt-5 gap-5 md:grid lg:grid-cols-2 export:grid export:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] ${detailsOpen || shareable ? "grid" : "hidden"}`}
      >
        <SeasonsSection
          boldPoints
          seasons={prospect.seasons}
          draft={prospect.draft}
          shareable={shareable}
          goalie={isGoalie}
          roleProjections={prospect.roleProjections}
        />
        <section className="min-w-0">
          <SectionTitle
            icon={Users}
            tone="text-violet-300 light:text-violet-600"
          >
            Comp Cloud
          </SectionTitle>
          <CompCloud comps={prospect.compCloud || []} shareable={shareable} />
        </section>
      </div>
    </article>
  );
};
