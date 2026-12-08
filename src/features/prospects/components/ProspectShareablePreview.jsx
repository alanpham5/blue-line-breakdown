import { Sprout } from "lucide-react";
import { playerUtils } from "utils/playerUtils";
import { seasonSpan } from "utils/season";
import { ProspectCard } from "features/prospects/components/ProspectCard";

export const ProspectShareablePreview = ({ prospect, team, season }) => {
  const teamName = playerUtils.getFullTeamName(team, season) || team;
  const teamLogoUrl = playerUtils.getTeamLogoUrl(team, season, "dark");
  return (
    <div
      className="shareable-display-dark shareable-borderless prospect-share-root"
      data-export-scale="2"
      data-export-true-baseline="true"
      style={{
        width: 1200,
        color: "white",
        padding: "22px 24px 20px",
        background:
          "radial-gradient(circle at 16% 0%, rgba(132, 204, 22, 0.09) 0%, rgba(132, 204, 22, 0) 27%), radial-gradient(circle at 94% 20%, rgba(18, 223, 246, 0.07) 0%, rgba(18, 223, 246, 0) 25%), radial-gradient(circle at 50% 100%, rgba(255, 55, 95, 0.05) 0%, rgba(255, 55, 95, 0) 28%), linear-gradient(180deg, #020202 0%, #070708 45%, #0b0b0d 100%)",
      }}
    >
      <div className="mb-3.5 flex items-center justify-between px-1">
        <div className="flex items-center gap-3">
          <img src="/blb-dark.png" alt="" className="h-12 w-12" />
          <div className="text-[1.75rem] font-extrabold text-gray-100">
            Blue Line Breakdown
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xl font-bold text-white">{teamName}</div>
            <div className="flex items-center justify-end gap-1.5 text-sm font-semibold text-lime-300">
              <Sprout className="h-4 w-4" />
              {seasonSpan(season)} Prospects
            </div>
          </div>
          {teamLogoUrl && (
            <img
              src={playerUtils.getCorsWrappedUrl(teamLogoUrl)}
              crossOrigin="anonymous"
              alt=""
              className="team-logo-stroke h-14 w-14 object-contain"
            />
          )}
        </div>
      </div>
      <ProspectCard prospect={prospect} shareable />
      <div className="mt-3.5 text-center text-lg font-bold text-white/60">
        blue-line-breakdown.vercel.app
      </div>
    </div>
  );
};
