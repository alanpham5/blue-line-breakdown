import { useEffect } from "react";
import {
  Activity,
  ArrowRightLeft,
  Gauge,
  MoveUpRight,
  Percent,
  PieChart,
  Tags,
  Target,
  Users,
} from "lucide-react";
import {
  archetypeBadgeGroups,
  getArchetypeBadge,
} from "features/players/components/ArchetypeBadge";
import { tendencyTitleColor } from "features/players/components/tendencyTitleColors";
import { getPercentileColor } from "utils/percentileColor";

const accents = {
  sky: { text: "text-sky-300 light:text-sky-600" },
  violet: {
    text: "text-violet-300 light:text-violet-600",
    fill: "bg-violet-400 light:bg-violet-500",
  },
  cyan: {
    text: "text-cyan-300 light:text-cyan-600",
    fill: "bg-cyan-400 light:bg-cyan-500",
  },
  rose: {
    text: "text-rose-400 light:text-rose-600",
    fill: "bg-rose-400 light:bg-rose-500",
  },
  emerald: { text: "text-emerald-300 light:text-emerald-600" },
  amber: { text: "text-amber-300 light:text-amber-600" },
};

const influenceLevels = [
  { level: 3, label: "Major" },
  { level: 2, label: "Moderate" },
  { level: 1, label: "Minor" },
];

const influenceBarHeights = ["h-1.5", "h-2.5", "h-3.5"];

const sections = [
  { id: "impact", label: "Impact Rating" },
  { id: "shift-value-added", label: "Shift Value Added" },
  { id: "tilt", label: "Tilt" },
  { id: "archetypes", label: "Archetypes" },
  { id: "tendencies", label: "Tendencies" },
  { id: "skater-quality", label: "Skater Quality" },
  { id: "goalie-quality", label: "Goalie Quality" },
  { id: "edge", label: "NHL EDGE" },
  { id: "similar", label: "Similar Players" },
];

const percentileMarkers = [
  { value: 10, label: "Bottom tier" },
  { value: 50, label: "League median" },
  { value: 90, label: "Top 10%" },
];

const impactFactors = [
  {
    title: "Production",
    accent: "emerald",
    body: "What ends up on the scoresheet. Actual totals count, so a truly huge season stands apart from a very good one.",
    inputs: ["Goals", "Assists", "Points", "Points Per Game", "Games Played"],
  },
  {
    title: "Offense",
    accent: "cyan",
    body: "How a player drives offense beyond their own points, and how the team attacks with them on the ice.",
    inputs: [
      "Chance Creation",
      "Shot Involvement",
      "Shooting and Finishing",
      "Dangerous Chances",
      "Penalties Drawn",
      "Zone Entries",
      "On-Ice Attack",
    ],
  },
  {
    title: "Defense",
    accent: "rose",
    body: "What the player does without the puck, and how much the other team gets while they're out there.",
    inputs: [
      "D-Zone Exits",
      "Takeaways",
      "Shot Blocking",
      "Own-Zone Giveaways",
      "Chances Against",
      "Goals Against",
      "On-Ice vs. Off-Ice Results",
    ],
  },
  {
    title: "Hard Minutes",
    accent: "amber",
    body: "Some jobs are tougher than the stats show, so players trusted with them earn extra credit.",
    inputs: ["Defensive Zone Starts", "Penalty Kill Time"],
  },
];

const archetypeCriteria = {
  "Lamp Lighter": "Goals ≥ 80th",
  Magician: "Assists or setup xG ≥ 80th",
  "200-Foot Player": "Offense and defense scores ≥ 70",
  Quarterback: "Assists or setup xG ≥ 80th",
  "Big Shot": "Goals ≥ 80th",
  "Stay at Home": "Corsi % ≤ 25th",
  Blockaholic: "Blocks per shot attempt against ≥ 80th",
  "Battering Ram": "Hits per 60 defending min ≥ 80th",
  Fisticuffs: "Major penalties ≥ 90th",
  Racehorse: "Top speed + 20 mph bursts ≥ 80th",
  "Big Save Machine": "High-danger saves ≥ 80th",
  "Big Wall": "Height and Sv% ≥ 75th, few freezes",
  "Dead Stop": "Freeze rate ≥ 80th",
  Workhorse: "Shots faced ≥ 85th",
};

const skaterTendencies = [
  {
    label: "Shoot",
    components: [{ label: "Individual shot attempts per 60", influence: 3 }],
  },
  {
    label: "Offensive Buildup",
    components: [
      { label: "Primary assists per 60", influence: 3 },
      { label: "Secondary assists per 60", influence: 2 },
      { label: "Teammate shot involvement per 60", influence: 2 },
      { label: "Relative on-ice xGF per 60", influence: 2 },
    ],
  },
  {
    label: "Physical Pressure",
    components: [
      { label: "Hits per 60 defending minutes", influence: 3 },
      { label: "Penalties drawn per 60", influence: 2 },
      { label: "Takeaways per 60 defending minutes", influence: 1 },
    ],
  },
  {
    label: "Shot Blocking",
    components: [
      { label: "Blocks per on-ice shot attempt against", influence: 3 },
    ],
  },
];

const goalieTendencies = [
  {
    label: "Puck Freeze",
    body: "Shots covered for a whistle",
  },
  { label: "Rebounds", body: "Shots that become rebounds" },
];

const offensiveQuality = [
  {
    label: "Chance Creation",
    components: [
      { label: "Primary assists per 60", influence: 3 },
      { label: "Created xG per 60", influence: 2 },
      { label: "Relative on-ice xGF per 60", influence: 2 },
      { label: "Rebound-created xG per 60", influence: 1 },
    ],
  },
  {
    label: "Positioning",
    components: [
      { label: "High-danger xG per 60", influence: 3 },
      { label: "High-danger shots per 60", influence: 2 },
      { label: "Rebounds per 60", influence: 2 },
      { label: "Dangerous-chance share", influence: 2 },
    ],
  },
  {
    label: "Finishing",
    components: [
      { label: "Goals above expected per 60", influence: 3 },
      { label: "Goals-to-xG efficiency", influence: 2 },
      { label: "Unblocked shooting %", influence: 1 },
      { label: "High-danger conversion", influence: 1 },
    ],
  },
  {
    label: "pOZ Entries Added",
    components: [
      {
        label:
          "Proxied 5-on-5 entries per 60: the first event in the offensive zone after play was outside it, counted only when it is the entering team's own shot attempt or takeaway, or a takeaway that set it up",
        influence: 3,
      },
      {
        label:
          "Minus the entries a same-position player would make from the same shift starts: the faceoff zone, or where play was and who had it when the player jumped on, and the time since",
        influence: 3,
      },
    ],
  },
];

const defensiveQuality = [
  {
    label: "Takeaways",
    components: [
      { label: "Takeaways per 60", influence: 3 },
      { label: "Takeaway-to-giveaway balance", influence: 2 },
      { label: "Fewer giveaways per 60", influence: 1 },
      { label: "Fewer D-zone giveaways per 60", influence: 1 },
    ],
  },
  {
    label: "Chance Suppression",
    components: [
      { label: "Fewer xGA per 60", influence: 3 },
      { label: "Fewer high-danger xGA per 60", influence: 2 },
      { label: "Relative on-ice xGA per 60", influence: 2 },
      { label: "Fewer shot attempts against per 60", influence: 1 },
    ],
  },
  {
    label: "pDZ Entries Prevented",
    components: [
      {
        label:
          "Fewer proxied 5-on-5 opponent entries into the defensive zone per 60 while on the ice",
        influence: 3,
      },
      {
        label:
          "Compared with what a same-position player would allow from the same shift starts",
        influence: 3,
      },
    ],
  },
  {
    label: "pDZ Exits Added",
    components: [
      {
        label:
          "Proxied 5-on-5 exits per 60: the first event out of the defensive zone, counted only when the last event in the zone shows the opponent had the puck (its shot attempt, takeaway, faceoff win or giveaway, or the defender's takeaway)",
        influence: 3,
      },
      {
        label:
          "Minus the exits a same-position player would make from the same shift starts",
        influence: 3,
      },
    ],
  },
];

const goaltendingQuality = [
  ["Save Percentage", "Adjusted for sample size"],
  ["Goals Against / 60", "Lower is better"],
  ["Goals Saved Above Expected", "Expected goals minus goals allowed, per 60"],
];

const shotsFacedQuality = [
  ["Low Danger Saves", "Sv% on low-danger shots"],
  ["Medium Danger Saves", "Sv% on medium-danger shots"],
  ["High Danger Saves", "Sv% on high-danger shots"],
];

const edgeMetrics = [
  ["Top Skating Speed", "mph", "Season max"],
  ["Bursts (20+ mph)", "Per 60", "All-situations ice time"],
  ["Top Shot Speed", "mph", "Season max"],
  ["Distance Skated", "mi per 60", "All-situations ice time"],
  ["Max Game Distance", "mi", "Single-game max"],
  ["Offensive Zone Time", "%", "Share of on-ice time"],
];

const shiftValueSteps = [
  [
    "Start in your own end",
    "Get the puck out. Handing the next group play outside your zone makes up the ground you started behind; leaving it still pinned there, or being on for a goal against, costs you.",
  ],
  [
    "Start outside the offensive zone",
    "Get it in. Changing with your team set up in the offensive zone earns credit; handing the next group a defensive-zone faceoff takes it away.",
  ],
  [
    "Start in the offensive zone",
    "Stay there and do as much damage as possible. The start is already worth something, so the shift only pays off if your team keeps it in and outshoots the other side.",
  ],
];

const similarityFacts = [
  ["Score", "0–100 match in style and calibre"],
  [
    "Compared on",
    "Style, scoring, shot types, physical play, defense, zone entries and exits, usage, and impact",
  ],
  ["Season filter", "Limits matches to one year"],
];

const SectionCard = ({ id, icon: Icon, accent, title, subtitle, children }) => (
  <section
    id={id}
    aria-labelledby={`${id}-title`}
    className="liquid-glass-strong liquid-glass-animate scroll-mt-24 rounded-[32px] p-5 sm:p-7"
  >
    <div className="mb-5 flex items-start gap-2.5 sm:mb-6">
      <Icon className={`mt-0.5 h-6 w-6 shrink-0 ${accents[accent].text}`} />
      <div className="min-w-0">
        <h2
          id={`${id}-title`}
          className={`text-xl font-bold tracking-display sm:text-2xl ${accents[accent].text}`}
        >
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-sm leading-relaxed text-gray-400 light:text-gray-500 sm:text-base">
            {subtitle}
          </p>
        )}
      </div>
    </div>
    <div className="space-y-5">{children}</div>
  </section>
);

const GroupLabel = ({ children, className = "mb-2.5" }) => (
  <h3
    className={`${className} text-sm font-semibold text-gray-500 light:text-gray-500`}
  >
    {children}
  </h3>
);

const InsetCard = ({ children, className = "" }) => (
  <div
    className={`rounded-2xl border border-white/[0.05] bg-white/[0.025] p-4 light:border-slate-200 light:bg-white/55 ${className}`}
  >
    {children}
  </div>
);

const InfluenceMeter = ({ influence, accent }) => (
  <span className="flex h-3.5 shrink-0 items-end gap-[3px]" aria-hidden="true">
    {influenceBarHeights.map((height, index) => (
      <span
        key={height}
        className={`w-1.5 rounded-full ${height} ${
          index < influence
            ? accents[accent].fill
            : "bg-white/10 light:bg-slate-900/10"
        }`}
      />
    ))}
  </span>
);

const InfluenceLegend = ({ accent }) => (
  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-gray-400 light:text-gray-500">
    <span className="font-semibold text-gray-500">Influence</span>
    {influenceLevels.map(({ level, label }) => (
      <span key={level} className="inline-flex items-center gap-1.5">
        <InfluenceMeter influence={level} accent={accent} />
        {label}
      </span>
    ))}
  </div>
);

const InfluenceBreakdown = ({ components, accent }) => (
  <ul className="divide-y divide-white/[0.06] light:divide-slate-200">
    {components.map(({ label, influence }) => (
      <li
        key={label}
        className="flex items-center justify-between gap-3 py-2 text-sm first:pt-0 last:pb-0"
      >
        <span className="min-w-0 text-gray-300 light:text-gray-700">
          {label}
        </span>
        <InfluenceMeter influence={influence} accent={accent} />
        <span className="sr-only">
          {influenceLevels.find(({ level }) => level === influence).label}{" "}
          influence
        </span>
      </li>
    ))}
  </ul>
);

const QualityGroup = ({ title, items, accent }) => (
  <div>
    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <GroupLabel className="">{title}</GroupLabel>
      <InfluenceLegend accent={accent} />
    </div>
    <div className="grid gap-3 md:grid-cols-3">
      {items.map(({ label, components }) => (
        <InsetCard key={label}>
          <h4 className={`mb-3 font-semibold ${accents[accent].text}`}>
            {label}
          </h4>
          <InfluenceBreakdown components={components} accent={accent} />
        </InsetCard>
      ))}
    </div>
  </div>
);

const DefinitionGrid = ({ items, accent }) => (
  <div className="grid gap-3 sm:grid-cols-3">
    {items.map(([label, body]) => (
      <InsetCard key={label} className="!p-3.5">
        <h4 className={`text-sm font-semibold ${accents[accent].text}`}>
          {label}
        </h4>
        <p className="text-sm text-gray-400 light:text-gray-600">{body}</p>
      </InsetCard>
    ))}
  </div>
);

const PercentileScale = () => (
  <div className="px-1 pb-9 pt-1" aria-hidden="true">
    <div className="relative">
      <div
        className="h-2.5 rounded-full"
        style={{
          background: `linear-gradient(to right, ${[0, 25, 50, 75, 100]
            .map(getPercentileColor)
            .join(", ")})`,
        }}
      />
      {percentileMarkers.map(({ value, label }) => (
        <div
          key={value}
          className="absolute top-0 flex -translate-x-1/2 flex-col items-center"
          style={{ left: `${value}%` }}
        >
          <div className="h-2.5 w-0.5 bg-white/80 light:bg-slate-900/70" />
          <span className="mt-1.5 text-sm font-bold tabular-nums text-white light:text-gray-900">
            {value}
          </span>
          <span className="whitespace-nowrap text-[0.68rem] text-gray-400 light:text-gray-500">
            {label}
          </span>
        </div>
      ))}
    </div>
  </div>
);

const ImpactFactorCard = ({ title, accent, body, inputs }) => (
  <InsetCard>
    <h3 className={`text-base font-semibold ${accents[accent].text}`}>
      {title}
    </h3>
    <p className="mt-1 text-sm text-gray-400 light:text-gray-600">{body}</p>
    <ul className="mt-3 flex flex-wrap gap-1.5">
      {inputs.map((input) => (
        <li
          key={input}
          className="rounded-full bg-white/[0.05] px-2.5 py-1 text-xs font-medium text-gray-300 light:bg-slate-900/[0.05] light:text-gray-700"
        >
          {input}
        </li>
      ))}
    </ul>
  </InsetCard>
);

const exampleTendencyWedges = [
  { label: "Shoot", color: "#32ade6", share: 30, percentile: 92 },
  { label: "Offensive Buildup", color: "#af52de", share: 25, percentile: 74 },
  { label: "Shot Blocking", color: "#34c759", share: 20, percentile: 48 },
  { label: "Physical Pressure", color: "#ffcc00", share: 25, percentile: 63 },
];

const DIAGRAM_CENTER = 110;
const DIAGRAM_RADIUS = 92;

const polarPoint = (radius, angle) => {
  const radians = (angle * Math.PI) / 180;
  return {
    x: DIAGRAM_CENTER + radius * Math.sin(radians),
    y: DIAGRAM_CENTER - radius * Math.cos(radians),
  };
};

const describeArc = (radius, startAngle, endAngle) => {
  const start = polarPoint(radius, startAngle);
  const end = polarPoint(radius, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`;
};

const describeWedge = (radius, startAngle, endAngle) =>
  `M ${DIAGRAM_CENTER} ${DIAGRAM_CENTER} L ${describeArc(radius, startAngle, endAngle).slice(2)} Z`;

const layOutWedges = (wedges) => {
  const firstShare = wedges[0].share;
  let angle = -(firstShare / 100) * 180;
  return wedges.map((wedge) => {
    const startAngle = angle;
    angle += (wedge.share / 100) * 360;
    return {
      ...wedge,
      startAngle,
      endAngle: angle,
      radius: DIAGRAM_RADIUS * (wedge.percentile / 100),
    };
  });
};

const TendencyDiagram = () => {
  const wedges = layOutWedges(exampleTendencyWedges);
  const [highlighted] = wedges;
  const radiusTip = polarPoint(highlighted.radius, 0);
  const annotationRadius = DIAGRAM_RADIUS + 6;
  return (
    <svg
      viewBox="0 0 220 220"
      className="mx-auto w-full max-w-[220px] overflow-visible"
      role="img"
      aria-label="Example tendency chart: slice width shows how often an action happens, slice length shows its percentile"
    >
      <circle
        cx={DIAGRAM_CENTER}
        cy={DIAGRAM_CENTER}
        r={DIAGRAM_RADIUS}
        className="fill-white/[0.04] stroke-white/15 light:fill-slate-100 light:stroke-slate-300"
        strokeWidth="1"
      />
      {wedges.map(({ label, color, radius, startAngle, endAngle }) => (
        <path
          key={label}
          d={describeWedge(radius, startAngle, endAngle)}
          fill={color}
          opacity={label === highlighted.label ? 1 : 0.45}
        />
      ))}
      <path
        d={describeArc(
          annotationRadius,
          highlighted.startAngle,
          highlighted.endAngle
        )}
        fill="none"
        className="stroke-white light:stroke-slate-900"
        strokeWidth="2.5"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <line
        x1={DIAGRAM_CENTER}
        y1={DIAGRAM_CENTER}
        x2={radiusTip.x}
        y2={radiusTip.y}
        className="stroke-white light:stroke-slate-900"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
};

const TendencyLegendRow = ({ swatch, title, body }) => (
  <div className="flex items-center gap-3 text-sm">
    {swatch}
    <span className="font-semibold text-gray-200 light:text-gray-800">
      {title}
    </span>
    <span className="text-gray-400 light:text-gray-600">{body}</span>
  </div>
);

const SectionNav = () => (
  <nav
    aria-label="Metrics sections"
    className="liquid-glass rounded-[28px] p-3 sm:p-4"
  >
    <ul className="flex flex-wrap gap-2">
      {sections.map(({ id, label }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            onClick={(event) => {
              event.preventDefault();
              document
                .getElementById(id)
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="inline-flex rounded-full bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-gray-300 transition-colors hover:bg-white/10 hover:text-white light:bg-slate-900/[0.05] light:text-gray-600 light:hover:bg-slate-900/10 light:hover:text-gray-900 sm:text-sm"
          >
            {label}
          </a>
        </li>
      ))}
    </ul>
  </nav>
);

const useScrollToHashSection = () => {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return undefined;
    const frame = requestAnimationFrame(() =>
      document.getElementById(id)?.scrollIntoView({ block: "start" })
    );
    return () => cancelAnimationFrame(frame);
  }, []);
};

export const MetricsTab = () => {
  useScrollToHashSection();
  return (
    <div className="space-y-5 sm:space-y-6">
      <SectionNav />

      <SectionCard
        id="impact"
        icon={Percent}
        accent="sky"
        title="Impact Rating"
        subtitle="One number for how much a player helped their team over a season."
      >
        <p className="text-sm leading-relaxed text-gray-300 light:text-gray-700 sm:text-base">
          A rating of 90 means the player had a bigger season than 90% of
          players at their position that year. It looks at the whole game, so a
          pure scorer and a shutdown defender can both rate highly for different
          reasons. The other percentiles on the site read the same way.
        </p>
        <PercentileScale />
        <div>
          <GroupLabel>What Goes Into It</GroupLabel>
          <div className="grid gap-3 sm:grid-cols-2">
            {impactFactors.map((factor) => (
              <ImpactFactorCard key={factor.title} {...factor} />
            ))}
          </div>
        </div>
      </SectionCard>

      <SectionCard
        id="shift-value-added"
        icon={ArrowRightLeft}
        accent="emerald"
        title="Shift Value Added (SVA)"
        subtitle="Does a skater leave the ice with their team in a better spot than they found it?"
      >
        <p className="text-sm leading-relaxed text-gray-300 light:text-gray-700 sm:text-base">
          Where a shift starts sets the job. If you start in the D-zone, your
          goal is to get it out of there. If you start outside the O-zone, your
          goal is to get it in the O-zone. And if you're already in the O-zone,
          your goal is to stay there and do as much damage as possible.
        </p>
        <div>
          <GroupLabel>The Job, by Where the Shift Starts</GroupLabel>
          <DefinitionGrid items={shiftValueSteps} accent="emerald" />
        </div>
        <p className="text-sm leading-relaxed text-gray-300 light:text-gray-700 sm:text-base">
          Each 5-on-5 shift is scored as the shot attempts your team wins while
          you are out there, plus how much better the spot you hand to the next
          group is than the one you started in. A spot is worth the shot
          attempts that usually follow it: an offensive-zone faceoff leads to
          about a third of an attempt more for your team over the next 45
          seconds, a faceoff in your own end about a third less. Away from
          faceoffs, the spot is where play was and who had the puck in the last
          few seconds.
        </p>
        <p className="text-sm leading-relaxed text-gray-300 light:text-gray-700 sm:text-base">
          Ten skaters share every shift, so SVA is worked out across all of them
          at once. That separates a skater from their linemates, their defense
          partner and the lines they play against, so playing on a strong team
          or against weak competition does not inflate it. Small samples are
          pulled toward average, and last season's number only counts in
          proportion to how much of this season has been played, so a few weeks
          of games are not drowned out by last year.
        </p>
      </SectionCard>

      <SectionCard
        id="tilt"
        icon={MoveUpRight}
        accent="emerald"
        title="Tilt"
        subtitle="How far up the ice does the puck sit when a skater is on?"
      >
        <p className="text-sm leading-relaxed text-gray-300 light:text-gray-700 sm:text-base">
          SVA counts shot attempts. Tilt counts territory, in feet. A Tilt of +2
          means the puck sits two feet closer to the opponent's net at 5-on-5
          than it would with an average skater out there instead.
        </p>
        <p className="text-sm leading-relaxed text-gray-300 light:text-gray-700 sm:text-base">
          The puck's path is drawn from the location of every faceoff, hit,
          shot, block, giveaway and takeaway. Each shift is scored on where the
          puck was during it, compared with what is normal for the score, plus
          how much better the spot you leave is than the one you started in.
        </p>
        <p className="text-sm leading-relaxed text-gray-300 light:text-gray-700 sm:text-base">
          As with SVA, teammates and opponents are separated out, small samples
          are pulled toward average, and last season's number counts less as
          this season is played. Seasons start in 2009-10, the first with event
          locations. Tilt is not part of the impact rating.
        </p>
      </SectionCard>

      <SectionCard
        id="archetypes"
        icon={Tags}
        accent="sky"
        title="Archetypes"
        subtitle="Percentile thresholds to earn each badge."
      >
        {archetypeBadgeGroups.map(({ label, archetypes }) => (
          <div key={label}>
            <GroupLabel>{label}</GroupLabel>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {archetypes.map((archetype) => {
                const { name, icon: Icon } = getArchetypeBadge(archetype);
                return (
                  <InsetCard key={name} className="!p-3.5">
                    <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-white/[0.05] px-2.5 py-1 text-sm font-medium text-sky-200 light:bg-sky-100 light:text-sky-800">
                      {Icon && <Icon size={14} className="shrink-0" />}
                      {name}
                    </div>
                    <p className="text-sm text-gray-400 light:text-gray-600">
                      {archetypeCriteria[name]}
                    </p>
                  </InsetCard>
                );
              })}
            </div>
          </div>
        ))}
      </SectionCard>

      <SectionCard
        id="tendencies"
        icon={PieChart}
        accent="violet"
        title="Tendencies"
      >
        <div className="grid items-center gap-5 md:grid-cols-[220px_1fr] md:gap-8">
          <TendencyDiagram />
          <div className="space-y-3">
            <TendencyLegendRow
              swatch={
                <span className="h-0 w-6 shrink-0 border-t-[2.5px] border-dashed border-white light:border-slate-900" />
              }
              title="Width"
              body="Share of events that fall into action type (adjusted)"
            />
            <TendencyLegendRow
              swatch={
                <span className="h-0.5 w-6 shrink-0 bg-white light:bg-slate-900" />
              }
              title="Length"
              body="Frequency percentile vs. rest of the league"
            />
          </div>
        </div>

        <div>
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <GroupLabel className="">Skater Actions</GroupLabel>
            <InfluenceLegend accent="violet" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {skaterTendencies.map(({ label, components }) => (
              <InsetCard key={label}>
                <h4
                  className={`mb-3 font-semibold ${tendencyTitleColor(label)}`}
                >
                  {label}
                </h4>
                <InfluenceBreakdown components={components} accent="violet" />
              </InsetCard>
            ))}
          </div>
        </div>

        <div>
          <GroupLabel>Goalie Actions · Per Shot on Goal</GroupLabel>
          <div className="grid gap-3 sm:grid-cols-2">
            {goalieTendencies.map(({ label, body }) => (
              <InsetCard key={label} className="!py-3">
                <h4
                  className={`text-sm font-semibold ${tendencyTitleColor(label)}`}
                >
                  {label}
                </h4>
                <p className="text-sm text-gray-400 light:text-gray-600">
                  {body}
                </p>
              </InsetCard>
            ))}
          </div>
        </div>
      </SectionCard>

      <SectionCard
        id="skater-quality"
        icon={Target}
        accent="cyan"
        title="Offensive & Defensive Quality"
      >
        <p className="text-sm leading-relaxed text-gray-300 light:text-gray-700 sm:text-base">
          A leading p means proxied: the NHL does not record zone entries,
          exits or who carries the puck, so they are read from the order of
          play-by-play events at 5-on-5, back to 2008-09. Added and Prevented
          compare a player per 60 with what a player at the same position
          would get from the same shift starts, so being sent out for
          offensive-zone faceoffs or after the other team is already set up
          does not count for or against them. On the leaderboard they appear as
          pOZEn+, pDZEx+ and pDZEn-, in proxied events per 60 above or below
          expected; fewer than expected is better for pDZEn-.
        </p>
        <QualityGroup
          title="Offensive Quality"
          items={offensiveQuality}
          accent="cyan"
        />
        <QualityGroup
          title="Defensive Quality"
          items={defensiveQuality}
          accent="rose"
        />
      </SectionCard>

      <SectionCard
        id="goalie-quality"
        icon={Activity}
        accent="cyan"
        title="Goaltending Quality & Shots Faced"
      >
        <div>
          <GroupLabel>Goaltending Quality</GroupLabel>
          <DefinitionGrid items={goaltendingQuality} accent="cyan" />
        </div>
        <div>
          <GroupLabel>Shots Faced</GroupLabel>
          <DefinitionGrid items={shotsFacedQuality} accent="rose" />
        </div>
      </SectionCard>

      <SectionCard
        id="edge"
        icon={Gauge}
        accent="emerald"
        title="NHL EDGE"
        subtitle="NHL tracking data. Color shows the league percentile."
      >
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {edgeMetrics.map(([label, unit, body]) => (
            <InsetCard
              key={label}
              className="flex items-center justify-between gap-3 !p-3.5"
            >
              <div className="min-w-0">
                <h4 className="text-sm font-semibold text-emerald-300 light:text-emerald-600">
                  {label}
                </h4>
                <p className="text-sm text-gray-400 light:text-gray-600">
                  {body}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-white/[0.06] px-2 py-0.5 text-xs font-semibold text-gray-400 light:bg-slate-900/[0.06] light:text-gray-500">
                {unit}
              </span>
            </InsetCard>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        id="similar"
        icon={Users}
        accent="amber"
        title="Most Similar Players"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#ffe57e] to-[#ffd037] text-sm font-bold text-[#4f3d00]">
            92
          </div>
          <dl className="grid flex-1 gap-2.5 sm:grid-cols-3">
            {similarityFacts.map(([label, body]) => (
              <div key={label}>
                <dt className="text-sm font-semibold text-amber-300 light:text-amber-600">
                  {label}
                </dt>
                <dd className="text-sm text-gray-400 light:text-gray-600">
                  {body}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </SectionCard>
    </div>
  );
};
