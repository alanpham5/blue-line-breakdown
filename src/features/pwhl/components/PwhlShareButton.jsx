import { Download, Share } from "lucide-react";
import { useIsMobile } from "hooks/useIsMobile";

export const ShareButton = ({ onClick, className = "" }) => {
  const isMobile = useIsMobile();
  const Icon = isMobile ? Share : Download;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isMobile ? "Share image" : "Download shareable image"}
      title={isMobile ? "Share image" : "Download shareable image"}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-gray-300 transition hover:text-white light:border-slate-300 light:bg-white/80 light:text-slate-600 light:hover:text-slate-900 ${className}`}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
};
