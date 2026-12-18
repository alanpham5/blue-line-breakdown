import { useRef } from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { GlidingPill } from "components/ui/GlidingPill";
import { useTheme } from "providers/ThemeContext";
import { squash } from "utils/motion";

const THEMES = [
  { value: "light", icon: Sun, label: "Light theme" },
  { value: "dark", icon: Moon, label: "Dark theme" },
  { value: "system", icon: Monitor, label: "System theme" },
];

const ThemePills = ({ theme, setTheme }) => (
  <div
    role="radiogroup"
    aria-label="Theme"
    className="relative isolate hidden rounded-full bg-black/20 p-[3px] light:bg-slate-900/[0.06] xl:flex"
  >
    <GlidingPill
      activeKey={theme}
      memoryKey="theme"
      className="rounded-full bg-white/10 light:bg-white light:shadow-sm"
    />
    {THEMES.map(({ value, icon: Icon, label }) => (
      <button
        key={value}
        type="button"
        role="radio"
        aria-checked={theme === value}
        aria-label={label}
        title={label}
        onClick={() => setTheme(value)}
        className={`flex h-[26px] w-[26px] items-center justify-center rounded-full outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[var(--btn-accent)] ${
          theme === value
            ? "text-[var(--btn-accent)]"
            : "text-slate-400 hover:text-slate-100 light:text-slate-500 light:hover:text-slate-800"
        }`}
      >
        <Icon size={14} />
      </button>
    ))}
  </div>
);

const ThemeCycleButton = ({ theme, setTheme }) => {
  const iconRef = useRef(null);
  const index = THEMES.findIndex(({ value }) => value === theme);
  const { icon: Icon, label } = THEMES[index];
  const next = THEMES[(index + 1) % THEMES.length];

  const handleClick = () => {
    setTheme(next.value);
    squash(iconRef.current, "icon");
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`${label}. Switch to ${next.label.toLowerCase()}`}
      title={label}
      className="flex h-8 w-8 items-center justify-center rounded-full bg-black/20 text-[var(--btn-accent)] outline-none transition-colors duration-200 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[var(--btn-accent)] light:bg-slate-900/[0.06] light:hover:bg-slate-900/10 xl:hidden"
    >
      <span ref={iconRef}>
        <Icon size={15} />
      </span>
    </button>
  );
};

export const ThemeToggle = () => {
  const { theme, setTheme, isThemeTogglingDisabled } = useTheme();
  if (isThemeTogglingDisabled) return null;
  return (
    <div className="shrink-0">
      <ThemePills theme={theme} setTheme={setTheme} />
      <ThemeCycleButton theme={theme} setTheme={setTheme} />
    </div>
  );
};
