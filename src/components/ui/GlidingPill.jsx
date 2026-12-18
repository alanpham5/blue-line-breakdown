import { useLayoutEffect, useRef } from "react";
import { squash } from "utils/motion";

const ACTIVE_OPTION = [
  '[aria-current="page"]',
  '[aria-selected="true"]',
  '[aria-checked="true"]',
  '[aria-pressed="true"]',
].join(",");

const rememberedBoxes = new Map();

const measure = (element) => ({
  x: element.offsetLeft,
  y: element.offsetTop,
  width: element.offsetWidth,
  height: element.offsetHeight,
});

const isSameBox = (a, b) =>
  a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;

const moveTo = (pill, box) => {
  pill.style.translate = `${box.x}px ${box.y}px`;
  pill.style.width = `${box.width}px`;
  pill.style.height = `${box.height}px`;
};

const withoutTransition = (pill, change) => {
  pill.style.transition = "none";
  change();
  pill.getBoundingClientRect();
  pill.style.transition = "";
};

export const GlidingPill = ({ activeKey, memoryKey, className = "" }) => {
  const pillRef = useRef(null);
  const boxRef = useRef(null);

  useLayoutEffect(() => {
    const pill = pillRef.current;
    const container = pill.parentElement;

    const remember = (box) => {
      boxRef.current = box;
      if (!memoryKey) return;
      if (box) rememberedBoxes.set(memoryKey, box);
      else rememberedBoxes.delete(memoryKey);
    };

    const settle = (animated) => {
      const active = container.querySelector(ACTIVE_OPTION);
      if (!active) {
        pill.style.opacity = "0";
        remember(null);
        return;
      }
      const box = measure(active);
      if (!box.width) return;

      const remembered = rememberedBoxes.get(memoryKey);
      if (!boxRef.current && remembered) {
        withoutTransition(pill, () => {
          moveTo(pill, remembered);
          pill.style.opacity = "1";
        });
        boxRef.current = remembered;
      }

      if (!boxRef.current) {
        withoutTransition(pill, () => moveTo(pill, box));
      } else if (!isSameBox(boxRef.current, box)) {
        if (animated) {
          moveTo(pill, box);
          squash(pill, "pill");
        } else {
          withoutTransition(pill, () => moveTo(pill, box));
        }
      }
      pill.style.opacity = "1";
      remember(box);
    };

    settle(true);
    const observer = new ResizeObserver(() => settle(false));
    observer.observe(container);
    return () => observer.disconnect();
  }, [activeKey, memoryKey]);

  return (
    <span
      ref={pillRef}
      aria-hidden="true"
      className={`gliding-pill ${className}`}
    />
  );
};
