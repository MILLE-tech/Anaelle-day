"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { api, setToken } from "@/lib/client";

export default function CreateButton({ label = "Créer son calendrier", className = "btn btn-primary text-base py-4 px-8" }: { label?: string; className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = async () => {
    setBusy(true);
    setError(null);
    try {
      const { slug, editToken } = await api<{ slug: string; editToken: string }>("/api/calendars", {
        method: "POST",
        body: JSON.stringify({}),
      });
      setToken(slug, editToken);
      router.push(`/creer/${slug}?token=${editToken}`);
    } catch {
      setError("Création impossible, réessaie.");
      setBusy(false);
    }
  };

  return (
    <span className="inline-flex flex-col items-center gap-2">
      <button onClick={create} disabled={busy} className={className}>
        <Sparkles size={18} /> {busy ? "Préparation de tes 24 cases…" : label}
      </button>
      {error && <span className="text-sm text-terracotta">{error}</span>}
    </span>
  );
}
