"use client";
import { useMemo, useRef, useState } from "react";

interface Cell { t: "L" | "#" | "C"; n?: number; k?: number; r?: string; d?: string }
interface GridData { rows: number; cols: number; cells: Cell[][]; across?: { n: number; text: string }[]; down?: { n: number; text: string }[] }

const CIRC = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"];

/** Mots croisés et mots fléchés : cases à remplir au clavier, cases dorées = lettres du mot-clé. */
export function LetterGrid({ raw, onKey }: { raw: string; onKey: (word: string) => void }) {
  const data = useMemo<GridData | null>(() => {
    try {
      return JSON.parse(raw) as GridData;
    } catch {
      return null;
    }
  }, [raw]);
  const [vals, setVals] = useState<Record<string, string>>({});
  const refs = useRef<Record<string, HTMLInputElement | null>>({});
  if (!data) return <p className="text-sm text-red-600">Grille invalide.</p>;

  const letterCells: string[] = [];
  data.cells.forEach((row, r) => row.forEach((c, cI) => c.t === "L" && letterCells.push(`${r},${cI}`)));

  const update = (key: string, v: string) => {
    const nv = { ...vals, [key]: v };
    setVals(nv);
    const keys: { k: number; id: string }[] = [];
    data.cells.forEach((row, r) => row.forEach((c, ci) => c.t === "L" && c.k && keys.push({ k: c.k, id: `${r},${ci}` })));
    keys.sort((a, b) => a.k - b.k);
    onKey(keys.map((x) => nv[x.id] || "").join(""));
    if (v) {
      const next = letterCells[letterCells.indexOf(key) + 1];
      if (next) refs.current[next]?.focus();
    }
  };

  return (
    <div className="mt-3">
      <div className="mx-auto grid max-w-sm gap-[3px] rounded-xl bg-[#3B2410] p-[3px]" style={{ gridTemplateColumns: `repeat(${data.cols}, minmax(0, 1fr))` }}>
        {data.cells.flatMap((row, r) =>
          row.map((c, ci) => {
            const key = `${r},${ci}`;
            if (c.t === "#") return <div key={key} className="aspect-square rounded-sm bg-[#3B2410]" />;
            if (c.t === "C")
              return (
                <div key={key} className="relative flex aspect-square flex-col justify-center gap-px overflow-hidden rounded-sm bg-[#8A5A22] p-[2px] text-center text-[7.5px] font-semibold leading-[1.05] text-white">
                  {c.r && <span className="line-clamp-3">→ {c.r}</span>}
                  {c.d && <span className="line-clamp-3">↓ {c.d}</span>}
                </div>
              );
            return (
              <div key={key} className={`relative aspect-square rounded-sm ${c.k ? "bg-[#F5D98B]" : "bg-white"}`}>
                {c.n && <span className="pointer-events-none absolute left-0.5 top-0 text-[8px] font-bold text-terracotta">{c.n}</span>}
                {c.k && <span className="pointer-events-none absolute bottom-0 right-0.5 text-[10px] font-bold text-[#8A5A22]">{CIRC[c.k - 1]}</span>}
                <input
                  ref={(el) => {
                    refs.current[key] = el;
                  }}
                  value={vals[key] ?? ""}
                  maxLength={1}
                  inputMode="text"
                  autoCapitalize="characters"
                  autoComplete="off"
                  aria-label={`Ligne ${r + 1}, colonne ${ci + 1}`}
                  onChange={(e) => update(key, e.target.value.slice(-1).toUpperCase())}
                  onFocus={(e) => e.target.select()}
                  onKeyDown={(e) => {
                    if (e.key === "Backspace" && !vals[key]) {
                      const prev = letterCells[letterCells.indexOf(key) - 1];
                      if (prev) refs.current[prev]?.focus();
                    }
                  }}
                  className="h-full w-full bg-transparent text-center font-display text-xl font-bold uppercase text-ink outline-none focus:bg-gold-soft/80"
                />
              </div>
            );
          })
        )}
      </div>
      {(data.across || data.down) && (
        <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          {data.across && (
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-terracotta">Horizontalement</p>
              <ul className="mt-1 space-y-1">{data.across.map((c) => <li key={c.n}><b>{c.n}.</b> {c.text}</li>)}</ul>
            </div>
          )}
          {data.down && (
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-terracotta">Verticalement</p>
              <ul className="mt-1 space-y-1">{data.down.map((c) => <li key={c.n}><b>{c.n}.</b> {c.text}</li>)}</ul>
            </div>
          )}
        </div>
      )}
      <p className="mt-2 text-center text-xs text-ink/60">Mot-clé : {data.cells.flat().filter((c) => c.k).sort((a, b) => a.k! - b.k!).map((c) => CIRC[c.k! - 1]).join(" ")} → {Object.keys(vals).length ? "se remplit tout seul" : "remplis la grille"}</p>
    </div>
  );
}

const COLORS = ["#F5B7B1", "#AED6F1", "#A9DFBF", "#F9E79F", "#D7BDE2", "#F8C471", "#A3E4D7", "#FADBD8"];

/** Mots mêlés : glisse le doigt (ou la souris) sur les lettres d'un mot, dans n'importe quel sens. */
export function WordSearch({ raw }: { raw: string }) {
  const data = useMemo<{ grid: string[]; words: string[] } | null>(() => {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }, [raw]);
  const [found, setFound] = useState<Record<string, string[]>>({});
  const [sel, setSel] = useState<string[]>([]);
  const start = useRef<[number, number] | null>(null);
  if (!data) return <p className="text-sm text-red-600">Grille invalide.</p>;
  const N = data.grid.length;

  const cellAt = (e: React.PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const v = el?.dataset?.cell;
    return v ? (v.split(",").map(Number) as [number, number]) : null;
  };
  const line = (a: [number, number], b: [number, number]): string[] | null => {
    const dr = Math.sign(b[0] - a[0]);
    const dc = Math.sign(b[1] - a[1]);
    const len = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) + 1;
    if (Math.abs(b[0] - a[0]) !== 0 && Math.abs(b[1] - a[1]) !== 0 && Math.abs(b[0] - a[0]) !== Math.abs(b[1] - a[1])) return null;
    return Array.from({ length: len }, (_, i) => `${a[0] + dr * i},${a[1] + dc * i}`);
  };
  const down = (e: React.PointerEvent) => {
    const c = cellAt(e);
    if (!c) return;
    start.current = c;
    setSel([`${c[0]},${c[1]}`]);
  };
  const move = (e: React.PointerEvent) => {
    if (!start.current) return;
    const c = cellAt(e);
    if (!c) return;
    const l = line(start.current, c);
    if (l) setSel(l);
  };
  const up = () => {
    if (start.current && sel.length > 1) {
      const text = sel.map((k) => data.grid[+k.split(",")[0]][+k.split(",")[1]]).join("");
      const w = data.words.find((x) => !found[x] && (x === text || x === [...text].reverse().join("")));
      if (w) setFound((f) => ({ ...f, [w]: sel }));
    }
    start.current = null;
    setSel([]);
  };

  const foundCells = new Map<string, string>();
  Object.entries(found).forEach(([w, cells]) => cells.forEach((k) => foundCells.set(k, COLORS[data.words.indexOf(w) % COLORS.length])));
  const done = Object.keys(found).length === data.words.length;

  return (
    <div className="mt-3">
      <div
        className="mx-auto grid max-w-xs touch-none select-none gap-[2px] rounded-xl bg-white p-1.5 shadow-inner"
        style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerLeave={up}
      >
        {data.grid.flatMap((row, r) =>
          [...row].map((ch, c) => {
            const k = `${r},${c}`;
            const inSel = sel.includes(k);
            return (
              <div
                key={k}
                data-cell={k}
                className="flex aspect-square items-center justify-center rounded-md font-display text-lg font-bold"
                style={{ background: inSel ? "#F5D98B" : foundCells.get(k) ?? "#F6F1E7", outline: inSel ? "2px solid #C84B31" : undefined }}
              >
                {ch}
              </div>
            );
          })
        )}
      </div>
      <ul className="mt-3 flex flex-wrap justify-center gap-1.5 text-sm">
        {data.words.map((w, i) => (
          <li key={w} className={`rounded-full px-2.5 py-0.5 font-semibold ${found[w] ? "line-through" : ""}`} style={{ background: found[w] ? COLORS[i % COLORS.length] : "#EFE7D8" }}>
            {w}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-center text-xs text-ink/60">
        {done ? "Tous les mots sont trouvés ! Lis les lettres non colorées, de gauche à droite et de haut en bas 👀" : `${Object.keys(found).length} / ${data.words.length} mots trouvés — glisse sur les lettres`}
      </p>
    </div>
  );
}
