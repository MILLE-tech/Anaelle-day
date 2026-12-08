"use client";
const COLORS = ["#E04B3A", "#F5D98B", "#4FA37C", "#6FB1E8", "#F08CB0", "#F5A94B"];

/** Guirlande de 24 ampoules : allumées = case débloquée ; brillantes = case ouverte. */
export default function Garland({ states }: { states: ("locked" | "ready" | "opened")[] }) {
  return (
    <div className="mx-auto mt-3 flex max-w-xs flex-wrap justify-center gap-x-1.5 gap-y-2" aria-label="Progression" role="img">
      {states.map((s, i) => (
        <span
          key={i}
          className={`h-3 w-2.5 rounded-b-full rounded-t-[40%] transition ${s === "ready" ? "animate-pulse" : ""}`}
          style={{
            background: s === "locked" ? "rgba(120,120,120,.35)" : COLORS[i % COLORS.length],
            boxShadow: s === "opened" ? `0 0 8px 2px ${COLORS[i % COLORS.length]}` : s === "ready" ? `0 0 4px ${COLORS[i % COLORS.length]}` : "none",
          }}
        />
      ))}
    </div>
  );
}
