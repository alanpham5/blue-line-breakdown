import {
  playersWithRoles,
  roleOptions,
  rolesFromParam,
  rolesToParam,
  shortRole,
} from "./roleFilter";

const players = [
  { playerId: 1, role: "Rover" },
  { playerId: 2, role: "Quarterback" },
  { playerId: 3, role: "Rover" },
  { playerId: 4, role: null },
];

test("options list each role once and skip players without one", () => {
  expect(roleOptions(players)).toEqual(["Quarterback", "Rover"]);
});

test("several roles can be included at once", () => {
  const ids = (roles) =>
    playersWithRoles(players, roles).map((player) => player.playerId);
  expect(ids(["Rover"])).toEqual([1, 3]);
  expect(ids(["Rover", "Quarterback"])).toEqual([1, 2, 3]);
  expect(ids([])).toEqual([1, 2, 3, 4]);
});

test("the URL keeps the chosen roles and ignores ones not on offer", () => {
  const options = roleOptions(players);
  const param = rolesToParam(["Rover", "Quarterback"]);
  expect(rolesFromParam(param, options)).toEqual(["Rover", "Quarterback"]);
  expect(rolesFromParam("Sniper,Rover", options)).toEqual(["Rover"]);
  expect(rolesFromParam(null, options)).toEqual([]);
  expect(rolesToParam([])).toBeNull();
});

test("the column drops the position suffix and abbreviates quarterback", () => {
  expect(shortRole("Two-Way Defenseman")).toBe("Two-Way");
  expect(shortRole("Shutdown Defender")).toBe("Shutdown");
  expect(shortRole("Quarterback")).toBe("QB");
  expect(shortRole("Rover")).toBe("Rover");
  expect(shortRole("Two-Way Forward")).toBe("Two-Way Forward");
});
