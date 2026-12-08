import { Link } from "react-router-dom";
import { ArrowRight, Sprout } from "lucide-react";
import { getOrdinal } from "utils/ordinal";

export const FarmSystemLink = ({ team, system }) => (
  <Link
    to={`/teams/prospects?team=${encodeURIComponent(team)}`}
    className="group mt-4 flex items-center justify-between gap-3 rounded-2xl bg-white/[0.06] px-3.5 py-2.5 transition hover:bg-white/[0.1] light:bg-slate-900/[0.05] light:hover:bg-slate-900/[0.09]"
  >
    <span className="flex min-w-0 items-center gap-2.5">
      <Sprout className="h-5 w-5 shrink-0 text-lime-400 light:text-lime-600" />
      <span className="min-w-0">
        <span className="block text-sm font-bold leading-tight text-white light:text-gray-900">
          Farm System
        </span>
        {system.topProspect?.name && (
          <span className="block truncate text-xs font-medium text-gray-500">
            Top prospect {system.topProspect.name}
          </span>
        )}
      </span>
    </span>
    <span className="flex shrink-0 items-center gap-1.5 text-sm font-extrabold tabular-nums text-lime-300 light:text-lime-700">
      {getOrdinal(system.systemRank)}
      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
    </span>
  </Link>
);
