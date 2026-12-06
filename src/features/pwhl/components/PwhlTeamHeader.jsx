import { AppSelect } from "components/ui/AppSelect";
import { hideBrokenImage, seasonLabel } from "features/pwhl/format";

const SeasonPicker = ({ season, seasons, onChange }) =>
  seasons.length > 1 ? (
    <div className="w-36">
      <AppSelect
        placeholder="Season"
        value={String(season)}
        onChange={(event) => onChange(event.target.value)}
        className="app-field w-full px-4 py-2 pr-10 text-sm normal-case tracking-normal text-white light:text-gray-900"
      >
        {seasons.map((value) => (
          <option key={value} value={String(value)}>
            {seasonLabel(value)}
          </option>
        ))}
      </AppSelect>
    </div>
  ) : (
    <span className="text-sm font-semibold text-gray-300 light:text-gray-600">
      {seasonLabel(season)} Season
    </span>
  );

export const PwhlTeamHeader = ({ data, onSeasonChange, children }) => (
  <section className="liquid-glass-strong flex flex-col items-center gap-5 rounded-[32px] px-6 py-6 md:flex-row">
    <img
      src={data.team.logo}
      alt={data.name}
      onError={hideBrokenImage}
      className="h-28 w-28 shrink-0 object-contain md:h-32 md:w-32"
    />
    <div className="min-w-0 flex-1 text-center md:text-left">
      <h1 className="text-[2.125rem] font-extrabold tracking-display text-white light:text-gray-900 sm:text-4xl">
        {data.name}
      </h1>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3 md:justify-start">
        <SeasonPicker
          season={data.season}
          seasons={data.availableSeasons}
          onChange={onSeasonChange}
        />
      </div>
      {children}
    </div>
  </section>
);
