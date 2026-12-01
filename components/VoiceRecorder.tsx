"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Mic, RotateCcw, Square, Trash2 } from "lucide-react";
import AudioPlayer from "./AudioPlayer";

const MAX_SECONDS = 60;

interface Props {
  currentUrl: string | null;
  onUpload: (blob: Blob) => Promise<void>;
  onRemove: () => void;
}

export default function VoiceRecorder({ currentUrl, onUpload, onRemove }: Props) {
  const [state, setState] = useState<"idle" | "recording" | "review">("idle");
  const [seconds, setSeconds] = useState(0);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [levels, setLevels] = useState<number[]>(Array(24).fill(0.1));

  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const stream = useRef<MediaStream | null>(null);
  const timer = useRef<ReturnType<typeof setInterval>>();
  const raf = useRef<number>();
  const audioCtx = useRef<AudioContext | null>(null);
  const startedAt = useRef(0);

  const cleanup = useCallback(() => {
    clearInterval(timer.current);
    if (raf.current) cancelAnimationFrame(raf.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    audioCtx.current?.close().catch(() => undefined);
    audioCtx.current = null;
  }, []);

  useEffect(() => () => cleanup(), [cleanup]);
  useEffect(() => () => { if (blobUrl) URL.revokeObjectURL(blobUrl); }, [blobUrl]);

  const stop = useCallback(() => {
    if (recorder.current && recorder.current.state !== "inactive") recorder.current.stop();
  }, []);

  const start = async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("L'enregistrement audio n'est pas supporté par ce navigateur.");
      return;
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = s;
      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"].find((m) =>
        MediaRecorder.isTypeSupported(m)
      );
      const rec = new MediaRecorder(s, mime ? { mimeType: mime } : undefined);
      chunks.current = [];
      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      rec.onstop = () => {
        const b = new Blob(chunks.current, { type: rec.mimeType || "audio/webm" });
        cleanup();
        setBlob(b);
        setBlobUrl(URL.createObjectURL(b));
        setState("review");
      };
      recorder.current = rec;
      rec.start(250);

      // Visualisation animée
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AC();
      audioCtx.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      ctx.createMediaStreamSource(s).connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);
      const loop = () => {
        analyser.getByteFrequencyData(buf);
        setLevels(Array.from({ length: 24 }, (_, i) => Math.max(0.08, buf[i % buf.length] / 255)));
        raf.current = requestAnimationFrame(loop);
      };
      loop();

      startedAt.current = Date.now();
      setSeconds(0);
      setState("recording");
      timer.current = setInterval(() => {
        const sec = Math.floor((Date.now() - startedAt.current) / 1000);
        setSeconds(sec);
        if (sec >= MAX_SECONDS) stop();
      }, 200);
    } catch {
      cleanup();
      setError("Micro inaccessible : autorise l'accès au micro dans ton navigateur.");
    }
  };

  const save = async () => {
    if (!blob) return;
    setSaving(true);
    try {
      await onUpload(blob);
      setBlob(null);
      setBlobUrl(null);
      setState("idle");
    } catch {
      setError("Envoi impossible, réessaie.");
    } finally {
      setSaving(false);
    }
  };

  const mmss = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div className="space-y-4">
      {state === "idle" && (
        <>
          {currentUrl && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-fir">Vocal enregistré</p>
              <AudioPlayer src={currentUrl} />
              <button onClick={onRemove} className="flex items-center gap-1 text-sm text-terracotta">
                <Trash2 size={14} /> Supprimer ce vocal
              </button>
            </div>
          )}
          <button onClick={start} className="btn btn-primary w-full">
            <Mic size={18} /> {currentUrl ? "Réenregistrer" : "Enregistrer un message (max 60 s)"}
          </button>
        </>
      )}

      {state === "recording" && (
        <div className="rounded-2xl bg-fir p-5 text-white">
          <div className="flex h-16 items-center justify-center gap-[3px]">
            {levels.map((l, i) => (
              <span key={i} className="w-1.5 rounded-full bg-gold" style={{ height: `${Math.round(l * 100)}%`, transition: "height 80ms" }} />
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500" /> Enregistrement…
            </span>
            <span className="font-mono text-lg tabular-nums">
              {mmss} <span className="text-white/50">/ 1:00</span>
            </span>
          </div>
          <button onClick={stop} className="btn mt-4 w-full bg-white text-fir">
            <Square size={16} fill="currentColor" /> Arrêter
          </button>
        </div>
      )}

      {state === "review" && blobUrl && (
        <div className="space-y-3">
          <p className="text-sm font-medium">Écoute avant de sauvegarder :</p>
          <AudioPlayer src={blobUrl} />
          <div className="flex gap-2">
            <button
              onClick={() => {
                setBlob(null);
                setBlobUrl(null);
                setState("idle");
              }}
              className="btn btn-ghost flex-1"
              disabled={saving}
            >
              <RotateCcw size={16} /> Refaire
            </button>
            <button onClick={save} className="btn btn-fir flex-1" disabled={saving}>
              {saving ? "Envoi…" : "Utiliser ce vocal"}
            </button>
          </div>
        </div>
      )}
      {error && <p className="text-sm text-terracotta">{error}</p>}
    </div>
  );
}
