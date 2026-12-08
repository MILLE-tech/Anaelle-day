"use client";
import { useState } from "react";
import { Send } from "lucide-react";
import { api } from "@/lib/client";

const QUICK = ["❤️", "😂", "🥹", "🤗", "😍"];

export default function ReplyBox({ url, initial, onSaved }: { url: string; initial: string; onSaved: (r: string) => void }) {
  const [text, setText] = useState(initial);
  const [sent, setSent] = useState(!!initial);
  const [busy, setBusy] = useState(false);
  const send = async (value: string) => {
    setBusy(true);
    try {
      await api(url, { method: "POST", body: JSON.stringify({ reply: value }) });
      setText(value);
      setSent(!!value.trim());
      onSaved(value.trim());
    } catch {
      /* ignore */
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mt-5 rounded-2xl border border-line bg-white/70 p-3 text-left">
      <p className="text-xs font-semibold text-ink/60">Une petite réponse ? 💌</p>
      <div className="mt-2 flex gap-1.5">
        {QUICK.map((e) => (
          <button key={e} disabled={busy} onClick={() => send(e)} className="rounded-full border border-line bg-white px-2.5 py-1 text-lg active:scale-90">
            {e}
          </button>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <input
          value={text}
          maxLength={500}
          onChange={(e) => {
            setText(e.target.value);
            setSent(false);
          }}
          placeholder="Écris un petit mot…"
          className="input flex-1 !py-2 text-sm"
        />
        <button disabled={busy || !text.trim()} onClick={() => send(text)} className="btn btn-fir !px-3" aria-label="Envoyer">
          <Send size={16} />
        </button>
      </div>
      {sent && <p className="mt-1.5 text-xs text-fir">Envoyé ✓ — il/elle le verra dans l&apos;éditeur.</p>}
    </div>
  );
}
