import { Link } from "react-router-dom";
import { GraduationCap, Users } from "lucide-react";
import { CountingStats } from "features/players/components/CountingStats";
import {
  percent,
  playerPath,
  seasonLabel,
  shortSeasonLabel,
} from "features/pwhl/format";
import { PwhlPanel } from "features/pwhl/components/PwhlLayout";
import { PwhlCollegeDevelopment } from "features/pwhl/components/PwhlCollegeDevelopment";
import { PwhlCollegeProfile } from "features/pwhl/components/PwhlCollegeProfile";
import {
  Headshot,
  PwhlPlayerHeader,
} from "features/pwhl/components/PwhlPlayers";

export const SKATER_COLUMNS = [
  ["gamesPlayed", "GP"],
  ["goals", "G"],
  ["assists", "A"],
  ["points", "P"],
  ["shots", "SOG"],
  ["plusMinus", "+/-"],
  ["penaltyMinutes", "PIM"],
  ["blocks", "BLK"],
];
export const GOALIE_COLUMNS = [
  ["gamesPlayed", "GP"],
  ["record", "W-L-T"],
  ["saves", "SV"],
  ["savePct", "SV%"],
  ["goalsAgainstAverage", "GAA"],
];

export const collegeStat = (key, line) => {
  if (key === "record") {
    return [line.wins, line.losses, line.ties]
      .map((value) => value ?? 0)
      .join("-");
  }
  const value = line[key];
  if (value === null || value === undefined) return "–";
  if (key === "savePct") return value.toFixed(3).replace(/^0/, "");
  if (key === "goalsAgainstAverage") return value.toFixed(2);
  if (key === "plusMinus" && value > 0) return `+${value}`;
  return value;
};

const ProjectionCard = ({ pwhle }) => (
  <div className="liquid-glass-strong flex h-full w-full flex-col items-center justify-center gap-1 rounded-[32px] px-6 py-6 text-center">
    <div className="text-lg font-bold text-gray-300 light:text-gray-600">
      PWHLe
    </div>
    <div
      className={`text-7xl font-extrabold tabular-nums tracking-display ${
        pwhle ? "pwhl-accent-text" : "text-gray-500"
      }`}
    >
      {pwhle ? percent(pwhle.value) : "–"}
    </div>
    {pwhle?.low != null && pwhle?.high != null && (
      <div className="text-sm font-semibold text-gray-300 light:text-gray-600">
        Range {percent(pwhle.low)}–{percent(pwhle.high)}
      </div>
    )}
    <p className="text-sm text-gray-400 light:text-gray-500">
      {pwhle
        ? `${pwhle.ncaaTeam} · ${seasonLabel(pwhle.ncaaSeason)}`
        : "No NCAA season"}
    </p>
  </div>
);

const CompCard = ({ comp }) => (
  <Link
    to={playerPath(comp.playerId)}
    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    className="flex items-center gap-3 rounded-3xl px-2.5 py-3 transition hover:bg-white/[0.04] light:hover:bg-slate-900/[0.03] sm:gap-4 sm:p-3"
  >
    <Headshot
      src={comp.headshot}
      name={comp.name}
      size="h-14 w-14 sm:h-16 sm:w-16"
    />
    <div className="min-w-0">
      <div className="truncate text-lg font-bold leading-tight text-white light:text-gray-900">
        {comp.name}
      </div>
      <div className="flex min-w-0 whitespace-nowrap text-[13px] text-gray-400 light:text-gray-500 sm:text-sm">
        <span className="truncate">{comp.ncaaTeam}</span>
        <span className="shrink-0">
          &nbsp;· {shortSeasonLabel(comp.ncaaSeason)}
        </span>
      </div>
      <div className="truncate text-xs font-semibold text-gray-500">
        {percent(comp.similarity)}% match
        {comp.peakSeason && ` · ${shortSeasonLabel(comp.peakSeason)} peak`}
      </div>
    </div>
    <div className="pwhl-accent-text ml-1 shrink-0 text-3xl font-extrabold tabular-nums">
      {percent(comp.peakImpact)}
    </div>
  </Link>
);

const CompPanel = ({ comps }) => (
  <PwhlPanel title="PWHL Comps" icon={Users}>
    <div className="grid grid-cols-1 gap-1 lg:grid-cols-2 lg:gap-x-6 xl:grid-cols-3 xl:gap-3">
      {comps.map((comp) => (
        <CompCard key={comp.playerId} comp={comp} />
      ))}
    </div>
  </PwhlPanel>
);

const CollegeTable = ({ seasons, isGoalie }) => {
  const columns = isGoalie ? GOALIE_COLUMNS : SKATER_COLUMNS;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="text-left text-xs text-gray-400 light:text-gray-500">
            <th className="py-2 pr-3 font-semibold">Season</th>
            <th className="py-2 pr-3 font-semibold">Team</th>
            {columns.map(([key, label]) => (
              <th key={key} className="py-2 pl-3 text-right font-semibold">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.06] light:divide-slate-200">
          {seasons.map((line) => (
            <tr
              key={`${line.season}-${line.team}`}
              className="text-gray-200 light:text-gray-700"
            >
              <td className="py-2.5 pr-3 font-semibold">
                {seasonLabel(line.season)}
              </td>
              <td className="py-2.5 pr-3">{line.team}</td>
              {columns.map(([key]) => (
                <td key={key} className="py-2.5 pl-3 text-right tabular-nums">
                  {collegeStat(key, line)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const CollegePanel = ({ seasons, isGoalie }) => (
  <PwhlPanel title="College Stats" icon={GraduationCap}>
    <CollegeTable seasons={seasons} isGoalie={isGoalie} />
  </PwhlPanel>
);

export const PwhlRookieProfile = ({ data, onShareClick }) => {
  const isGoalie = data.player.position === "G";
  return (
    <div className="space-y-4 sm:space-y-6">
      <section className="space-y-4 sm:space-y-6">
        <div className="flex flex-col gap-4 sm:gap-6 lg:flex-row lg:items-stretch">
          <div className="w-full min-w-0 lg:flex lg:flex-1">
            <PwhlPlayerHeader
              player={data.player}
              biometrics={{ height: data.player.height }}
              onShareClick={onShareClick}
            />
          </div>
          <div className="w-full shrink-0 lg:flex lg:w-96">
            <ProjectionCard pwhle={data.pwhle} />
          </div>
        </div>
        {data.pwhlStats && <CountingStats stats={data.pwhlStats} />}
      </section>
      <section className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
        {data.collegeProfile && (
          <PwhlCollegeProfile
            profile={data.collegeProfile}
            position={data.player.position}
          />
        )}
        {data.development?.length > 0 && (
          <PwhlCollegeDevelopment
            points={data.development}
            isGoalie={isGoalie}
          />
        )}
      </section>
      {data.comps?.length > 0 && <CompPanel comps={data.comps} />}
      {data.college?.length > 0 && (
        <CollegePanel seasons={data.college} isGoalie={isGoalie} />
      )}
    </div>
  );
};
