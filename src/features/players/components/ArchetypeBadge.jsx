import { useId } from "react";
import {
  DoorOpen,
  Gauge,
  Hammer,
  Hand,
  Lock,
  Octagon,
  Rocket,
  Shield,
  Siren,
  Sparkles,
  Target,
} from "lucide-react";
import { GiBrickWall } from "react-icons/gi";
import { LuCircleX } from "react-icons/lu";
import { PiBoxingGlove } from "react-icons/pi";
import { TbZzz } from "react-icons/tb";
import { Tooltip } from "components/ui/Tooltip";

export const archetypeBadgeGroups = [
  {
    label: "All Skaters",
    archetypes: [
      "Lamp Lighter",
      "Magician",
      "Penalty Killer",
      "Zone Breaker",
      "Pickpocket",
      "Safe Hands",
      "Battering Ram",
      "Fisticuffs",
      "Racehorse",
    ],
  },
  {
    label: "Forwards",
    archetypes: ["Net Front"],
  },
  {
    label: "Defensemen",
    archetypes: ["Activator", "Blockaholic"],
  },
  {
    label: "Goalies",
    archetypes: ["Big Save Machine", "Big Wall", "Dead Stop"],
  },
];

const archetypeBadges = {
  "Lamp Lighter": {
    icon: Siren,
    definition:
      "One of the best goal scorers at the position, in the top 10% for goals per game.",
  },
  Magician: {
    icon: Sparkles,
    definition:
      "One of the best playmakers at the position, in the top 10% for assists per game.",
  },
  "Penalty Killer": {
    icon: Shield,
    definition:
      "A trusted penalty killer who plays some of the most short-handed minutes at the position.",
  },
  "Zone Breaker": {
    icon: DoorOpen,
    definition:
      "A strong puck carrier who gets the puck into the offensive zone more than most.",
  },
  Pickpocket: {
    icon: Hand,
    definition:
      "A disruptive defender of the puck who takes it away from opponents more often than most.",
  },
  "Safe Hands": {
    icon: Lock,
    definition: "A reliable puck handler who rarely gives the puck away.",
  },
  "Net Front": {
    icon: Target,
    definition:
      "A forward who shoots from in close, with one of the shortest average shot distances.",
  },
  Activator: {
    icon: Rocket,
    definition:
      "A defender who jumps into the play and shoots from closer to the net than most.",
  },
  Blockaholic: {
    icon: Octagon,
    definition:
      "A fearless defender who regularly gets in front of shots to protect the net.",
  },
  "Battering Ram": {
    icon: Hammer,
    definition:
      "A highly physical player who uses heavy hits to wear down opponents and disrupt plays.",
  },
  Fisticuffs: {
    icon: PiBoxingGlove,
    definition:
      "A willing fighter who is never afraid to drop the gloves and stand up for teammates.",
  },
  Racehorse: {
    icon: Gauge,
    definition:
      "An exceptionally fast skater who can quickly cover open ice and separate from opponents.",
  },
  "Big Save Machine": {
    icon: LuCircleX,
    definition:
      "A goalie who stops an unusually high share of the most dangerous scoring chances.",
  },
  "Big Wall": {
    icon: GiBrickWall,
    definition:
      "A large, dependable goalie who takes up plenty of the net and keeps the puck in play rather than frequently covering it.",
  },
  "Dead Stop": {
    icon: TbZzz,
    definition:
      "A goalie who regularly secures the puck, prevents rebounds, and stops play with a whistle.",
  },
};

export const getArchetypeBadge = (archetype) => {
  const badge = archetypeBadges[archetype];

  return {
    name: archetype,
    icon: badge?.icon || null,
    definition: badge?.definition || "No description available.",
  };
};

export const getArchetypeNames = (archetypes = []) =>
  (archetypes || []).filter((archetype) => archetype in archetypeBadges);

export const ArchetypeBadge = ({ archetype, forceDark = false }) => {
  const tooltipId = useId();
  const { name, icon: Icon, definition } = getArchetypeBadge(archetype);

  return (
    <Tooltip
      id={`archetype-${tooltipId}`}
      position="top"
      width="w-64 max-w-xs"
      forceDark={forceDark}
      content={
        <>
          <h2
            className={`mb-1 inline-flex items-center gap-1.5 font-semibold text-sky-300 ${forceDark ? "" : "light:text-sky-600"}`}
          >
            {Icon && <Icon size={15} className="shrink-0" />} {name}
          </h2>
          <div>{definition}</div>
        </>
      }
    >
      <button
        type="button"
        className={`inline-flex cursor-help items-center gap-1.5 rounded-full bg-white/[0.05] px-2.5 py-1 text-xs text-sky-200 backdrop-blur-sm transition-colors hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/70 sm:text-sm ${forceDark ? "" : "light:bg-sky-100 light:text-sky-800 light:hover:bg-sky-200"}`}
        aria-label={`${name}: ${definition}`}
      >
        {Icon && <Icon size={14} className="shrink-0" />}
        <span className="font-medium">{name}</span>
      </button>
    </Tooltip>
  );
};
