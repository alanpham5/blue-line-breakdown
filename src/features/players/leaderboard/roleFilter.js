const SEPARATOR = ",";

export const roleOptions = (players) =>
  [...new Set(players.map((player) => player.role).filter(Boolean))].sort();

export const rolesFromParam = (param, options) =>
  (param || "").split(SEPARATOR).filter((role) => options.includes(role));

export const rolesToParam = (roles) =>
  roles.length > 0 ? roles.join(SEPARATOR) : null;

export const playersWithRoles = (players, roles) =>
  roles.length > 0
    ? players.filter((player) => roles.includes(player.role))
    : players;

const ROLE_ABBREVIATIONS = { Quarterback: "QB" };

export const shortRole = (role) =>
  ROLE_ABBREVIATIONS[role] || role.replace(/ (Defenseman|Defender)$/, "");
