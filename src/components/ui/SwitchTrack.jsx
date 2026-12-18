import { useEffect, useRef } from "react";
import { squash } from "utils/motion";

export const SwitchTrack = ({ on }) => {
  const knobRef = useRef(null);
  const previousRef = useRef(on);

  useEffect(() => {
    if (previousRef.current === on) return;
    previousRef.current = on;
    squash(knobRef.current, "knob");
  }, [on]);

  return (
    <span
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-300 ${
        on ? "bg-lime-400 light:bg-lime-600" : "bg-white/15 light:bg-slate-300"
      }`}
      aria-hidden="true"
    >
      <span
        ref={knobRef}
        data-on={on}
        className="switch-knob absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm"
      />
    </span>
  );
};
