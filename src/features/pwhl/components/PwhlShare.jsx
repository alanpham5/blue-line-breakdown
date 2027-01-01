import { withMostGamesTeam } from "features/players/components/careerBest";
import {
  Calendar,
  PieChart,
  Ruler,
  Shield,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { playerUtils } from "utils/playerUtils";
import {
  formatCountingStat,
  getCountingStatsLabels,
  getCountingStatsOrder,
  isGoalieStats,
} from "features/players/components/CountingStats";
import { getArchetypeNames } from "features/players/components/ArchetypeBadge";
import { PlayerQualityCard } from "features/players/components/PlayerQualityCard";
import { PlayerTendenciesCard } from "features/players/components/PlayerTendenciesCard";
import { ImpactTrendCardCompact } from "features/players/components/shareable/ImpactTrendCardCompact";
import { OnIceRatingRowCompact } from "features/players/components/shareable/OnIceRatingRowCompact";
import { WarPercentileCardCompact } from "features/players/components/shareable/WarPercentileCardCompact";
import {
  positionLabel,
  careerSpanLabel,
  percent,
  seasonLabel,
  shortSeasonLabel,
  playerSeasonLabel,
} from "features/pwhl/format";
import { withQualityCaveats } from "features/pwhl/qualityCaveats";
import {
  DevelopmentChart,
  developmentSubtitle,
} from "features/pwhl/components/PwhlCollegeDevelopment";
import {
  GoalieBoxScore,
  TeamShareTable,
  collegeProfileSubtitle,
  goalieLegend,
  isGoalieProfile,
  shareLegend,
} from "features/pwhl/components/PwhlCollegeProfile";
import {
  ComingFromNhl,
  Headshot,
  TeamLogo,
  nhlComparableDetail,
  nhlComparableImages,
} from "features/pwhl/components/PwhlPlayers";
import { FitText } from "features/pwhl/components/FitText";
import {
  hasPwhlUsage,
  PwhlUsageCard,
} from "features/pwhl/components/PwhlUsageCard";

const exportable = (url) => playerUtils.getCorsWrappedUrl(url);

const CARD_BACKGROUND =
  "radial-gradient(circle at 16% 0%, rgba(167, 139, 250, 0.14) 0%, rgba(167, 139, 250, 0) 30%), radial-gradient(circle at 94% 20%, rgba(124, 58, 237, 0.12) 0%, rgba(124, 58, 237, 0) 26%), linear-gradient(180deg, #020202 0%, #07060a 45%, #0c0a10 100%)";

const BrandRail = () => (
  <aside
    style={{
      width: 82,
      position: "relative",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      borderRight: "1px solid rgba(255,255,255,0.06)",
      background: "rgba(255,255,255,0.012)",
    }}
  >
    <div
      style={{
        position: "absolute",
        transform: "rotate(-90deg)",
        whiteSpace: "nowrap",
        display: "flex",
        alignItems: "center",
        gap: 18,
        fontSize: 34,
        fontWeight: 800,
        color: "#f3f4f6",
      }}
    >
      <img src="/blb-dark.png" alt="Logo" style={{ width: 64, height: 64 }} />
      <span data-export-nudge={15}>
        Blue Line Breakdown
        <span style={{ marginLeft: 14, color: "#b197ff" }}>PWHL</span>
      </span>
    </div>
  </aside>
);

const HeaderCard = ({ player, biometrics, isCareer }) => {
  const seasonText = playerSeasonLabel(player);
  const archetypes = getArchetypeNames(player.archetypes);
  return (
    <div className="liquid-glass-strong flex min-w-0 items-center gap-6 rounded-[28px] px-6 py-5">
      <Headshot
        src={exportable(player.headshot)}
        name={player.name}
        team={player.team}
        size="h-[150px] w-[150px]"
        ring
        forceDark
      />
      <div className="min-w-0 flex-1">
        <FitText className="-mb-3 pb-3 text-[2.75rem] font-bold leading-tight tracking-display text-white">
          <span data-export-nudge={10}>{player.name}</span>
        </FitText>
        <div
          className="mt-1 text-[1.35rem] font-semibold text-gray-300"
          data-export-nudge={6}
        >
          {[player.teamName || player.team, seasonText, positionLabel(player)]
            .filter(Boolean)
            .join("  •  ")}
        </div>
        <div className="mt-2 flex items-center gap-6 text-[1.25rem] font-medium text-gray-300">
          {biometrics?.height && (
            <span className="inline-flex items-center gap-2">
              <Ruler className="h-5 w-5 text-vivid-violet" />
              <span data-export-nudge={10}>{biometrics.height}</span>
            </span>
          )}
          {player.age && (
            <span className="inline-flex items-center gap-2">
              <Calendar className="h-5 w-5 text-vivid-violet" />
              <span data-export-nudge={10}>Age {player.age}</span>
            </span>
          )}
        </div>
        {archetypes.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {archetypes.map((archetype) => (
              <span
                key={archetype}
                className="rounded-full border border-violet-300/30 bg-violet-500/15 px-3 py-1 text-[1rem] font-semibold text-violet-100"
              >
                <span className="shareable-pill-text block">{archetype}</span>
              </span>
            ))}
          </div>
        )}
      </div>
      <TeamLogo
        src={exportable(player.teamLogo)}
        name={player.teamName || player.team}
        className="h-[130px] w-[130px]"
      />
    </div>
  );
};

const StatsRow = ({ stats }) => {
  if (!stats || Object.keys(stats).length === 0) return null;
  const isGoalie = isGoalieStats(stats);
  const labels = getCountingStatsLabels(isGoalie);
  return (
    <div className="liquid-glass-strong rounded-[28px] px-6 py-4">
      <div className="grid grid-cols-5 text-center">
        {getCountingStatsOrder(isGoalie).map((key) => (
          <div key={key} className="px-2">
            <div
              className="text-[18px] font-semibold text-gray-400"
              data-export-nudge={4}
            >
              {labels[key]}
            </div>
            <div
              className="mt-0.5 text-[38px] font-bold tabular-nums text-violet-200"
              data-export-nudge={12}
            >
              {formatCountingStat(stats, key)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const SimilarEntry = ({
  name,
  headshot,
  team,
  detail,
  similarity,
  santaHat = true,
}) => (
  <div className="flex flex-col items-center text-center">
    <div className="relative">
      <Headshot
        src={exportable(headshot)}
        name={name}
        team={team}
        size="h-[92px] w-[92px]"
        forceDark
        santaHat={santaHat}
      />
      <div className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-b from-violet-300 to-violet-500 text-sm font-bold leading-none text-violet-950">
        <span className="shareable-similarity-score block leading-none">
          {Math.round(similarity)}
        </span>
      </div>
    </div>
    <div className="mt-2 text-[21px] font-bold leading-tight text-white">
      {name}
    </div>
    <div className="mt-0.5 text-[17px] font-medium text-gray-400">{detail}</div>
  </div>
);

const similarDetail = (similar, isCareer) =>
  isCareer
    ? careerSpanLabel(similar.firstSeason, similar.lastSeason)
    : `${similar.team} · ${seasonLabel(similar.season)}`;

const SimilarEntries = ({ players, isCareer }) =>
  players.map((similar) => (
    <SimilarEntry
      key={`${similar.playerId}-${similar.season}`}
      name={similar.name}
      headshot={similar.headshot}
      team={similar.team}
      similarity={similar.similarity}
      detail={similarDetail(similar, isCareer)}
    />
  ));

const NhlComparableEntry = ({ comparable }) => (
  <SimilarEntry
    name={comparable.name}
    headshot={nhlComparableImages(comparable).headshot}
    similarity={comparable.similarity}
    detail={nhlComparableDetail(comparable)}
    santaHat={false}
  />
);

const SimilarColumn = ({ players, isCareer, nhlComparable }) => (
  <div
    className="liquid-glass-strong flex flex-col rounded-[28px] p-5"
    style={{ width: 210, flexShrink: 0 }}
  >
    <div className="mb-3 flex items-center justify-center gap-2">
      <Users className="h-8 w-8 shrink-0 text-vivid-violet" />
      <h3 className="shareable-icon-label whitespace-nowrap text-[2.25rem] font-bold tracking-display text-vivid-violet">
        Similar
      </h3>
    </div>
    <div className="flex flex-1 flex-col justify-around gap-3">
      <SimilarEntries players={players} isCareer={isCareer} />
      {nhlComparable && (
        <div className="-mx-2 rounded-[22px] bg-violet-500/10 px-2 pb-3 pt-2">
          <ComingFromNhl
            className="mb-2 text-[22px] leading-tight text-vivid-violet"
            shieldClassName="h-10"
            stacked
            textNudge={4}
          />
          <NhlComparableEntry comparable={nhlComparable} />
        </div>
      )}
    </div>
  </div>
);

const SimilarRow = ({ players, isCareer, nhlComparable }) => (
  <div className="liquid-glass-strong rounded-[28px] px-6 py-4">
    <div className="mb-4 flex items-center gap-2.5">
      <Users className="h-7 w-7 text-vivid-violet" />
      <h3 className="shareable-icon-label text-3xl font-bold text-vivid-violet">
        {isCareer ? "Most Similar Careers" : "Similar Goalies"}
      </h3>
    </div>
    <div className="grid grid-cols-5 items-start gap-3">
      <SimilarEntries players={players} isCareer={isCareer} />
      {nhlComparable && (
        <div className="-mt-12 rounded-[22px] bg-violet-500/10 pb-3 pt-2">
          <ComingFromNhl
            className="mb-2 h-8 text-[20px] text-vivid-violet"
            shieldClassName="h-8"
            textNudge={4}
          />
          <NhlComparableEntry comparable={nhlComparable} />
        </div>
      )}
    </div>
  </div>
);

export const PwhlPlayerShareCard = ({ data, isCareer, onIceRatingKey }) => {
  const { player } = data;
  const isGoalie = player.position === "G";
  const similar = (isCareer ? data.similarCareers : data.similarPlayers) || [];
  const showUsage = !isGoalie && hasPwhlUsage(data);
  const onIceRating = (
    <OnIceRatingRowCompact
      player={player}
      careerSeasons={isCareer ? data.seasons : null}
      selectedKey={onIceRatingKey}
    />
  );
  return (
    <div
      className="shareable-display-dark"
      style={{
        width: 1500,
        minHeight: 960,
        display: "flex",
        color: "white",
        overflow: "hidden",
        background: CARD_BACKGROUND,
      }}
    >
      <BrandRail />
      <div
        style={{
          flex: 1,
          minWidth: 0,
          padding: "22px 24px 20px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div className="grid grid-cols-[2.15fr_1fr] gap-3.5">
          <HeaderCard
            player={isCareer ? withMostGamesTeam(player, data.seasons) : player}
            biometrics={data.biometrics}
            isCareer={isCareer}
          />
          {isCareer ? (
            <ImpactTrendCardCompact
              trend={data.impactTrend}
              seasons={data.seasons}
              role={player.role}
              onIceRating={onIceRating}
            />
          ) : (
            <WarPercentileCardCompact
              role={player.role}
              onIceRating={onIceRating}
              warPercentile={player.impactPercentile}
            />
          )}
        </div>

        <div style={{ flex: 1, display: "flex", gap: 14 }}>
          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            <StatsRow stats={data.stats} />
            <div
              className={`grid gap-3.5 ${isGoalie ? "min-h-[360px] grid-cols-3" : "grid-cols-2"}`}
            >
              <div className={isGoalie || showUsage ? "" : "col-span-2"}>
                <PlayerTendenciesCard
                  tendencies={data.tendencies}
                  shotMix={data.shotMix}
                  bar={isGoalie}
                  shotMap={isGoalie ? data.shotMap : null}
                  showInfo={false}
                  forceDark
                  shareable
                  wide={!isGoalie && !showUsage}
                />
              </div>
              {showUsage && (
                <PwhlUsageCard
                  usage={data.usage}
                  shotLocations={data.shotLocations}
                  showInfo={false}
                  forceDark
                  shareable
                />
              )}
              <PlayerQualityCard
                title={isGoalie ? "Goaltending Quality" : "Offensive Quality"}
                icon={Target}
                stats={
                  isGoalie ? data.quality.goaltending : data.quality.offensive
                }
                type={isGoalie ? "shotStopping" : "offensive"}
                compact={isGoalie}
                showInfo={false}
                forceDark
                shareable
              />
              <PlayerQualityCard
                title={isGoalie ? "Shots Faced" : "Defensive Quality"}
                icon={Shield}
                stats={
                  isGoalie
                    ? data.quality.shotsFaced
                    : withQualityCaveats(data.quality.defensive)
                }
                type={isGoalie ? "workload" : "defensive"}
                compact={isGoalie}
                showInfo={false}
                forceDark
                shareable
              />
            </div>
            {isGoalie && (similar.length > 0 || data.nhlComparable) && (
              <SimilarRow
                players={similar.slice(0, 4)}
                isCareer={isCareer}
                nhlComparable={data.nhlComparable}
              />
            )}
          </div>
          {!isGoalie && (similar.length > 0 || data.nhlComparable) && (
            <SimilarColumn
              players={similar.slice(0, 4)}
              isCareer={isCareer}
              nhlComparable={data.nhlComparable}
            />
          )}
        </div>

        <div className="text-center text-2xl font-bold text-white/80">
          Data from HockeyTech and thepwhl.com
        </div>
      </div>
    </div>
  );
};

const SharePanel = ({ icon: Icon, title, subtitle, children }) => (
  <div className="liquid-glass-strong flex min-w-0 flex-col rounded-[28px] px-6 py-5">
    <div className="mb-3 flex items-center gap-3">
      <Icon className="h-8 w-8 shrink-0 text-vivid-violet" />
      <div className="min-w-0">
        <h3 className="shareable-icon-label text-3xl font-bold text-vivid-violet">
          {title}
        </h3>
        {subtitle && (
          <div
            className="text-[17px] font-medium text-gray-400"
            data-export-nudge={4}
          >
            {subtitle}
          </div>
        )}
      </div>
    </div>
    {children}
  </div>
);

const ProjectionTile = ({ pwhle }) => (
  <div className="liquid-glass-strong flex flex-col items-center justify-center rounded-[28px] px-6 py-5 text-center">
    <div
      className="text-[1.6rem] font-bold text-gray-300"
      data-export-nudge={12}
    >
      PWHLe
    </div>
    <div
      className="-my-1.5 text-[6.5rem] font-extrabold leading-none tabular-nums text-vivid-violet"
      data-export-nudge={46}
    >
      {pwhle ? percent(pwhle.value) : "–"}
    </div>
    {pwhle?.low != null && pwhle?.high != null && (
      <div
        className="text-[1.35rem] font-semibold text-gray-300"
        data-export-nudge={10}
      >
        Range {percent(pwhle.low)}–{percent(pwhle.high)}
      </div>
    )}
    {pwhle && (
      <div className="text-[1.15rem] text-gray-400" data-export-nudge={8}>
        {pwhle.ncaaTeam} · {seasonLabel(pwhle.ncaaSeason)}
      </div>
    )}
  </div>
);

const RookieComp = ({ comp }) => (
  <div className="flex min-w-0 items-center gap-4">
    <Headshot
      src={exportable(comp.headshot)}
      name={comp.name}
      size="h-[92px] w-[92px]"
      forceDark
    />
    <div className="min-w-0">
      <div className="text-[22px] font-bold leading-tight text-white">
        {comp.name}
      </div>
      <div
        className="flex min-w-0 whitespace-nowrap text-[17px] text-gray-400"
        data-export-nudge={4}
      >
        <span className="truncate">{comp.ncaaTeam}</span>
        <span className="shrink-0">
          &nbsp;· {shortSeasonLabel(comp.ncaaSeason)}
        </span>
      </div>
      <div
        className="text-[15px] font-semibold text-gray-500"
        data-export-nudge={4}
      >
        {percent(comp.similarity)}% match
        {comp.peakSeason && ` · ${shortSeasonLabel(comp.peakSeason)} peak`}
      </div>
    </div>
    <div
      className="ml-2 shrink-0 text-[42px] font-extrabold leading-none tabular-nums text-vivid-violet"
      data-export-nudge={10}
    >
      {percent(comp.peakImpact)}
    </div>
  </div>
);

export const PwhlRookieShareCard = ({ data }) => {
  const { player } = data;
  const isGoalie = player.position === "G";
  const goalieProfile = isGoalieProfile(data.collegeProfile);
  return (
    <div
      className="shareable-display-dark"
      style={{
        width: 1500,
        display: "flex",
        color: "white",
        overflow: "hidden",
        background: CARD_BACKGROUND,
      }}
    >
      <BrandRail />
      <div
        style={{
          flex: 1,
          minWidth: 0,
          padding: "22px 24px 20px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div className="grid grid-cols-[2.15fr_1fr] gap-3.5">
          <HeaderCard
            player={player}
            biometrics={{ height: player.height }}
            isCareer={false}
          />
          <ProjectionTile pwhle={data.pwhle} />
        </div>
        <div className="grid grid-cols-2 gap-3.5">
          {data.collegeProfile && (
            <SharePanel
              icon={goalieProfile ? Shield : PieChart}
              title={goalieProfile ? "College Crease" : "College Production"}
              subtitle={collegeProfileSubtitle(data.collegeProfile)}
            >
              {goalieProfile ? (
                <GoalieBoxScore profile={data.collegeProfile} size="share" />
              ) : (
                <TeamShareTable
                  shares={data.collegeProfile.teamShare}
                  roster={data.collegeProfile.teamRoster}
                  team={data.collegeProfile.team}
                  size="share"
                />
              )}
              <div
                className="mt-3 text-[15px] text-gray-400"
                data-export-nudge={4}
              >
                {goalieProfile
                  ? goalieLegend(player.position)
                  : shareLegend(player.position)}
              </div>
            </SharePanel>
          )}
          {data.development?.length > 0 && (
            <SharePanel
              icon={TrendingUp}
              title="College Development"
              subtitle={developmentSubtitle(isGoalie)}
            >
              <div className="flex flex-1 items-center">
                <DevelopmentChart
                  points={data.development}
                  isGoalie={isGoalie}
                  forceDark
                />
              </div>
            </SharePanel>
          )}
        </div>
        {data.comps?.length > 0 && (
          <SharePanel icon={Users} title="PWHL Comps">
            <div className="grid grid-cols-3 gap-6">
              {data.comps.map((comp) => (
                <RookieComp key={comp.playerId} comp={comp} />
              ))}
            </div>
          </SharePanel>
        )}
        <div className="text-center text-2xl font-bold text-white/80">
          Data from thepwhl.com and College Hockey News
        </div>
      </div>
    </div>
  );
};

export const shareFileName = (data, isCareer) => {
  const slug = data.player.name.replace(/\s+/g, "-").toLowerCase();
  if (data.rookie) return `pwhl-${slug}-rookie`;
  return `pwhl-${slug}-${isCareer ? "career" : data.player.season}`;
};
