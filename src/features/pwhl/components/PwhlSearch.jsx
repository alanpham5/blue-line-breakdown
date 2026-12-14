import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";
import { pwhlApi } from "features/pwhl/api";
import {
  hideBrokenImage,
  playerPath,
  seasonLabel,
  teamPath,
} from "features/pwhl/format";
import { Headshot } from "features/pwhl/components/PwhlPlayers";
import { FitText } from "features/pwhl/components/FitText";

const resultPath = (result) =>
  result.type === "team" ? teamPath(result.team) : playerPath(result.playerId);

export const PwhlSearch = ({
  placeholder = "Search PWHL players or teams",
  animate = false,
}) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const containerRef = useRef(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return undefined;
    }
    let cancelled = false;
    const timer = setTimeout(() => {
      pwhlApi
        .search(trimmed)
        .then((body) => {
          if (cancelled) return;
          setResults(body.results || []);
          setHighlight(0);
          setOpen(true);
        })
        .catch(() => !cancelled && setResults([]));
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    const close = (event) => {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const choose = (result) => {
    setOpen(false);
    setQuery("");
    navigate(resultPath(result));
  };

  const onKeyDown = (event) => {
    if (!results.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlight((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlight((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      choose(results[highlight]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative z-40">
      <div
        className={`liquid-glass-strong rounded-[32px] p-4 ${
          animate ? "liquid-glass-animate" : ""
        }`}
      >
        <div className="relative">
          <Search className="app-field-icon absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2" />
          <input
            type="search"
            role="combobox"
            aria-expanded={open}
            aria-label="Search PWHL players and teams"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => results.length && setOpen(true)}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            className="app-field w-full py-3.5 pl-12 pr-12 text-base text-white light:text-gray-900"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white light:hover:text-gray-900"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
      {open && results.length > 0 && (
        <div className="absolute inset-x-0 top-full mt-2">
          <ul
            role="listbox"
            className="liquid-glass-strong overflow-hidden rounded-[24px] p-2"
          >
            {results.map((result, index) => (
              <li
                key={`${result.type}-${result.playerId || result.team}`}
                role="option"
                aria-selected={index === highlight}
                onMouseEnter={() => setHighlight(index)}
                onMouseDown={(event) => {
                  event.preventDefault();
                  choose(result);
                }}
                className={`flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 ${
                  index === highlight ? "bg-white/10 light:bg-slate-900/5" : ""
                }`}
              >
                {result.type === "team" ? (
                  <img
                    src={result.logo}
                    alt=""
                    onError={hideBrokenImage}
                    className="h-9 w-9 shrink-0 object-contain"
                  />
                ) : (
                  <Headshot
                    src={result.headshot}
                    name={result.name}
                    team={result.team || result.latestTeam}
                    size="h-9 w-9"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <FitText className="font-semibold text-white light:text-gray-900">
                    {result.name}
                  </FitText>
                  <div className="text-xs text-gray-400 light:text-gray-500">
                    {result.type === "team"
                      ? "Team"
                      : `${result.position} · ${result.latestTeam} · ${seasonLabel(result.latestSeason)}`}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
