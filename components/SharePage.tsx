"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { Check, Copy, Eye, Lock, MessageCircle, Pencil, Printer } from "lucide-react";
import { api, getToken, setToken } from "@/lib/client";
import type { CalendarDTO } from "@/lib/types";
import Toast from "./Toast";
import { useToast } from "./useToast";

export default function SharePage({ slug, tokenParam }: { slug: string; tokenParam: string | null }) {
  const toast = useToast();
  const [token, setTok] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [cal, setCal] = useState<CalendarDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [upgrading, setUpgrading] = useState(false);
  const [url, setUrl] = useState("");

  useEffect(() => {
    const t = tokenParam ?? getToken(slug);
    if (tokenParam) setToken(slug, tokenParam);
    setTok(t);
    setUrl(`${location.origin}/c/${slug}`);
    setReady(true);
  }, [slug, tokenParam]);

  useEffect(() => {
    if (!token) return;
    api<CalendarDTO>(`/api/calendars/${slug}?token=${token}`).then(setCal).catch((e) => setError(e.message));
  }, [slug, token]);

  useEffect(() => {
    if (!url) return;
    QRCode.toDataURL(url, { width: 520, margin: 1, color: { dark: "#2D4739", light: "#FFFFFF" } }).then(setQr).catch(() => undefined);
  }, [url]);

  if (!ready) return null;
  if (!token || error)
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-display text-3xl">🔒 Accès réservé</p>
        <p className="text-ink/70">{error ?? "Lien d'édition manquant dans ce navigateur."}</p>
        <Link href="/" className="btn btn-primary">Accueil</Link>
      </main>
    );
  if (!cal) return <main className="flex min-h-screen items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-gold border-t-terracotta" /></main>;

  if (cal.status !== "PUBLISHED")
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-display text-3xl">Pas encore publié</p>
        <p className="text-ink/70">Publie ton calendrier pour obtenir le lien de partage.</p>
        <Link href={`/creer/${slug}`} className="btn btn-primary">Retour à l&apos;éditeur</Link>
      </main>
    );

  const name = cal.recipientName || "toi";
  const premium = cal.plan === "PREMIUM";
  const waText = `🎄 ${cal.recipientName ? cal.recipientName + ", t" : "T"}on calendrier de l'Avent t'attend ! 24 petites surprises à ouvrir jusqu'à Noël${cal.senderName ? ` (de la part de ${cal.senderName})` : ""} 🎁\n${url}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.show("Lien copié ✓");
    } catch {
      toast.show("Copie impossible : sélectionne le lien manuellement");
    }
  };

  const upgrade = async () => {
    setUpgrading(true);
    try {
      await new Promise((r) => setTimeout(r, 600));
      await api(`/api/calendars/${slug}/publish`, { method: "POST", token, body: JSON.stringify({ plan: "PREMIUM" }) });
      setCal({ ...cal, plan: "PREMIUM" });
      toast.show("Premium activé (paiement simulé) ✨");
    } catch (e) {
      toast.show((e as Error).message);
    } finally {
      setUpgrading(false);
    }
  };

  return (
    <main className="paper-texture mx-auto min-h-screen max-w-2xl px-4 pb-16 pt-6">
      <Toast message={toast.message} />
      <div className="no-print">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" className="font-display text-xl font-semibold text-terracotta">Petites Cases</Link>
          <Link href={`/creer/${slug}`} className="flex items-center gap-1 text-sm text-ink/70"><Pencil size={14} /> Modifier</Link>
        </div>

        <div className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-fir text-white"><Check /></div>
          <h1 className="font-display text-3xl font-semibold text-fir sm:text-4xl">C&apos;est publié ! 🎉</h1>
          <p className="mt-2 text-ink/70">Envoie le lien à {cal.recipientName || "ton destinataire"} : chaque case s&apos;ouvrira au bon jour.</p>
        </div>

        <section className="card mt-6 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Lien du calendrier</p>
          <input readOnly value={url} onFocus={(e) => e.target.select()} className="input mt-2 text-sm" />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button onClick={copy} className="btn btn-ghost"><Copy size={16} /> Copier le lien</button>
            <a href={`https://wa.me/?text=${encodeURIComponent(waText)}`} target="_blank" rel="noreferrer" className="btn bg-[#25D366] text-white">
              <MessageCircle size={16} /> Envoyer sur WhatsApp
            </a>
          </div>
          <a href={`/c/${slug}`} target="_blank" rel="noreferrer" className="btn btn-fir mt-2 w-full"><Eye size={16} /> Ouvrir comme le destinataire</a>
        </section>
      </div>

      <section className="mt-8">
        <h2 className="no-print font-display text-2xl font-semibold">Carte cadeau imprimable</h2>
        <p className="no-print mb-3 text-sm text-ink/70">À glisser dans une enveloppe ou sous le sapin : le QR code ouvre le calendrier.</p>

        <div className="relative">
          <div
            id="print-card"
            className={`overflow-hidden rounded-3xl border-2 border-gold bg-white p-6 text-center shadow-soft ${premium ? "" : "pointer-events-none select-none blur-[3px]"}`}
          >
            <div className="rounded-2xl border border-dashed border-gold p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-terracotta">Petites Cases · Noël</p>
              <h3 className="mt-3 font-display text-3xl font-semibold leading-tight text-fir">
                Un calendrier de l&apos;Avent t&apos;attend, {name}…
              </h3>
              <p className="mt-2 text-ink/70">24 petites surprises à ouvrir, une par jour, jusqu&apos;à Noël.</p>
              {qr && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qr} alt="QR code du calendrier" className="mx-auto my-5 h-52 w-52 rounded-2xl border border-line p-2" />
              )}
              <p className="text-sm font-medium text-ink/80">Scanne-moi avec ton téléphone 📱</p>
              <p className="mt-1 break-all text-[11px] text-ink/50">{url}</p>
              {cal.senderName && <p className="mt-4 font-display text-lg italic text-terracotta">Avec tout mon amour, {cal.senderName} ❤️</p>}
            </div>
          </div>
          {!premium && (
            <div className="no-print absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-3xl bg-white/70 p-4 text-center">
              <Lock className="text-terracotta" />
              <p className="font-semibold">La carte QR code est incluse dans la formule Premium</p>
              <button onClick={upgrade} disabled={upgrading} className="btn btn-primary">
                {upgrading ? "Activation…" : "Activer Premium (+3,00 € — simulé)"}
              </button>
            </div>
          )}
        </div>

        {premium && (
          <button onClick={() => window.print()} className="btn btn-primary no-print mt-4 w-full">
            <Printer size={18} /> Imprimer / Sauvegarder en PDF
          </button>
        )}
      </section>
    </main>
  );
}
