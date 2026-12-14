import fs from "fs";
import path from "path";

const FILE_PATH = path.resolve("src/data/pwhlBannerPlayers.json");
const API_URL = (
  process.env.PWHL_API_URL ||
  "https://blue-line-breakdown-stateless-960084752204.us-west1.run.app"
).replace(/\/$/, "");
const POSITIONS = ["F", "D", "G"];
const TOP_PLAYERS_PER_POSITION = 20;
const MIN_IMPACT = 95;
const REQUEST_TIMEOUT_MS = 300_000;
const ATTEMPTS = 3;

const fetchLeaderboard = async (position) => {
  const url = `${API_URL}/pwhl/leaderboard?position=${position}&limit=${TOP_PLAYERS_PER_POSITION}`;
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
      return await response.json();
    } catch (error) {
      if (attempt >= ATTEMPTS) throw error;
      console.log(`${error.message}; retrying (${attempt}/${ATTEMPTS - 1})`);
    }
  }
};

const bannerPlayer = ({ playerId, name, team, headshot, impactPercentile }) => ({
  playerId,
  name,
  team,
  headshot,
  impactPercentile,
});

const run = async () => {
  const boards = [];
  for (const position of POSITIONS) boards.push(await fetchLeaderboard(position));
  const players = boards
    .flatMap((board) => board.players || [])
    .filter((player) => player.impactPercentile > MIN_IMPACT)
    .sort((a, b) => b.impactPercentile - a.impactPercentile)
    .map(bannerPlayer);
  if (!players.length) {
    console.log("No players above the impact cutoff. Keeping the current list.");
    return;
  }
  fs.writeFileSync(FILE_PATH, `${JSON.stringify(players, null, 2)}\n`);
  console.log(`Wrote ${players.length} banner players to ${FILE_PATH}`);
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
