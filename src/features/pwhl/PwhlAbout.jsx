import { useEffect } from "react";
import {
  Database,
  Gauge,
  Hand,
  History,
  Percent,
  Target,
  Users,
} from "lucide-react";
import { PwhlLayout, PwhlPanel } from "features/pwhl/components/PwhlLayout";

const Paragraph = ({ children }) => (
  <p className="leading-relaxed text-gray-300 light:text-gray-700">
    {children}
  </p>
);

const Prose = ({ children }) => (
  <div className="max-w-3xl space-y-3">{children}</div>
);

const TermList = ({ terms }) => (
  <dl className="mt-5 grid gap-x-8 gap-y-4 md:grid-cols-2">
    {terms.map(({ term, definition }) => (
      <div key={term}>
        <dt className="font-semibold text-white light:text-gray-900">{term}</dt>
        <dd className="mt-1 text-sm leading-relaxed text-gray-400 light:text-gray-600">
          {definition}
        </dd>
      </div>
    ))}
  </dl>
);

const skaterStats = [
  {
    term: "Impact",
    definition:
      "The overall rating, from 0 to 100. It blends production, offense, defense, hard minutes, Tilt and Shift Value Added, and ranks the result against players at the same position in the same season.",
  },
  {
    term: "Shift Value Added (SVA)",
    definition:
      "Net shot attempts per 60 minutes a player adds at 5-on-5, given where each shift starts and ends, separated from teammates and opponents. Missed shots aren't logged, so attempts are shots on goal and blocked shots.",
  },
  {
    term: "Tilt",
    definition:
      "How many feet further up the ice the puck sits at 5-on-5 with a player on than with an average skater in their place. The puck's path is estimated from the location of shots, blocks, hits and faceoffs, so it is rougher than the NHL version.",
  },
  {
    term: "Tendencies",
    definition:
      "How a player's events split between shooting, building up play, physical pressure and blocking shots. These describe style, not quality.",
  },
  {
    term: "Shot mix",
    definition:
      "The share of a player's typed shots on goal that are wrist, snap, slap, backhand and tip shots. Shots without a recorded type are left out.",
  },
  {
    term: "Zone entries and exits",
    definition:
      "Estimated from the zones of consecutive events and where each faceoff was taken, using only 5-on-5 seconds when the shift chart shows five skaters a side. The feed logs fewer events than the NHL's, so some transitions are missed and the counts run low.",
  },
  {
    term: "Entries and exits above expected",
    definition:
      "Entries and exits per 60 minutes at 5-on-5, above the average for the player's position. A PWHL season is short, so these are pulled toward average until a player has enough ice time.",
  },
  {
    term: "Entry prevention",
    definition:
      "How rarely opponents enter the zone while the player is on the ice, per 60 minutes at 5-on-5. Fewer entries rank higher.",
  },
];

const goalieImpact = [
  { label: "Save percentage", weight: "30%" },
  { label: "Goals saved above expected, per shot", weight: "25%" },
  { label: "Goals saved above expected, total", weight: "20%" },
  { label: "Goals against per 60", weight: "10%" },
  { label: "Save percentage by danger level", weight: "10%" },
  { label: "Workload", weight: "5%" },
];

const goalieStats = [
  {
    term: "Danger levels",
    definition:
      "Shots on goal split into low, medium and high danger by expected goals: the lowest 70% are low danger, the top 10% are high danger, and the rest are medium.",
  },
  {
    term: "Freezes",
    definition: "A save followed straight away by a faceoff.",
  },
  {
    term: "Rebounds",
    definition: "A save followed within three seconds by another attempt.",
  },
  {
    term: "5-on-5 numbers",
    definition:
      "Goalie and team ice time is split by strength from a replay of each game's penalties and pulled goalies, so goalie 5-on-5 stats are true 5-on-5.",
  },
];

const GoalieImpactWeights = () => (
  <ul className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
    {goalieImpact.map(({ label, weight }) => (
      <li
        key={label}
        className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.04] px-4 py-3 light:bg-slate-900/[0.04]"
      >
        <span className="text-sm text-gray-300 light:text-gray-700">
          {label}
        </span>
        <span className="pwhl-accent-text text-sm font-bold tabular-nums">
          {weight}
        </span>
      </li>
    ))}
  </ul>
);

export const PwhlAbout = () => {
  useEffect(() => {
    document.title = "About the PWHL Stats | Blue Line Breakdown";
  }, []);

  return (
    <PwhlLayout>
      <PwhlPanel title="About the PWHL Stats" icon={Database}>
        <Prose>
          <Paragraph>
            Every number here comes from the same play-by-play, game summaries,
            shift charts and rosters that power the stats pages on thepwhl.com.
            The data is refreshed every morning during the season.
          </Paragraph>
          <Paragraph>
            The PWHL pages use the same formulas as the NHL side of the site, so
            a 90 here means what a 90 means there: better than 90% of players at
            the same position in the same season. The difference is the source.
            The PWHL feed records less than the NHL's, so a few stats are
            estimated and a few are left out.
          </Paragraph>
        </Prose>
      </PwhlPanel>

      <PwhlPanel title="Percentiles and Eligibility" icon={Percent}>
        <Prose>
          <Paragraph>
            Most stats are shown as percentiles from 0 to 100, ranked against
            players at the same position in the same season. Only players with
            enough ice time set the scale: skaters need 5 minutes per team game,
            and goalies need 6 minutes at 5-on-5 per team game. Players below
            the line still get a percentile, measured against that eligible
            group.
          </Paragraph>
          <Paragraph>
            Because everything is ranked within a season, league growth and new
            teams don't inflate or shrink the numbers from year to year.
          </Paragraph>
        </Prose>
      </PwhlPanel>

      <PwhlPanel title="Expected Goals" icon={Target}>
        <Prose>
          <Paragraph>
            Expected goals give the chance that a shot on goal goes in. The
            model is a logistic regression fitted on every PWHL shot on goal
            with a goalie in net. It looks at distance, angle, shot type,
            whether the shot was a rebound or came off the rush, the
            scorekeeper&apos;s quality flag, and the skater advantage.
          </Paragraph>
          <Paragraph>
            Since missed shots aren&apos;t logged, the model works on shots on
            goal rather than all unblocked attempts. Blocked attempts carry no
            expected goals. Shots at an empty net get the league&apos;s
            empty-net scoring rate, and penalty shots are left out.
          </Paragraph>
        </Prose>
      </PwhlPanel>

      <PwhlPanel title="Skaters" icon={Gauge}>
        <Prose>
          <Paragraph>
            Impact uses the same model as the NHL site. Production counts actual
            goals, assists and points. Offense and defense come from the
            player&apos;s own events and from how their team does with them on
            the ice compared with off it. Hard minutes reward penalty-kill time.
          </Paragraph>
          <Paragraph>
            Tilt and Shift Value Added make up 17.5% of the skater rating, split
            evenly. Both pull players with little ice time toward average and
            carry over most of last season&apos;s rating, because a PWHL season
            is short.
          </Paragraph>
        </Prose>
        <TermList terms={skaterStats} />
      </PwhlPanel>

      <PwhlPanel title="Goalies" icon={Hand}>
        <Prose>
          <Paragraph>
            Goalie impact is a weighted score of six parts, ranked against
            goalies in the same season.
          </Paragraph>
        </Prose>
        <GoalieImpactWeights />
        <TermList terms={goalieStats} />
      </PwhlPanel>

      <PwhlPanel title="Careers and the Current Season" icon={History}>
        <Prose>
          <Paragraph>
            Career pages add up totals like games, goals and points. Rates and
            percentiles are averaged over a player&apos;s eligible seasons,
            weighted by ice time, so a full season counts for more than a short
            one.
          </Paragraph>
          <Paragraph>
            A new season stays out of the season menus until every team has
            played 5 games, so early numbers from tiny samples don&apos;t show
            up as a full season. On a player&apos;s impact trend, the current
            season appears once they reach 5 games, or right away if it&apos;s
            their first PWHL season.
          </Paragraph>
          <Paragraph>
            A player&apos;s team on their career page comes from the current
            season&apos;s rosters, so signings and expansion moves show up
            before their first game.
          </Paragraph>
          <Paragraph>
            Until the new season opens, each team page lists its current roster.
            Returning players show their impact from this season and last season
            combined, or from their latest PWHL season if they haven&apos;t
            played yet. Ratings stay combined until every team has played 15
            games. First-year players who played NCAA Division I hockey in
            either of the last two seasons show a PWHLe instead: the impact
            projected from their last college season. It is fitted on earlier
            rookies, using how their college scoring, shooting, blocks and save
            percentage turned into PWHL impact, and refitted with every new
            rookie class. College stats come from College Hockey News.
          </Paragraph>
          <Paragraph>
            Until a first-year player reaches that same game mark, their page
            shows their college seasons, their PWHLe and a PWHL comp: the
            earlier rookie whose last college season looks most like theirs,
            with the impact that rookie posted in their first PWHL season.
          </Paragraph>
        </Prose>
      </PwhlPanel>

      <PwhlPanel title="Similar Players" icon={Users}>
        <Prose>
          <Paragraph>
            Similar players are found with the NHL site&apos;s search. It
            compares style (how a player&apos;s events split), scoring,
            playmaking, physical play, defense, deployment, shot mix, zone
            transitions, height and overall quality, and shows the four closest
            PWHL players at the same position.
          </Paragraph>
          <Paragraph>
            Similar careers compare whole careers: the ice-time weighted
            averages above, plus peak impact and games played. Age is not used
            anywhere in the PWHL search.
          </Paragraph>
          <Paragraph>
            The NHL comparable on each player page is the closest single NHL
            season. Each league is its own context, so every stat is first
            turned into a percentile within its own league and players are
            compared by where they rank among their peers.
          </Paragraph>
        </Prose>
      </PwhlPanel>
    </PwhlLayout>
  );
};
