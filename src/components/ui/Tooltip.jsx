import {
  useEffect,
  useLayoutEffect,
  useState,
  useRef,
  cloneElement,
} from "react";
import { createPortal } from "react-dom";
import { useTooltipManager } from "providers/TooltipContext";

const EXIT_MS = 160;
const VIEWPORT_PADDING = 8;

const clampToViewport = (start, size, viewportSize) =>
  Math.max(
    VIEWPORT_PADDING,
    Math.min(start, viewportSize - size - VIEWPORT_PADDING)
  );

const placeBeside = (trigger, tooltip, position, offset) => {
  const source = trigger.getBoundingClientRect();
  const width = tooltip.offsetWidth;
  const height = tooltip.offsetHeight;
  const sourceX = source.left + source.width / 2;
  const sourceY = source.top + source.height / 2;
  const preferredTop =
    position === "bottom"
      ? source.bottom + offset
      : source.top - height - offset;
  const left = clampToViewport(sourceX - width / 2, width, window.innerWidth);
  const top = clampToViewport(preferredTop, height, window.innerHeight);
  return {
    top,
    left,
    transformOrigin: `${sourceX - left}px ${sourceY - top}px`,
  };
};

export function Tooltip({
  id,
  content,
  position = "top",
  width = "w-56",
  offset = 8,
  children,
  forceDark = false,
  interactive = false,
}) {
  const { openId, setOpenId } = useTooltipManager();
  const open = openId === id;
  const triggerRef = useRef(null);
  const tooltipRef = useRef(null);
  const closeTimer = useRef(null);
  const show = () => {
    clearTimeout(closeTimer.current);
    setOpenId(id);
  };
  const hide = () => {
    clearTimeout(closeTimer.current);
    if (!interactive) {
      setOpenId(null);
      return;
    }
    closeTimer.current = setTimeout(() => setOpenId(null), 150);
  };
  useEffect(() => () => clearTimeout(closeTimer.current), []);
  const [placement, setPlacement] = useState(null);
  useLayoutEffect(() => {
    if (!open || !triggerRef.current || !tooltipRef.current) return;
    setPlacement(
      placeBeside(triggerRef.current, tooltipRef.current, position, offset)
    );
  }, [open, position, offset]);
  useEffect(() => {
    if (open) return undefined;
    const exitTimer = setTimeout(() => setPlacement(null), EXIT_MS);
    return () => clearTimeout(exitTimer);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const close = () => setOpenId(null);
    window.addEventListener("scroll", close, {
      passive: true,
    });
    return () => window.removeEventListener("scroll", close);
  }, [open]);
  const child = cloneElement(children, {
    ref: triggerRef,
    onMouseEnter: show,
    onMouseLeave: hide,
    onFocus: show,
    onBlur: hide,
    onClick: show,
    "aria-describedby": open ? `${id}-content` : undefined,
  });
  return (
    <>
      {child}
      {(open || placement) &&
        createPortal(
          <div
            id={`${id}-content`}
            ref={tooltipRef}
            role="tooltip"
            aria-hidden={!open}
            data-expanded={Boolean(open && placement)}
            onMouseEnter={interactive ? show : undefined}
            onMouseLeave={interactive ? hide : undefined}
            className={`
              tooltip-bubble fixed z-[999999]
              ${width}
              ${interactive && open ? "" : "pointer-events-none"} rounded-2xl border p-3 text-xs shadow-lg
              border backdrop-blur-sm
              bg-[#17181b]/95 border-white/10 text-gray-200
              ${forceDark ? "" : "light:bg-white/95 light:border-slate-200 light:text-gray-700 light:shadow-xl"}
            `}
            style={placement ?? { top: 0, left: 0 }}
          >
            {content}
          </div>,
          document.body
        )}
    </>
  );
}
