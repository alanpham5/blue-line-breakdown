import { playerUtils } from "utils/playerUtils";
import { showsSantaHat } from "utils/santaHat";

const HAT_STYLE = {
  position: "absolute",
  left: "33.5%",
  top: "6%",
  width: "44%",
  height: "auto",
  maxWidth: "none",
  pointerEvents: "none",
  zIndex: 1,
};

const hasSantaHat = (playerId, team, season) =>
  showsSantaHat(playerUtils.getPlayerHeadshot(playerId, team, season), season);

const SantaHat = ({ playerId, team, season }) => {
  if (!hasSantaHat(playerId, team, season)) return null;
  return (
    <img
      src="/santa-hat.png"
      alt=""
      aria-hidden="true"
      draggable={false}
      style={HAT_STYLE}
    />
  );
};

export const WithSantaHat = ({
  playerId,
  team,
  season,
  className = "",
  children,
}) => {
  if (!hasSantaHat(playerId, team, season)) return children;
  return (
    <span className={`relative isolate inline-flex shrink-0 ${className}`}>
      {children}
      <SantaHat playerId={playerId} team={team} season={season} />
    </span>
  );
};

export default SantaHat;
