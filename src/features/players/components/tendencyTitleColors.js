const TITLE_COLORS = {
  Shoot: ["text-[#32ade6]", "light:text-[#0077b6]"],
  "Offensive Buildup": ["text-[#af52de]", "light:text-[#9a3fc9]"],
  "Physical Pressure": ["text-[#ffcc00]", "light:text-[#a87400]"],
  "Shot Blocking": ["text-[#34c759]", "light:text-[#15803d]"],
  "Puck Freeze": ["text-[#5ac8fa]", "light:text-[#0077b6]"],
  Rebounds: ["text-[#ff9f0a]", "light:text-[#b45309]"],
};

const NEUTRAL_COLORS = ["text-gray-200", "light:text-gray-800"];

export const tendencyTitleColor = (label, shareable = false) => {
  const [onDark, onLight] = TITLE_COLORS[label] || NEUTRAL_COLORS;
  return shareable ? onDark : `${onDark} ${onLight}`;
};
