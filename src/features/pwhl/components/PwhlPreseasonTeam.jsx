import { Link } from "react-router-dom";
import { Hand, Shield, Users } from "lucide-react";
import {
  careerSpanLabel,
  percent,
  playerPath,
  shortCareerSpanLabel,
} from "features/pwhl/format";
import { PwhlPanel } from "features/pwhl/components/PwhlLayout";
import { Headshot } from "features/pwhl/components/PwhlPlayers";
import { FitText } from "features/pwhl/components/FitText";
import { PwhlTeamHeader } from "features/pwhl/components/PwhlTeamHeader";

const GROUPS = [
  { key: "forwards", title: "Forwards", icon: Users },
  { key: "defenders", title: "Defenders", icon: Shield },
  { key: "goalies", title: "Goalies", icon: Hand },
];

const ratingDetail = (rating) => {
  if (!rating) return "First PWHL season";
  if (rating.kind === "pwhle") return `PWHLe · ${rating.source}`;
  return `Impact · ${shortCareerSpanLabel(rating.firstSeason ?? rating.season, rating.season)}`;
};

const ratingValue = (rating) =>
  rating?.value === null || rating?.value === undefined
    ? "—"
    : percent(rating.value);

const PlayerName = ({ player, season }) => {
  const isProjection = player.rating?.kind === "pwhle";
  const name = (
    <FitText className="text-sm font-semibold text-white light:text-gray-900">
      {player.name}
    </FitText>
  );
  return player.hasPage ? (
    <Link
      to={playerPath(player.playerId, isProjection ? undefined : season)}
      className="block min-w-0 hover:opacity-80"
    >
      {name}
    </Link>
  ) : (
    name
  );
};

const RosterRow = ({ player, team, season }) => (
  <li className="flex items-center gap-3 py-2.5">
    <Headshot
      src={player.headshot}
      name={player.name}
      team={team}
      size="h-11 w-11"
    />
    <div className="min-w-0 flex-1">
      <PlayerName player={player} season={season} />
      <div className="truncate text-xs text-gray-400 light:text-gray-500">
        {ratingDetail(player.rating)}
      </div>
    </div>
    <div
      className={`shrink-0 text-lg font-bold tabular-nums ${
        player.rating?.kind === "pwhle"
          ? "text-gray-300 light:text-gray-600"
          : "pwhl-accent-text"
      }`}
    >
      {ratingValue(player.rating)}
    </div>
  </li>
);

const RosterGroup = ({ title, icon, players, team, season }) => (
  <PwhlPanel title={title} icon={icon}>
    {players.length ? (
      <ul className="divide-y divide-white/10 light:divide-slate-900/10">
        {players.map((player) => (
          <RosterRow
            key={player.playerId}
            player={player}
            team={team}
            season={season}
          />
        ))}
      </ul>
    ) : (
      <p className="text-sm text-gray-400">No one listed yet.</p>
    )}
  </PwhlPanel>
);

export const PwhlPreseasonTeam = ({ data, onSeasonChange }) => (
  <>
    <PwhlTeamHeader data={data} onSeasonChange={onSeasonChange}>
      <p className="mt-3 text-sm text-gray-400 light:text-gray-600">
        Team stats open once every team has played {data.openAfterGames} games.
        {data.combinedSeason &&
          ` Returning players show their ${careerSpanLabel(
            data.combinedSeason.firstSeason,
            data.combinedSeason.season
          )} impact until every team reaches ${data.combinedSeason.untilGames} games, or their latest PWHL impact if they haven't played yet.`}{" "}
        First-year players show their impact this season once they reach{" "}
        {data.openAfterGames} games, and a PWHLe projection from their last NCAA
        season before that.
      </p>
    </PwhlTeamHeader>
    <div className="grid items-start gap-5 lg:grid-cols-3">
      {GROUPS.map(({ key, title, icon }) => (
        <RosterGroup
          key={key}
          title={title}
          icon={icon}
          players={data[key] || []}
          team={data.teamId}
          season={data.season}
        />
      ))}
    </div>
  </>
);
