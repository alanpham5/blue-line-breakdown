import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, ListOrdered, Loader2 } from "lucide-react";
import { apiService } from "lib/api/apiService";
import { playerUtils } from "utils/playerUtils";
import { AppSelect } from "components/ui/AppSelect";
import { GlidingPill } from "components/ui/GlidingPill";
import { Header } from "components/layout/Header";
import { Footer } from "components/layout/Footer";
import { DraftProspectCard } from "features/draft/components/DraftProspectCard";
import { NotFound } from "features/not-found/NotFound";
import { DRAFT_FLAG, useDraftEnabled } from "hooks/useDraftEnabled";

const TOP_COUNT = 100;
const PAGE_SIZE = 32;

const SORTS = [
  { value: "pick", label: "By pick" },
  { value: "model", label: "By model rank" },
];

const sortFromParams = (searchParams) =>
  searchParams.get("sort") === "model" ? "model" : "pick";

const yearFromParams = (searchParams) => {
  const year = parseInt(searchParams.get("year") || "", 10);
  return Number.isFinite(year) ? year : null;
};

const teamFromParams = (searchParams) =>
  (searchParams.get("team") || "").toUpperCase();

const pageFromParams = (searchParams) => {
  const page = parseInt(searchParams.get("page") || "1", 10);
  return Number.isFinite(page) && page > 0 ? page : 1;
};

const PageButton = ({ active, disabled, onClick, label, children }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    aria-current={active ? "page" : undefined}
    className={`inline-flex h-10 min-w-[2.5rem] items-center justify-center rounded-full px-3 text-sm font-bold tabular-nums transition disabled:cursor-not-allowed disabled:opacity-40 ${
      active
        ? "bg-lime-400/20 text-lime-300 light:bg-lime-500/20 light:text-lime-700"
        : "bg-white/[0.06] text-gray-200 hover:bg-white/10 light:bg-slate-900/[0.05] light:text-slate-700 light:hover:bg-slate-900/[0.08]"
    }`}
  >
    {children}
  </button>
);

const Pagination = ({ page, pages, onChange, disabled }) => (
  <nav
    aria-label="Draft class pages"
    className="flex flex-wrap items-center justify-center gap-2"
  >
    <PageButton
      label="Previous page"
      disabled={disabled || page <= 1}
      onClick={() => onChange(page - 1)}
    >
      <ChevronLeft className="h-4 w-4" />
    </PageButton>
    {pages.map(({ number, short, label }) => (
      <PageButton
        key={number}
        label={label}
        active={number === page}
        disabled={disabled}
        onClick={() => onChange(number)}
      >
        {short}
      </PageButton>
    ))}
    <PageButton
      label="Next page"
      disabled={disabled || page >= pages.length}
      onClick={() => onChange(page + 1)}
    >
      <ChevronRight className="h-4 w-4" />
    </PageButton>
  </nav>
);

const SortToggle = ({ sort, onChange, disabled }) => (
  <div
    role="radiogroup"
    aria-label="Sort picks"
    className="relative isolate flex w-fit rounded-full bg-white/[0.06] p-1 light:bg-slate-900/[0.05]"
  >
    <GlidingPill
      activeKey={sort}
      className="rounded-full bg-[#3d8deb]/35 light:bg-[#d4e8fc]"
    />
    {SORTS.map(({ value, label }) => (
      <button
        key={value}
        type="button"
        role="radio"
        aria-checked={sort === value}
        disabled={disabled}
        onClick={() => onChange(value)}
        className={`rounded-full px-4 py-1.5 text-sm font-bold transition disabled:cursor-not-allowed ${
          sort === value
            ? "text-[#a9d0fd] light:text-[#256fd4]"
            : "text-gray-300 hover:text-white light:text-slate-600 light:hover:text-slate-900"
        }`}
      >
        {label}
      </button>
    ))}
  </div>
);

const YearSelect = ({ years, year, onChange, disabled }) => (
  <div className="w-full sm:w-44">
    <AppSelect
      placeholder="Draft year"
      value={year}
      onChange={(event) => onChange(Number(event.target.value))}
      disabled={disabled}
      className="app-field w-full px-4 py-3.5 pr-10 text-base text-white light:text-gray-900"
    >
      {years.map((draftYear) => (
        <option key={draftYear} value={draftYear}>
          {draftYear} draft
        </option>
      ))}
    </AppSelect>
  </div>
);

const TeamSelect = ({ teams, team, season, onChange, disabled }) => (
  <div className="w-full sm:w-72">
    <AppSelect
      placeholder="All teams"
      value={team}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled}
      className="app-field w-full px-4 py-3.5 pr-10 text-base text-white light:text-gray-900"
    >
      <option value="">All teams</option>
      {teams
        .map((code) => ({
          code,
          name: playerUtils.getFullTeamName(code, season),
        }))
        .sort((first, second) => first.name.localeCompare(second.name))
        .map(({ code, name }) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
    </AppSelect>
  </div>
);

const pagesFor = (data) => {
  if (data?.team) return [];
  if (data?.order === "pick") {
    return (data.rounds || []).map(({ round, picks }) => ({
      number: round,
      short: `R${round}`,
      label: `Round ${round}, ${picks} picks`,
    }));
  }
  const shown = data?.drafted
    ? data.prospectCount
    : Math.min(TOP_COUNT, data?.prospectCount || TOP_COUNT);
  return Array.from(
    { length: Math.max(1, Math.ceil(shown / PAGE_SIZE)) },
    (_, index) => ({
      number: index + 1,
      short: String(index + 1),
      label: `Ranks ${index * PAGE_SIZE + 1} to ${Math.min(shown, (index + 1) * PAGE_SIZE)}`,
    })
  );
};

const Pill = ({ className, children }) => (
  <span className={`rounded-full px-3 py-1 text-sm font-semibold ${className}`}>
    {children}
  </span>
);

const ClassHeader = ({
  data,
  sort,
  onSort,
  team,
  onTeam,
  onYear,
  disabled,
}) => {
  const drafted = Boolean(data?.drafted);
  const description = !drafted
    ? "Draft-eligible skaters ranked by the model's projected NHL impact, from their NHLe in the draft year (DY) and the season before (DY-1), age, position, height and weight."
    : data.order === "pick"
      ? "Every pick in draft order, with where the model ranked each skater before the draft and how far that was from their pick."
      : "Every pick in the order the model ranked them before the draft, with how far that was from where they went.";
  return (
    <section className="liquid-glass-strong mb-6 rounded-[32px] px-5 py-6 sm:mb-8 sm:px-7">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <ListOrdered className="h-10 w-10 shrink-0 text-lime-400 light:text-lime-600" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[1.75rem] font-extrabold leading-tight tracking-display sm:text-4xl text-lime-400 light:text-lime-600">
                {data ? `${data.draftYear} Draft Class` : "Draft Class"}
              </h1>
              <span
                className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold"
                style={{
                  background: "var(--btn-accent)",
                  color: "var(--btn-accent-text)",
                }}
              >
                Beta
              </span>
            </div>
            <p className="mt-1 max-w-2xl text-sm text-gray-300 light:text-gray-600">
              {description}
            </p>
          </div>
        </div>
        {data && (
          <div className="flex flex-wrap gap-2 md:justify-end">
            <Pill className="bg-lime-400/15 text-lime-300 light:bg-lime-500/15 light:text-lime-700">
              {drafted
                ? `${data.prospectCount} ${data.prospectCount === 1 ? "pick" : "picks"}`
                : `Top ${Math.min(TOP_COUNT, data.prospectCount)} of ${data.prospectCount}`}
            </Pill>
            <Pill className="bg-sky-400/15 text-sky-300 light:bg-sky-500/15 light:text-sky-700">
              {data.projectedFromStats} with league stats
            </Pill>
          </div>
        )}
      </div>
      {data && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 light:border-slate-900/10">
          {drafted ? (
            <SortToggle sort={sort} onChange={onSort} disabled={disabled} />
          ) : (
            <span />
          )}
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <YearSelect
              years={data.draftYears || [data.draftYear]}
              year={data.draftYear}
              onChange={onYear}
              disabled={disabled}
            />
            {drafted && (
              <TeamSelect
                teams={data.teams || []}
                team={team}
                season={data.draftYear}
                onChange={onTeam}
                disabled={disabled}
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export const DraftClass = () =>
  useDraftEnabled() ? <DraftClassPage /> : <NotFound />;

const DraftClassPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = pageFromParams(searchParams);
  const sort = sortFromParams(searchParams);
  const team = teamFromParams(searchParams);
  const year = yearFromParams(searchParams);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    apiService
      .fetchDraftClass({
        limit: PAGE_SIZE,
        offset: (page - 1) * PAGE_SIZE,
        round: sort === "pick" && !team ? page : undefined,
        sort,
        team: team || undefined,
        year: year || undefined,
      })
      .then((result) => active && setData(result))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [page, sort, team, year]);

  const pages = pagesFor(data);
  const prospects = data?.prospects || [];
  const listTitle = data?.team
    ? `${playerUtils.getFullTeamName(data.team, data.draftYear)} picks`
    : data?.order === "pick" && prospects.length > 0
      ? `Round ${page}`
      : null;

  const paramsFor = ({
    page: nextPage = 1,
    sort: nextSort = sort,
    team: nextTeam = team,
    year: nextYear = year,
  }) => ({
    [DRAFT_FLAG]: "true",
    ...(nextYear ? { year: String(nextYear) } : {}),
    ...(nextSort === "model" ? { sort: nextSort } : {}),
    ...(nextTeam ? { team: nextTeam } : {}),
    ...(nextPage === 1 ? {} : { page: String(nextPage) }),
  });

  const goToPage = (next) => {
    setSearchParams(paramsFor({ page: next }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const changeSort = (next) => {
    if (next !== sort) setSearchParams(paramsFor({ sort: next }));
  };

  const changeTeam = (next) => {
    if (next !== team) setSearchParams(paramsFor({ team: next }));
  };

  const changeYear = (next) => {
    if (next === data?.draftYear) return;
    const newest = data?.draftYears?.[0];
    setSearchParams(
      paramsFor({ year: next === newest ? null : next, team: "" })
    );
  };

  const paged = pages.length > 0;

  return (
    <div className="min-h-screen ice-background px-4 pb-10 pt-5 text-white light:text-gray-900 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <Header />
        <ClassHeader
          data={data}
          sort={sort}
          onSort={changeSort}
          team={team}
          onTeam={changeTeam}
          onYear={changeYear}
          disabled={loading}
        />

        {loading && !data && (
          <div className="flex flex-col items-center justify-center gap-4 rounded-[32px] liquid-glass p-12">
            <Loader2 className="h-10 w-10 animate-spin text-sky-300 light:text-sky-600" />
            <p className="text-gray-300 light:text-gray-600">
              Ranking the draft class...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-[32px] liquid-glass p-6 text-center text-rose-400">
            {error}
          </div>
        )}

        {data && !error && (
          <div
            className={`content-reveal space-y-4 transition-opacity ${loading ? "opacity-60" : ""}`}
          >
            {paged && (
              <Pagination
                page={page}
                pages={pages}
                onChange={goToPage}
                disabled={loading}
              />
            )}
            {listTitle && (
              <h2 className="px-2 text-xl font-extrabold tracking-display text-white light:text-gray-900">
                {listTitle}
              </h2>
            )}
            {paged && page > pages.length ? (
              <p className="rounded-[32px] liquid-glass p-6 text-center text-gray-300 light:text-gray-600">
                There are only {pages.length} pages.
              </p>
            ) : (
              prospects.map((prospect) => (
                <DraftProspectCard
                  key={prospect.draftKey}
                  prospect={prospect}
                />
              ))
            )}
            {paged && (
              <div className="pt-2">
                <Pagination
                  page={page}
                  pages={pages}
                  onChange={goToPage}
                  disabled={loading}
                />
              </div>
            )}
          </div>
        )}

        <Footer />
      </div>
    </div>
  );
};
