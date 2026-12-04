const SANTA_HAT_SEASON = 2026;
const DECEMBER = 11;
const NHL_MUG_PREFIX = "https://assets.nhle.com/mugs/nhl/";

export const isSantaHatMonth = (date = new Date()) =>
  date.getMonth() === DECEMBER;

export const showsSantaHat = (headshotUrl, season, date = new Date()) =>
  isSantaHatMonth(date) &&
  season != null &&
  parseInt(season, 10) === SANTA_HAT_SEASON &&
  typeof headshotUrl === "string" &&
  headshotUrl.startsWith(NHL_MUG_PREFIX);
