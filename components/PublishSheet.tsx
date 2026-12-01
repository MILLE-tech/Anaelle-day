"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Check, CreditCard, QrCode, Music, X } from "lucide-react";
import { api } from "@/lib/client";
import type { CalendarDTO, Plan } from "@/lib/types";

const PLANS = [
  {
    id: "ESSENTIAL" as const,
    name: "Essentiel",
    price: "4,99 €",
    features: ["24 cases : mots doux, photos, vocaux, bons à gratter", "Lien de partage + WhatsApp", "Ouverture jour après jour"],
  },
  {
    id: "PREMIUM" as const,
    name: "Premium",
    price: "7,99 €",
    badge: "Le plus offert",
    features: ["Tout l'Essentiel", "Cases musique (Spotify / YouTube)", "Carte cadeau QR code imprimable"],
  },
];

export default function PublishSheet({
  slug,
  token,
  cal,
  filled,
  onClose,
  onDone,
}: {
  slug: string;
  token: string;
  cal: CalendarDTO;
  filled: number;
  onClose: () => void;
  onDone: () => void;
}) {
  const [plan, setPlan] = useState<Exclude<Plan, "FREE_DRAFT">>(cal.plan === "ESSENTIAL" ? "ESSENTIAL" : "PREMIUM");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const musicCount = cal.days.filter((d) => d.type === "MUSIC").length;
  const current = PLANS.find((p) => p.id === plan)!;

  const pay = async () => {
    setBusy(true);
    setError(null);
    try {
      await new Promise((r) => setTimeout(r, 700)); // petit délai "paiement"
      await api(`/api/calendars/${slug}/publish`, { method: "POST", token, body: JSON.stringify({ plan }) });
      onDone();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 260 }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[94vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-paper p-5 shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-fir">Publier et offrir</h2>
            <p className="text-sm text-ink/70">{filled} / 24 cases prêtes · choisis ta formule</p>
          </div>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-line" aria-label="Fermer"><X size={20} /></button>
        </div>

        <div className="mt-4 space-y-3">
          {PLANS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPlan(p.id)}
              className={`relative w-full rounded-2xl border-2 p-4 text-left transition ${plan === p.id ? "border-terracotta bg-white shadow-soft" : "border-line bg-white/60"}`}
            >
              {"badge" in p && <span className="absolute -top-2.5 right-4 rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-bold">{p.badge}</span>}
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-semibold">{p.name}</span>
                <span className="font-display text-xl font-semibold text-terracotta">{p.price}</span>
              </div>
              <ul className="mt-2 space-y-1 text-sm text-ink/80">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2"><Check size={15} className="mt-0.5 shrink-0 text-fir" /> {f}</li>
                ))}
              </ul>
            </button>
          ))}
        </div>

        {plan === "ESSENTIAL" && musicCount > 0 && (
          <p className="mt-3 flex gap-2 rounded-xl bg-gold-soft p-3 text-sm">
            <Music size={16} className="mt-0.5 shrink-0" /> Tu as {musicCount} case{musicCount > 1 ? "s" : ""} musique : avec l&apos;Essentiel, seul le texte sera affiché (pas le lien).
          </p>
        )}
        {plan === "PREMIUM" && (
          <p className="mt-3 flex gap-2 rounded-xl bg-fir-soft p-3 text-sm text-fir">
            <QrCode size={16} className="mt-0.5 shrink-0" /> Ta carte cadeau avec QR code sera disponible juste après la publication.
          </p>
        )}

        <div className="mt-4 rounded-2xl border border-dashed border-line bg-white p-3 text-xs text-ink/60">
          🧪 Mode démo : aucun vrai paiement. Le bouton ci-dessous simule le règlement de {current.price} et publie instantanément.
        </div>

        {error && <p className="mt-2 text-sm text-terracotta">{error}</p>}

        <button onClick={pay} disabled={busy} className="btn btn-primary mt-4 w-full py-4 text-base">
          <CreditCard size={18} /> {busy ? "Traitement…" : `Simuler le paiement et publier (${current.price})`}
        </button>
      </motion.div>
    </motion.div>
  );
}
