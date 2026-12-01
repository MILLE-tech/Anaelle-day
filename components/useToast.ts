"use client";
import { useCallback, useRef, useState } from "react";

export function useToast() {
  const [message, setMessage] = useState<string | null>(null);
  const t = useRef<ReturnType<typeof setTimeout>>();
  const show = useCallback((m: string, ms = 2600) => {
    setMessage(m);
    clearTimeout(t.current);
    t.current = setTimeout(() => setMessage(null), ms);
  }, []);
  return { message, show };
}
