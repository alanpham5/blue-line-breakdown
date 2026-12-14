import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { pwhlApi } from "features/pwhl/api";
import { Headshot } from "features/pwhl/components/PwhlPlayers";
import { localHeadshot } from "features/pwhl/localHeadshots";

const MIN_IMPACT = 95;
const HEADSHOT_COUNT = 3;
const POSITIONS = ["F", "D", "G"];
const TOP_PLAYERS_PER_POSITION = 20;
const HEADSHOT_SIZE = "h-9 w-9 sm:h-12 sm:w-12";

const pickRandom = (items, count) => {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
};

const preloadHeadshot = (player) => {
  const url = localHeadshot(player.name) || player.headshot;
  if (url) new Image().src = url;
};

export const preloadPwhlBanner = async () => {
  const boards = await Promise.all(
    POSITIONS.map((position) =>
      pwhlApi.leaderboard(position, null, TOP_PLAYERS_PER_POSITION)
    )
  );
  const elite = boards
    .flatMap((board) => board.players)
    .filter((player) => player.impactPercentile > MIN_IMPACT);
  elite.forEach(preloadHeadshot);
  return elite;
};

const useEliteHeadshots = () => {
  const [players, setPlayers] = useState(null);
  useEffect(() => {
    let cancelled = false;
    preloadPwhlBanner()
      .catch(() => [])
      .then((elite) => {
        if (!cancelled) setPlayers(pickRandom(elite, HEADSHOT_COUNT));
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return players;
};

const HeadshotStack = ({ players }) => {
  if (players && players.length === 0) return null;
  return (
    <div className="flex shrink-0 -space-x-2.5 sm:-space-x-3">
      {players
        ? players.map((player) => (
            <div
              key={player.playerId}
              className="rounded-full ring-2 ring-[#0b1220] light:ring-white"
            >
              <Headshot
                src={player.headshot}
                name={player.name}
                team={player.team}
                size={HEADSHOT_SIZE}
                santaHat={false}
              />
            </div>
          ))
        : Array.from({ length: HEADSHOT_COUNT }).map((_, index) => (
            <div
              key={index}
              className={`${HEADSHOT_SIZE} animate-pulse rounded-full bg-violet-500/20 ring-2 ring-[#0b1220] light:bg-violet-200 light:ring-white`}
            />
          ))}
    </div>
  );
};

export const PwhlBanner = () => {
  const players = useEliteHeadshots();
  return (
    <Link
      to="/pwhl"
      className="group liquid-glass flex items-center gap-3.5 rounded-[28px] px-4 py-3.5 transition-all duration-300 hover:-translate-y-0.5 sm:gap-5 sm:px-6 sm:py-4"
    >
      <HeadshotStack players={players} />
      <div className="min-w-0 flex-1">
        <span className="mb-1 inline-flex items-center rounded-full bg-[#a78bfa] px-2 py-0.5 text-[0.65rem] font-bold leading-none text-[#1c0a3d] light:bg-[#6d28d9] light:text-white">
          New
        </span>
        <p className="text-[15px] font-bold tracking-display text-white light:text-gray-900 sm:text-lg">
          Now covering the PWHL
        </p>
        <p className="text-xs text-gray-400 light:text-gray-500 sm:text-sm">
          Impact ratings, leaders and team breakdowns
        </p>
      </div>
      <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-violet-300 light:text-violet-600">
        <span className="hidden sm:inline">Explore</span>
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
      </span>
    </Link>
  );
};
