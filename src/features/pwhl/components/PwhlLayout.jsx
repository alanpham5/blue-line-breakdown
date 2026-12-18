import { useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Footer } from "components/layout/Footer";
import { GlidingPill } from "components/ui/GlidingPill";
import { LoadingScreen } from "components/ui/LoadingScreen";
import { ThemeToggle } from "components/ui/ThemeToggle";
import "features/pwhl/pwhl.css";

const NAV_ITEMS = [
  { to: "/pwhl", label: "Home", end: true },
  { to: "/pwhl/leaders", label: "Leaders" },
  { to: "/pwhl/teams", label: "Teams" },
  { to: "/pwhl/about", label: "About" },
];

const navClassName = ({ isActive }) =>
  `pwhl-nav-link ${
    isActive
      ? "active"
      : "text-gray-300 hover:bg-white/5 hover:text-white light:text-slate-600 light:hover:bg-slate-900/5 light:hover:text-slate-900"
  }`;

const usePwhlTheme = () => {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("pwhl");
    return () => root.classList.remove("pwhl");
  }, []);
};

const PwhlHeader = () => {
  const { pathname } = useLocation();
  return (
    <header className="mb-6 md:mb-8">
      <div className="liquid-glass-strong rounded-[32px] px-4 py-4 sm:px-5 sm:py-5">
        <div className="flex flex-col items-center gap-3 md:flex-row md:justify-between">
          <Link to="/pwhl" className="flex min-w-0 items-center gap-3">
            <img
              src="/blb-dark.png"
              alt="Logo"
              className="block h-11 w-11 shrink-0 light:hidden lg:h-14 lg:w-14"
            />
            <img
              src="/blb-light.png"
              alt="Logo"
              className="hidden h-11 w-11 shrink-0 light:block lg:h-14 lg:w-14"
            />
            <div className="flex items-center gap-2">
              <h1 className="whitespace-nowrap text-xl font-bold leading-none tracking-display text-white light:text-gray-900 xl:text-2xl">
                Blue Line Breakdown
              </h1>
              <span className="pwhl-accent-bg rounded-full px-2.5 py-1 text-xs font-extrabold tracking-wide">
                PWHL
              </span>
            </div>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <nav>
              <ul className="relative isolate flex items-center gap-1 sm:gap-2">
                <GlidingPill
                  activeKey={pathname}
                  memoryKey="pwhl-nav"
                  className="rounded-full bg-[var(--pwhl-accent-soft)]"
                />
                {NAV_ITEMS.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      className={navClassName}
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
};

export const PwhlLayout = ({ children }) => {
  usePwhlTheme();
  return (
    <div className="ice-background min-h-screen px-4 pb-10 pt-5 text-white light:text-gray-900 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <PwhlHeader />
        <main className="space-y-4 sm:space-y-6">{children}</main>
        <Footer />
      </div>
    </div>
  );
};

export const PwhlLoadingScreen = ({ onZamboniCircleComplete }) => {
  usePwhlTheme();
  return (
    <div className="ice-background min-h-screen px-4 pb-10 pt-5 text-white light:text-gray-900 sm:px-6 sm:py-8">
      <LoadingScreen
        showPwhlBadge
        onZamboniCircleComplete={onZamboniCircleComplete}
      />
    </div>
  );
};

export const PwhlPanel = ({
  title,
  subtitle,
  icon: Icon,
  action,
  children,
  className = "",
}) => (
  <section
    className={`liquid-glass-strong rounded-[32px] p-5 sm:p-6 ${className}`}
  >
    {(title || action) && (
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {Icon && <Icon className="pwhl-accent-text h-6 w-6 shrink-0" />}
          <div className="min-w-0">
            <h2
              className={`text-xl font-extrabold tracking-display sm:text-2xl ${Icon ? "pwhl-accent-text" : "text-white light:text-gray-900"}`}
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs font-medium text-gray-400 light:text-gray-500 sm:text-sm">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    )}
    {children}
  </section>
);

export const PwhlMessage = ({ children, tone = "info" }) => (
  <div className="liquid-glass-strong rounded-[32px] p-6 text-center">
    <p
      className={`font-semibold ${
        tone === "error"
          ? "text-rose-300 light:text-rose-700"
          : "text-gray-300 light:text-gray-600"
      }`}
    >
      {children}
    </p>
  </div>
);
