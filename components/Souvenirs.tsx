"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { api, getToken } from "@/lib/client";
import type { BoxItem, CalendarDTO } from "@/lib/types";
import { deName } from "@/lib/names";
import FallingItems from "./FallingItems";

function Item({ it }: { it: BoxItem }) {
  return (
    <div className="mt-2">
      {it.title && <p className="font-display text-lg font-semibold text-fir">{it.title}</p>}
      {it.type === "PHOTO" && it.mediaUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={it.mediaUrl} alt={it.title ?? "Photo"} className="mt-2 max-h-72 rounded-xl border-4 border-white object-cover shadow-soft" />
      )}
      {it.type === "VOICE" && it.mediaUrl && <audio controls src={it.mediaUrl} className="no-print mt-2 w-full" />}
      {it.type === "VOICE" && <p className="mt-1 text-sm text-ink/60 print:block">🎙️ Message vocal</p>}
      {it.type === "MUSIC" && it.musicLink && <p className="mt-1 break-all text-sm text-ink/70">🎵 {it.musicLink}</p>}
      {it.message && <p className="mt-1 whitespace-pre-wrap text-ink/80">{it.message}</p>}
    </div>
  );
}

/** Récapitulatif imprimable / PDF de toutes les cases déjà débloquées. */
export default function Souvenirs({ slug, preview, tokenParam }: { slug: string; preview: boolean; tokenParam: string | null }) {
  const [cal, setCal] = useState<CalendarDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [design, setDesign] = useState<string | null>(null);
  useEffect(() => {
    try {
      setDesign(localStorage.getItem("pc_design"));
    } catch {
      /* ignore */
    }
  }, []);
  useEffect(() => {
    const q = new URLSearchParams();
    if (preview) q.set("preview", "1");
    const tk = tokenParam ?? getToken(slug);
    if (tk) q.set("token", tk);
    api<CalendarDTO>(`/api/calendars/${slug}?${q}`).then(setCal, (e) => setError((e as Error).message));
  }, [slug, preview, tokenParam]);

  if (error) return <main className="p-8 text-center">{error}</main>;
  if (!cal) return <main className="p-8 text-center text-ink/60">Chargement…</main>;
  const days = cal.days.filter((d) => !d.locked);
  const dsg = design ?? cal.defaultDesign;
  const bg = dsg === "noel" ? "noel-bg text-white" : dsg === "scrap" ? "cork text-[#3B2410]" : "paper-texture";
  const head = dsg === "noel" ? "text-white" : "text-fir";
  return (
    <main className={`min-h-screen px-4 py-6 ${bg}`}>
      {dsg === "noel" && <FallingItems />}
      <div className="relative z-10 mx-auto max-w-2xl">
      <div className="no-print mb-4 flex items-center justify-between">
        <Link href={`/c/${slug}${preview ? "?preview=1" : ""}`} className={`flex items-center gap-1 text-sm font-semibold ${dsg === "noel" ? "text-[#F5D98B]" : "text-fir"}`}><ArrowLeft size={16} /> Retour</Link>
        <button onClick={() => window.print()} className="btn btn-primary !py-2 text-sm"><Printer size={16} /> Télécharger en PDF</button>
      </div>
      <div id="souvenirs">
        <h1 className={`text-center font-display text-4xl font-semibold ${head}`}>
          {cal.recipientName ? `Les souvenirs de ${cal.recipientName}` : "Mes souvenirs"}
        </h1>
        {cal.senderName && <p className={`mt-1 text-center ${dsg === "noel" ? "text-white/80" : "text-ink/60"}`}>avec tout l&apos;amour {deName(cal.senderName)} ✨</p>}
        <div className="mt-6 space-y-4">
          {days.map((d) => (
            <section key={d.dayNumber} className="avoid-break rounded-2xl border border-line bg-white p-4">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-terracotta font-display text-lg font-semibold text-white">{d.dayNumber}</span>
                <div className="min-w-0 flex-1">
                  <Item it={d} />
                  {d.second && <Item it={d.second} />}
                  {d.reply && <p className="mt-3 rounded-xl bg-gold-soft/70 p-2 text-sm">💌 Ma réponse : {d.reply}</p>}
                </div>
              </div>
            </section>
          ))}
          {days.length === 0 && <p className="text-center opacity-70">Aucune case débloquée pour le moment.</p>}
        </div>
      </div>
      </div>
    </main>
  );
}
