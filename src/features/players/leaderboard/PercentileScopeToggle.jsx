import { GlidingPill } from "components/ui/GlidingPill";
import { PERCENTILE_SCOPES } from "./teamRelative";

export const PercentileScopeToggle = ({ value, onChange }) => (
  <div
    role="radiogroup"
    aria-label="Percentile scope"
    className="relative isolate inline-flex shrink-0 rounded-full border border-white/10 bg-white/5 p-1 text-sm light:border-slate-200 light:bg-white/80"
  >
    <GlidingPill
      activeKey={value}
      className="rounded-full bg-white/15 light:bg-slate-900/10"
    />
    {PERCENTILE_SCOPES.map((scope) => {
      const active = scope.value === value;
      return (
        <button
          key={scope.value}
          type="button"
          role="radio"
          aria-checked={active}
          title={scope.title}
          onClick={() => onChange(scope.value)}
          className={`whitespace-nowrap rounded-full px-3 py-1.5 font-semibold transition-colors ${
            active
              ? "text-white light:text-gray-900"
              : "text-gray-400 hover:text-white light:text-slate-500 light:hover:text-slate-900"
          }`}
        >
          {scope.label}
        </button>
      );
    })}
  </div>
);
