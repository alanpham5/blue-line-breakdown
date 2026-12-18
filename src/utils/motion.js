const SQUASH_FRAMES = {
  pill: ["1 1", "1.05 0.84", "0.985 1.04", "1 1"],
  knob: ["1 1", "1.35 0.76", "0.9 1.1", "1 1"],
  icon: ["1 1", "0.78 0.78", "1.16 1.16", "1 1"],
};

const SQUASH_TIMING = { duration: 380, easing: "ease-out" };

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const squash = (element, shape) => {
  if (!element?.animate || prefersReducedMotion()) return;
  element.animate({ scale: SQUASH_FRAMES[shape] }, SQUASH_TIMING);
};
