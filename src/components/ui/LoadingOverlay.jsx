import { useState } from "react";
import { Loader2 } from "lucide-react";

export const LoadingOverlay = ({ open, message }) => {
  const [isMounted, setIsMounted] = useState(open);
  if (open && !isMounted) setIsMounted(true);
  if (!open && !isMounted) return null;

  const handleAnimationEnd = (event) => {
    if (!open && event.target === event.currentTarget) setIsMounted(false);
  };

  return (
    <div
      onAnimationEnd={handleAnimationEnd}
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-black/72 backdrop-blur-sm light:bg-black/30 ${
        open ? "app-modal-backdrop" : "loading-overlay-leaving"
      }`}
    >
      <div className="app-modal-panel liquid-glass-strong flex flex-col items-center gap-4 rounded-[30px] p-8">
        <Loader2 className="h-12 w-12 animate-spin text-sky-300 light:text-sky-600" />
        <p className="text-lg font-medium text-white light:text-gray-900">
          {message}
        </p>
      </div>
    </div>
  );
};
