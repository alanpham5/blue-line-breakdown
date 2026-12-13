// Some club names contain UTF-8 bytes read as Latin-1 or Windows-1252.
// A combined season can include both a correctly encoded club and a broken one.
const windows1252 = "€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ";
const latinPair = new RegExp("[ÃÄÅ][\\u0080-\\u00bf" + windows1252 + "]", "gu");

export const formatClubName = (name) =>
  name?.replace(latinPair, ([first, second]) => {
    const lead = first.charCodeAt(0);
    const byte = second.charCodeAt(0);
    const tail = byte <= 0xbf ? byte : 0x80 + windows1252.indexOf(second);
    // Decode just this two-byte UTF-8 sequence (Latin letters U+00C0–U+017F).
    return String.fromCharCode(((lead & 0x1f) << 6) | (tail & 0x3f));
  });
