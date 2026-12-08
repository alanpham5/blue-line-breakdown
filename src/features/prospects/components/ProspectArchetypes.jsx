import { useId } from "react";
import { Tooltip } from "components/ui/Tooltip";

const ArchetypeChip = ({ archetype, forceDark }) => {
  const tooltipId = useId();
  const { name, icon: Icon, definition } = archetype;
  return (
    <Tooltip
      id={`prospect-archetype-${tooltipId}`}
      position="top"
      width="w-64 max-w-xs"
      forceDark={forceDark}
      content={
        <>
          <h2
            className={`mb-1 inline-flex items-center gap-1.5 font-semibold text-sky-300 ${forceDark ? "" : "light:text-sky-600"}`}
          >
            <Icon size={15} className="shrink-0" /> {name}
          </h2>
          <div>{definition}</div>
        </>
      }
    >
      <button
        type="button"
        className={`inline-flex cursor-help items-center gap-1.5 whitespace-nowrap rounded-full bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-sky-200 transition-colors hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300/70 sm:text-sm export:text-sm ${forceDark ? "" : "light:bg-sky-100 light:text-sky-800 light:hover:bg-sky-200"}`}
        aria-label={`${name}: ${definition}`}
      >
        <Icon size={14} className="shrink-0" />
        <span>{name}</span>
      </button>
    </Tooltip>
  );
};

export const ProspectArchetypes = ({ archetypes, forceDark = false }) => {
  if (archetypes.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 md:flex-col md:items-end export:flex-col export:items-end">
      {archetypes.map((archetype) => (
        <ArchetypeChip
          key={archetype.name}
          archetype={archetype}
          forceDark={forceDark}
        />
      ))}
    </div>
  );
};
