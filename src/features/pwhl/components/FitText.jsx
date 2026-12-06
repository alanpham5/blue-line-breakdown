import { createContext, useContext, useLayoutEffect, useRef } from "react";

const MIN_SCALE = 0.7;
const GROUP_MIN_SCALE = 0.85;
const STEP_PX = 0.5;
const WRAPPED_LINE_HEIGHT = "1.2";
const GROUP_MEMBER = "data-fit-text";

const InFitGroup = createContext(false);

const overflows = (element) => element.scrollWidth > element.clientWidth + 1;

const resetFit = (element) => {
  element.style.fontSize = "";
  element.style.whiteSpace = "";
  element.style.lineHeight = "";
};

const fittedSize = (element, minScale) => {
  resetFit(element);
  const baseSize = parseFloat(getComputedStyle(element).fontSize);
  if (!overflows(element)) return baseSize;
  const minSize = baseSize * minScale;
  const estimate = (baseSize * element.clientWidth) / element.scrollWidth;
  let size = Math.max(minSize, Math.floor(estimate / STEP_PX) * STEP_PX);
  element.style.fontSize = `${size}px`;
  while (overflows(element) && size - STEP_PX >= minSize) {
    size -= STEP_PX;
    element.style.fontSize = `${size}px`;
  }
  return size;
};

const applySize = (element, size) => {
  resetFit(element);
  if (size < parseFloat(getComputedStyle(element).fontSize)) {
    element.style.fontSize = `${size}px`;
  }
  if (overflows(element)) {
    element.style.whiteSpace = "normal";
    element.style.lineHeight = WRAPPED_LINE_HEIGHT;
  }
};

const fitAlike = (elements, minScale) => {
  if (!elements.length) return;
  const size = Math.min(
    ...elements.map((element) => fittedSize(element, minScale))
  );
  elements.forEach((element) => applySize(element, size));
};

const observeWidth = (element, onWidthChange) => {
  let width = null;
  let frame = null;
  const observer = new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === width) return;
    width = entry.contentRect.width;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(onWidthChange);
  });
  observer.observe(element);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
  };
};

const useFitOnResize = (ref, observed, fit, dependency) => {
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const run = () => fit(element);
    run();
    document.fonts?.ready.then(run);
    return observeWidth(observed(element), run);
  }, [ref, observed, fit, dependency]);
};

const itself = (element) => element;
const parentOf = (element) => element.parentElement || element;
const fitMembers = (group) =>
  fitAlike([...group.querySelectorAll(`[${GROUP_MEMBER}]`)], GROUP_MIN_SCALE);
const fitOne = (element) => fitAlike([element], MIN_SCALE);

export const FitTextGroup = ({ children, className = "" }) => {
  const ref = useRef(null);
  useFitOnResize(ref, itself, fitMembers, children);
  return (
    <InFitGroup.Provider value>
      <div ref={ref} className={className}>
        {children}
      </div>
    </InFitGroup.Provider>
  );
};

const SoloFitText = ({ Tag, children, ...props }) => {
  const ref = useRef(null);
  useFitOnResize(ref, parentOf, fitOne, children);
  return (
    <Tag ref={ref} {...props}>
      {children}
    </Tag>
  );
};

export const FitText = ({
  as: Tag = "div",
  children,
  className = "",
  ...props
}) => {
  const grouped = useContext(InFitGroup);
  const textProps = {
    className: `block overflow-hidden whitespace-nowrap break-words ${className}`,
    [GROUP_MEMBER]: "",
    ...props,
  };
  return grouped ? (
    <Tag {...textProps}>{children}</Tag>
  ) : (
    <SoloFitText Tag={Tag} {...textProps}>
      {children}
    </SoloFitText>
  );
};
