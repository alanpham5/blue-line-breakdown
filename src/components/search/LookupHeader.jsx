import { Search } from "lucide-react";

export const LookupHeader = ({ title, subtext = "", className = "mb-5" }) => (
  <div className={className}>
    <div className={`flex items-center gap-2 ${subtext ? "mb-1" : ""}`}>
      <Search
        className="h-6 w-6 shrink-0 text-[#7ee340] light:text-[#2e6e14]"
        aria-hidden="true"
      />
      <h2 className="text-2xl font-bold tracking-display sm:text-3xl text-[#7ee340] light:text-[#2e6e14]">
        {title}
      </h2>
    </div>
    {subtext && (
      <p className="text-sm text-gray-400 light:text-gray-600">{subtext}</p>
    )}
  </div>
);
