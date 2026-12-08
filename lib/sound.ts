/** Petit carillon (Web Audio) + vibration. Désactivable (clé localStorage pc_sound = "off"). */
export function soundEnabled(): boolean {
  try {
    return localStorage.getItem("pc_sound") !== "off";
  } catch {
    return true;
  }
}
export function setSoundEnabled(on: boolean) {
  try {
    localStorage.setItem("pc_sound", on ? "on" : "off");
  } catch {
    /* ignore */
  }
}

export function playOpen() {
  if (!soundEnabled()) return;
  try {
    navigator.vibrate?.([30, 40, 30]);
  } catch {
    /* ignore */
  }
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    const t0 = ctx.currentTime;
    [1318.5, 1568, 2093].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0, t0 + i * 0.11);
      g.gain.linearRampToValueAtTime(0.16, t0 + i * 0.11 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.11 + 0.9);
      o.connect(g).connect(ctx.destination);
      o.start(t0 + i * 0.11);
      o.stop(t0 + i * 0.11 + 1);
    });
    setTimeout(() => ctx.close().catch(() => undefined), 1800);
  } catch {
    /* ignore */
  }
}
