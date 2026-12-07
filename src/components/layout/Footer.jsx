import React from "react";
import { Link, useLocation } from "react-router-dom";

const linkClassName =
  "inline-flex items-center hover:text-[#7ee340] light:hover:text-[#2e6e14] transition-colors duration-200";

const useOtherLeague = () => {
  const { pathname } = useLocation();
  return pathname.startsWith("/pwhl")
    ? { to: "/", label: "NHL" }
    : { to: "/pwhl", label: "PWHL" };
};

const Separator = () => (
  <span className="text-gray-500 light:text-gray-300 select-none">•</span>
);

export const Footer = () => {
  const otherLeague = useOtherLeague();
  return (
    <footer className="mt-12 pb-24 sm:pb-6 text-center text-sm text-gray-400 light:text-gray-500">
      <div className="flex items-center justify-center gap-2">
        <span>Made by Alan</span>
        <Separator />
        <a
          href="https://x.com/BLBreakdown"
          target="_blank"
          rel="noopener noreferrer"
          className={linkClassName}
          aria-label="X (formerly Twitter) Profile"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 fill-current"
            aria-hidden="true"
          >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </a>
        <Separator />
        <Link to={otherLeague.to} className={`${linkClassName} font-semibold`}>
          {otherLeague.label}
        </Link>
      </div>
    </footer>
  );
};
