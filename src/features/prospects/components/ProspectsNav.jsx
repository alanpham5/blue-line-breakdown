import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { AppSelect } from "components/ui/AppSelect";
import { playerUtils } from "utils/playerUtils";

const sortedTeamOptions = (teamCodes, season) =>
  [...new Set(teamCodes)]
    .map((code) => ({
      code,
      name: playerUtils.getFullTeamName(code, season),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

export const ProspectsNav = ({ team, season, teams }) => {
  const navigate = useNavigate();
  const options = sortedTeamOptions(
    [team, ...teams.map((entry) => entry.team)],
    season
  );

  const switchTeam = (nextTeam) => {
    if (nextTeam === team) return;
    navigate(`/teams/prospects?team=${encodeURIComponent(nextTeam)}`);
  };

  return (
    <nav className="liquid-glass-strong relative z-50 mb-6 flex flex-col gap-3 overflow-visible rounded-[32px] p-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-5">
      <Link
        to={`/teams?team=${encodeURIComponent(team)}&season=${season}`}
        className="inline-flex w-fit items-center gap-1.5 px-1 text-sm font-semibold text-gray-400 transition-colors hover:text-gray-200 light:text-slate-500 light:hover:text-slate-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Team
      </Link>
      <label className="block w-full sm:w-72">
        <span className="sr-only">Switch team</span>
        <AppSelect
          placeholder="Switch team"
          value={team}
          onChange={(event) => switchTeam(event.target.value)}
          className="app-field w-full px-4 py-3.5 pr-10 text-base normal-case tracking-normal text-white light:text-gray-900"
        >
          {options.map((option) => (
            <option key={option.code} value={option.code}>
              {option.name}
            </option>
          ))}
        </AppSelect>
      </label>
    </nav>
  );
};
