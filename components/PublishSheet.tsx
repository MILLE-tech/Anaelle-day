"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Gift, QrCode, X } from "lucide-react";
import { api } from "@/lib/client";
import type { CalendarDTO } from "@/lib/types";

export default function PublishSheet({
  slug,
  token,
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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const publish = async () => {
    setBusy(true);
    setError(null);
    try {
      await api(`/api/calendars/${slug}/publish`, { method: "POST", token, body: JSON.stringify({}) });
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
        className="w-full max-w-lg rounded-t-3xl bg-paper p-5 shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-fir">Publier et offrir</h2>
            <p className="text-sm text-ink/70">{filled} / 24 cases prêtes · 100 % gratuit</p>
          </div>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-line" aria-label="Fermer"><X size={20} /></button>
        </div>
        <ul className="mt-4 space-y-2 rounded-2xl bg-white p-4 text-sm">
          <li>🎁 Lien de partage + envoi WhatsApp</li>
          <li>🎵 Cases musique, vocaux, photos, bons à gratter</li>
          <li className="flex items-center gap-2"><QrCode size={15} /> Carte cadeau QR code imprimable</li>
        </ul>
        {filled < 24 && <p className="mt-3 text-sm text-ink/60">Il reste des cases à compléter : tu pourras les modifier même après publication.</p>}
        {error && <p className="mt-2 text-sm text-terracotta">{error}</p>}
        <button onClick={publish} disabled={busy} className="btn btn-primary mt-4 w-full py-4 text-base">
          <Gift size={18} /> {busy ? "Publication…" : "Publier mon calendrier"}
        </button>
      </motion.div>
    </motion.div>
  );
}
