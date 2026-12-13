import { formatClubName } from "features/prospects/formatClubName";

it.each([
  ["RÃ¶gle BK", "Rögle BK"],
  ["HC Motor ÄŒeskÃ© BudÄ›jovice", "HC Motor České Budějovice"],
  ["Djurgårdens IF / Ã–rebro HK", "Djurgårdens IF / Örebro HK"],
  [
    "BK Mladá Boleslav / BÃ\u00adlÃ\u00ad TygÅ™i Liberec",
    "BK Mladá Boleslav / Bílí Tygři Liberec",
  ],
  ["Ã\u0096stersunds IK", "Östersunds IK"],
])("repairs %s without changing correct characters", (source, expected) => {
  expect(formatClubName(source)).toBe(expected);
  expect(formatClubName(expected)).toBe(expected);
});

it("preserves correctly encoded clubs and handles missing clubs", () => {
  const clubs = "Ässät / Åkers IF / Châteauguay Grenadiers";
  expect(formatClubName(clubs)).toBe(clubs);
  expect(formatClubName(null)).toBeUndefined();
});
