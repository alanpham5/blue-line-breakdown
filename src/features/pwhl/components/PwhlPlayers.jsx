import { useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Ruler } from "lucide-react";
import { ShareButton } from "features/pwhl/components/PwhlShareButton";
import { ArchetypeBadge } from "features/players/components/ArchetypeBadge";
import { useTheme } from "providers/ThemeContext";
import { playerUtils } from "utils/playerUtils";
import {
  POSITION_LABELS,
  careerSpanLabel,
  hideBrokenImage,
  percent,
  playerPath,
  seasonLabel,
  teamPath,
} from "features/pwhl/format";
import silhouetteForDark from "features/pwhl/assets/skater-silhouette-light.png";
import silhouetteForLight from "features/pwhl/assets/skater-silhouette-dark.png";
import nhlShield from "features/pwhl/assets/nhl-shield.png";
import sanJoseSeaLion from "features/pwhl/assets/san-jose-sea-lion.jpg";
import { FitText } from "features/pwhl/components/FitText";
import { localHeadshot } from "features/pwhl/localHeadshots";
import { isSantaHatMonth } from "utils/santaHat";

export const TeamLogo = ({ src, name, className = "h-5 w-5" }) =>
  src ? (
    <img
      src={src}
      alt={name}
      onError={hideBrokenImage}
      className={`${className} shrink-0 object-contain`}
    />
  ) : null;

export const Silhouette = ({ name, forceDark = false }) => (
  <>
    <img
      src={silhouetteForDark}
      alt={name}
      className={`h-full w-full object-contain object-bottom ${forceDark ? "" : "light:hidden"}`}
    />
    {!forceDark && (
      <img
        src={silhouetteForLight}
        alt={name}
        className="hidden h-full w-full object-contain object-bottom light:block"
      />
    )}
  </>
);

const SANTA_HAT_STYLE = {
  left: "25%",
  top: "-14%",
  width: "62%",
  maxWidth: "none",
};

const SantaHat = () => (
  <img
    src="/santa-hat.png"
    alt=""
    aria-hidden="true"
    draggable={false}
    className="pointer-events-none absolute z-[1] h-auto"
    style={SANTA_HAT_STYLE}
  />
);

const TEAM_FALLBACK_HEADSHOTS = { SJ: sanJoseSeaLion };

const teamFallbackHeadshot = (team) => TEAM_FALLBACK_HEADSHOTS[team] || null;

const HeadshotFrame = ({
  src,
  name,
  team,
  size,
  ring,
  forceDark,
  santaHat,
}) => {
  const photos = [localHeadshot(name), src].filter(Boolean);
  const [failedCount, setFailedCount] = useState(0);
  const photo = photos[failedCount];
  const hasPhoto = Boolean(photo);
  const fallback = teamFallbackHeadshot(team);
  return (
    <div className={`${size} relative shrink-0`}>
      <div
        className={`h-full w-full overflow-hidden rounded-full bg-gradient-to-b from-violet-500/30 to-violet-950/40 ${
          forceDark ? "" : "light:from-violet-200 light:to-violet-100"
        } ${ring ? "pwhl-accent-ring" : ""}`}
      >
        {hasPhoto ? (
          <img
            key={photo}
            src={photo}
            alt={name}
            onError={() => setFailedCount((count) => count + 1)}
            className="h-full w-full object-cover"
          />
        ) : fallback ? (
          <img
            src={fallback}
            alt={name}
            className="h-full w-full object-cover"
          />
        ) : (
          <Silhouette name={name} forceDark={forceDark} />
        )}
      </div>
      {santaHat && hasPhoto && isSantaHatMonth() && <SantaHat />}
    </div>
  );
};

export const Headshot = ({
  src,
  name,
  team,
  size = "h-16 w-16",
  ring = false,
  forceDark = false,
  santaHat = true,
}) => (
  <HeadshotFrame
    key={`${src || "none"}|${name || ""}`}
    src={src}
    name={name}
    team={team}
    size={size}
    ring={ring}
    forceDark={forceDark}
    santaHat={santaHat}
  />
);

const TeamLink = ({ href, className = "", hoverClassName, children }) =>
  href ? (
    <Link to={href} className={`${className} ${hoverClassName}`}>
      {children}
    </Link>
  ) : (
    <span className={className}>{children}</span>
  );

export const PwhlPlayerHeader = ({
  player,
  biometrics,
  isCareer,
  onShareClick,
}) => {
  const seasonText = isCareer
    ? careerSpanLabel(player.firstSeason, player.lastSeason)
    : seasonLabel(player.season);
  const teamHref =
    player.teamHasPage === false
      ? null
      : teamPath(player.team, isCareer ? undefined : player.season);
  const teamName = player.teamName || player.team;
  return (
    <div className="liquid-glass-strong relative flex h-full w-full overflow-hidden rounded-[32px] px-5 py-6 sm:px-7">
      {onShareClick && (
        <ShareButton
          onClick={onShareClick}
          className="absolute right-4 top-4 z-10"
        />
      )}
      <div
        className={`flex w-full flex-col items-center gap-5 text-center lg:flex-row lg:text-left ${
          onShareClick ? "lg:pr-10" : ""
        }`}
      >
        <div className="relative shrink-0 pb-4 xl:pb-0">
          <Headshot
            src={player.headshot}
            name={player.name}
            team={player.team}
            size="h-28 w-28 lg:h-32 lg:w-32"
            ring
          />
          {player.teamLogo && (
            <TeamLink
              href={teamHref}
              className="absolute bottom-0 left-1/2 flex h-12 w-12 -translate-x-1/2 items-center justify-center xl:hidden"
              hoverClassName="transition-transform hover:scale-105"
            >
              <TeamLogo
                src={player.teamLogo}
                name={teamName}
                className="h-full w-full drop-shadow-md"
              />
            </TeamLink>
          )}
        </div>
        <div className="w-full min-w-0 flex-1 space-y-3">
          <FitText
            as="h2"
            className="text-[2rem] font-bold tracking-display text-white light:text-gray-900 lg:text-[2.2rem]"
          >
            {player.name}
          </FitText>
          <div className="flex flex-wrap items-center justify-center gap-2 text-sm font-semibold text-gray-300 light:text-gray-600 lg:justify-start lg:text-[0.9375rem]">
            {player.team && (
              <TeamLink href={teamHref} hoverClassName="hover:opacity-80">
                {teamName}
              </TeamLink>
            )}
            <span className="text-gray-500">•</span>
            <span>{seasonText}</span>
            <span className="text-gray-500">•</span>
            <span>{POSITION_LABELS[player.position]}</span>
          </div>
          {(biometrics?.height || player.age) && (
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm font-medium text-gray-300 light:text-gray-600 lg:justify-start">
              {biometrics?.height && (
                <span className="inline-flex items-center gap-1.5">
                  <Ruler className="pwhl-accent-text h-4 w-4" />
                  {biometrics.height}
                </span>
              )}
              {player.age && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="pwhl-accent-text h-4 w-4" />
                  Age {player.age}
                </span>
              )}
            </div>
          )}
          {player.archetypes?.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">
              {player.archetypes.map((archetype) => (
                <ArchetypeBadge key={archetype} archetype={archetype} />
              ))}
            </div>
          )}
        </div>
        {player.teamLogo && (
          <TeamLink
            href={teamHref}
            className="hidden shrink-0 xl:block"
            hoverClassName="transition-transform hover:scale-105"
          >
            <TeamLogo
              src={player.teamLogo}
              name={teamName}
              className="h-32 w-32"
            />
          </TeamLink>
        )}
      </div>
    </div>
  );
};

export const PlayerTile = ({
  player,
  href,
  detail,
  value,
  valueLabel = "Impact",
  showLogo = false,
  santaHat = true,
  team = player.team,
}) => (
  <Link
    to={href}
    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    className="group flex min-w-0 flex-col items-center rounded-3xl px-2 py-3 text-center transition hover:-translate-y-1 hover:bg-white/[0.04] light:hover:bg-slate-900/[0.03]"
  >
    <Headshot
      src={player.headshot}
      name={player.name}
      team={team}
      santaHat={santaHat}
    />
    <FitText className="mt-2 w-full text-sm font-semibold text-white light:text-gray-900">
      {player.name}
    </FitText>
    <div className="flex items-center justify-center gap-1 text-xs text-gray-400 light:text-gray-500">
      {showLogo && (
        <TeamLogo
          src={player.teamLogo}
          name={player.team}
          className="h-4 w-4"
        />
      )}
      <span className="truncate">{detail}</span>
    </div>
    {value !== undefined && (
      <div className="mt-auto pt-1 text-xs font-semibold">
        <span className="pwhl-accent-text">{value}</span>
        <span className="text-gray-500"> {valueLabel}</span>
      </div>
    )}
  </Link>
);

export const PlayerTileGrid = ({ children, className = "" }) => (
  <div
    className={`grid grid-cols-2 gap-1 sm:grid-cols-3 md:grid-cols-5 ${className}`}
  >
    {children}
  </div>
);

export const nhlComparableDetail = (comparable) =>
  `${comparable.team} · ${seasonLabel(comparable.season)}`;

export const nhlComparableImages = (comparable, theme = "dark") => ({
  headshot: playerUtils.getPlayerHeadshot(
    comparable.playerId,
    comparable.team,
    comparable.season
  ),
  teamLogo: playerUtils.getTeamLogoUrl(
    comparable.team,
    comparable.season,
    theme
  ),
});

export const ComingFromNhl = ({
  className = "",
  shieldClassName = "h-5",
  textNudge,
  stacked = false,
}) => (
  <div
    className={`flex items-center justify-center gap-1 font-bold ${
      stacked ? "flex-col" : ""
    } ${className}`}
  >
    <span className="whitespace-nowrap" data-export-nudge={textNudge}>
      {stacked ? "Coming From" : "Coming From the"}
    </span>
    <span className="flex items-center gap-1">
      {stacked && <span data-export-nudge={textNudge}>the</span>}
      <img src={nhlShield} alt="NHL" className={`${shieldClassName} w-auto`} />
      <span data-export-nudge={textNudge}>?</span>
    </span>
  </div>
);

const NhlComparableTile = ({ comparable }) => {
  const { actualTheme } = useTheme();
  return (
    <div className="col-span-2 mt-2 min-w-0 rounded-3xl sm:col-span-1 md:-mt-6 bg-violet-500/[0.07] pt-1 light:bg-violet-500/[0.06]">
      <ComingFromNhl className="pwhl-accent-text h-5 text-xs" />
      <PlayerTile
        player={{
          ...comparable,
          ...nhlComparableImages(comparable, actualTheme),
        }}
        href={playerUtils.playerProfilePath(
          comparable.playerId,
          comparable.season
        )}
        detail={nhlComparableDetail(comparable)}
        value={`${percent(comparable.similarity)}%`}
        valueLabel="match"
        showLogo
        santaHat={false}
      />
    </div>
  );
};

export const SimilarPlayers = ({ players, career, nhlComparable }) => (
  <PlayerTileGrid className={nhlComparable ? "md:pt-3" : ""}>
    {players.map((player) => (
      <PlayerTile
        key={`${player.playerId}-${player.season}`}
        player={player}
        href={playerPath(player.playerId, career ? undefined : player.season)}
        detail={
          career
            ? careerSpanLabel(player.firstSeason, player.lastSeason)
            : `${player.team} · ${seasonLabel(player.season)}`
        }
        value={`${percent(player.similarity)}%`}
        valueLabel="match"
        showLogo
      />
    ))}
    {nhlComparable && <NhlComparableTile comparable={nhlComparable} />}
  </PlayerTileGrid>
);

const GOALIE_COLUMNS = [
  ["gamesPlayed", "GP"],
  ["shotsAgainst", "SA"],
  ["saves", "SV"],
  ["savePct", "SV%"],
  ["gaa", "GAA"],
  ["goalsSavedAboveExpected", "GSAx"],
];
const SKATER_COLUMNS = [
  ["gamesPlayed", "GP"],
  ["goals", "G"],
  ["assists", "A"],
  ["points", "P"],
  ["penaltyMinutes", "PIM"],
];

const formatStat = (key, value) => {
  if (value === null || value === undefined) return "–";
  if (key === "savePct") return value.toFixed(3).replace(/^0/, "");
  if (key === "gaa") return value.toFixed(2);
  return value;
};

export const SeasonsTable = ({ seasons, isGoalie, playerId }) => {
  const columns = isGoalie ? GOALIE_COLUMNS : SKATER_COLUMNS;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wider text-gray-400 light:text-gray-500">
            <th className="py-2 pr-3 font-semibold">Season</th>
            <th className="py-2 pr-3 font-semibold">Team</th>
            <th className="py-2 pr-3 text-right font-semibold">Impact</th>
            {columns.map(([key, label]) => (
              <th key={key} className="py-2 pl-3 text-right font-semibold">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.06] light:divide-slate-200">
          {seasons.map((line) => (
            <tr key={line.season} className="text-gray-200 light:text-gray-700">
              <td className="py-2.5 pr-3 font-semibold">
                <Link
                  to={playerPath(playerId, line.season)}
                  className="pwhl-accent-text hover:underline"
                >
                  {seasonLabel(line.season)}
                </Link>
              </td>
              <td className="py-2.5 pr-3">
                <span className="inline-flex items-center gap-2">
                  <TeamLogo src={line.teamLogo} name={line.team} />
                  {line.team}
                </span>
              </td>
              <td className="py-2.5 pr-3 text-right font-semibold">
                {percent(line.impactPercentile)}
              </td>
              {columns.map(([key]) => (
                <td key={key} className="py-2.5 pl-3 text-right tabular-nums">
                  {formatStat(key, line.stats[key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
