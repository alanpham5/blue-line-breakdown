import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, Loader2, Star } from "lucide-react";
import { TeamPlaystylePanel } from "components/teamProfile/TeamPlaystylePanel";
import {
  TeamPerformancePanel,
  TeamQualityCard,
  TeamSpecialTeamsPanel,
} from "components/teamProfile/TeamProfileSections";
import { pwhlApi } from "features/pwhl/api";
import {
  POSITION_PLURALS,
  percent,
  playerPath,
  rosterPath,
} from "features/pwhl/format";
import {
  PwhlLayout,
  PwhlMessage,
  PwhlPanel,
} from "features/pwhl/components/PwhlLayout";
import { CombinedRatingNote } from "features/pwhl/components/CombinedRatingNote";
import { PlayerTile } from "features/pwhl/components/PwhlPlayers";
import { FitTextGroup } from "features/pwhl/components/FitText";
import { PwhlTeamHeader } from "features/pwhl/components/PwhlTeamHeader";
import { PwhlPreseasonTeam } from "features/pwhl/components/PwhlPreseasonTeam";
import { PwhlSearch } from "features/pwhl/components/PwhlSearch";

const emptyQuality = (id, label) => ({
  id,
  label,
  percentile: 50,
  rank: null,
  teamCount: 0,
  components: [],
});

const TopPlayers = ({ data }) => {
  const groups = [
    ["F", data.topForwards],
    ["D", data.topDefenders],
    ["G", data.topGoalies],
  ];
  return (
    <FitTextGroup className="grid divide-y divide-white/10 light:divide-slate-900/10 md:grid-cols-3 md:divide-y-0">
      {groups.map(([position, players]) => (
        <section
          key={position}
          className="py-4 first:pt-0 last:pb-0 md:px-5 md:py-0 md:first:pl-0 md:last:pr-0"
        >
          <h3 className="mb-1 text-center text-xs font-bold text-gray-400 light:text-gray-500">
            {POSITION_PLURALS[position]}
          </h3>
          <div className="grid auto-cols-fr grid-flow-col gap-1">
            {(players || []).map((player) => (
              <PlayerTile
                key={player.playerId}
                player={player}
                team={data.teamId}
                href={playerPath(player.playerId, data.season)}
                value={percent(player.impactPercentile)}
              />
            ))}
          </div>
        </section>
      ))}
    </FitTextGroup>
  );
};

export const PwhlTeam = () => {
  const { team } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const season = searchParams.get("season");
  const [state, setState] = useState({ data: null, error: "", loading: true });

  useEffect(() => {
    let cancelled = false;
    setState((previous) => ({ ...previous, loading: true, error: "" }));
    pwhlApi
      .team(team, season)
      .then(
        (data) => !cancelled && setState({ data, error: "", loading: false })
      )
      .catch(
        (error) =>
          !cancelled &&
          setState({ data: null, error: error.message, loading: false })
      );
    return () => {
      cancelled = true;
    };
  }, [team, season]);

  const { data, error, loading } = state;

  useEffect(() => {
    document.title = data
      ? `${data.name} | PWHL | Blue Line Breakdown`
      : "PWHL Teams | Blue Line Breakdown";
  }, [data]);

  const quality = (id, label) =>
    data?.quality?.find((item) => item.id === id) || emptyQuality(id, label);

  return (
    <PwhlLayout>
      <PwhlSearch />
      {loading && !data && (
        <div className="flex justify-center py-16">
          <Loader2 className="pwhl-accent-text h-10 w-10 animate-spin" />
        </div>
      )}
      {error && <PwhlMessage tone="error">{error}</PwhlMessage>}

      {data?.preseason && (
        <div
          className={`content-reveal space-y-5 transition-opacity ${loading ? "opacity-60" : ""}`}
        >
          <PwhlPreseasonTeam
            data={data}
            onSeasonChange={(value) => setSearchParams({ season: value })}
          />
        </div>
      )}

      {data && !data.preseason && (
        <div
          className={`content-reveal space-y-5 transition-opacity ${loading ? "opacity-60" : ""}`}
        >
          <div className="grid items-stretch gap-5 lg:grid-cols-[1fr_360px]">
            <PwhlTeamHeader
              data={data}
              onSeasonChange={(value) => setSearchParams({ season: value })}
            />
            <TeamQualityCard {...data.teamQuality} />
          </div>

          {data.identity.length > 0 && (
            <TeamPlaystylePanel identity={data.identity} />
          )}

          <div className="grid items-stretch gap-5 lg:grid-cols-3">
            <TeamPerformancePanel
              type="offense"
              title="Offense"
              quality={quality("offense", "Offense")}
            />
            <TeamPerformancePanel
              type="defense"
              title="Defense"
              quality={quality("defense", "Defense")}
            />
            <TeamSpecialTeamsPanel units={data.specialTeams || []} />
          </div>

          <PwhlPanel
            title="Top Players"
            icon={Star}
            action={
              <Link
                to={rosterPath(data.teamId, data.season)}
                className="pwhl-accent-text inline-flex items-center gap-1 text-sm font-semibold hover:underline"
              >
                Full roster <ArrowRight className="h-4 w-4" />
              </Link>
            }
          >
            <TopPlayers data={data} />
            <CombinedRatingNote combinedSeason={data.combinedSeason} />
          </PwhlPanel>
        </div>
      )}
    </PwhlLayout>
  );
};
