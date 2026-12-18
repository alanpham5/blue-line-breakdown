import { useState } from "react";

export const SkeletonHandoff = ({
  loading,
  skeleton,
  children,
  className = "",
}) => {
  const [wasLoading, setWasLoading] = useState(loading);
  const [phase, setPhase] = useState("idle");

  if (loading !== wasLoading) {
    setWasLoading(loading);
    setPhase(loading ? "idle" : "leaving");
  }

  const isLeaving = phase === "leaving";
  const handleAnimationEnd = (event) => {
    if (isLeaving && event.target === event.currentTarget) setPhase("arrived");
  };

  return (
    <div className={`relative ${className}`}>
      {(loading || isLeaving) && (
        <div
          key="skeleton"
          aria-hidden="true"
          className={isLeaving ? "handoff-leaving" : ""}
          onAnimationEnd={handleAnimationEnd}
        >
          {skeleton}
        </div>
      )}
      {!loading && (
        <div
          key="content"
          className={phase === "idle" ? "" : "handoff-arriving"}
        >
          {children}
        </div>
      )}
    </div>
  );
};
