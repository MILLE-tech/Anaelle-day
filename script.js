(() => {
  const yesBtn = document.getElementById("yesBtn");
  const noBtn  = document.getElementById("noBtn");
  if (!yesBtn || !noBtn) return;

  const rand  = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  const MARGIN = 16;
  const FLEE_DISTANCE = 160;

  function getSize() {
    // sécurité si le layout n'est pas encore "stable"
    const bw = Math.max(90, noBtn.offsetWidth || 0);
    const bh = Math.max(52, noBtn.offsetHeight || 0);
    return { bw, bh };
  }

  function setNoPos(x, y) {
    const { bw, bh } = getSize();
    const maxX = window.innerWidth  - bw - MARGIN;
    const maxY = window.innerHeight - bh - MARGIN;

    const cx = clamp(x, MARGIN, Math.max(MARGIN, maxX));
    const cy = clamp(y, MARGIN, Math.max(MARGIN, maxY));

    noBtn.style.left = `${cx}px`;
    noBtn.style.top  = `${cy}px`;
    noBtn.style.right = "auto";
    noBtn.style.bottom = "auto";
    noBtn.style.transform = "translate(0,0)";
  }

  function isOffscreen() {
    const r = noBtn.getBoundingClientRect();
    return (
      r.right < 6 ||
      r.bottom < 6 ||
      r.left > window.innerWidth - 6 ||
      r.top > window.innerHeight - 6 ||
      r.left < 0 || r.top < 0 ||
      r.right > window.innerWidth || r.bottom > window.innerHeight
    );
  }

  function jumpNo(avoidX = null, avoidY = null) {
    const { bw, bh } = getSize();
    const maxX = window.innerWidth  - bw - MARGIN;
    const maxY = window.innerHeight - bh - MARGIN;

    // on essaie plusieurs positions et on prend celle la plus loin de la souris
    let best = null;
    for (let i = 0; i < 25; i++) {
      const x = rand(MARGIN, Math.max(MARGIN, maxX));
      const y = rand(MARGIN, Math.max(MARGIN, maxY));

      const cx = x + bw / 2;
      const cy = y + bh / 2;
      const dMouse = (avoidX == null || avoidY == null) ? 99999 : Math.hypot(cx - avoidX, cy - avoidY);

      if (!best || dMouse > best.dMouse) best = { x, y, dMouse };
    }

    setNoPos(best.x, best.y);
  }

  // jamais cliquable
  noBtn.addEventListener("click", (e) => e.preventDefault());

  // placement initial visible (coin bas-droite -> converti en left/top)
  requestAnimationFrame(() => {
    const r = noBtn.getBoundingClientRect();
    setNoPos(r.left, r.top);
  });

  // fuite à l'approche
  window.addEventListener("mousemove", (e) => {
    const r = noBtn.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const d = Math.hypot(e.clientX - cx, e.clientY - cy);
    if (d < FLEE_DISTANCE) jumpNo(e.clientX, e.clientY);
  });

  // mobile : fuite au toucher
  noBtn.addEventListener("touchstart", (e) => {
    e.preventDefault();
    const t = e.touches?.[0];
    jumpNo(t?.clientX ?? null, t?.clientY ?? null);
  }, { passive: false });

  // garde-fou anti-disparition : si offscreen, on le ramène
  setInterval(() => {
    if (isOffscreen()) jumpNo();
  }, 350);

  // resize/rotation
  window.addEventListener("resize", () => {
    requestAnimationFrame(() => {
      const r = noBtn.getBoundingClientRect();
      setNoPos(r.left, r.top);
      if (isOffscreen()) jumpNo();
    });
  });

  // OUI : texte change + grossit -> takeover -> yes.html
  const steps = [
    "OUI 💖",
    "T’es sûre ? 😳",
    "Genre vraiment ? 🥺",
    "Encore un clic 🙈",
    "Dis-le fort 😍",
    "PLUS FORT 💞",
    "ALLEZ 😭",
    "OK C’EST CLAIR 😳💘",
    "TU LE VEUX 😏",
    "OUI OUI OUI 💖💖",
    "OK J’AI COMPRIS 😭💞"
  ];
  let step = 0;

  yesBtn.style.willChange = "transform";
  yesBtn.style.transition = "transform 0.35s ease, font-size 0.35s ease";

  yesBtn.addEventListener("click", () => {
    step = Math.min(step + 1, steps.length - 1);
    yesBtn.textContent = steps[step];

    const scale = 1 + step * 0.22;
    yesBtn.style.transform = `scale(${scale})`;

    yesBtn.animate(
      [
        { transform: `scale(${scale})` },
        { transform: `scale(${scale * 1.06})` },
        { transform: `scale(${scale})` }
      ],
      { duration: 220 }
    );

    if (step === steps.length - 1) {
      yesBtn.style.position = "fixed";
      yesBtn.style.left = "50%";
      yesBtn.style.top = "50%";
      yesBtn.style.zIndex = "9999";
      yesBtn.style.fontSize = "28px";
      yesBtn.style.transform = "translate(-50%, -50%) scale(1)";

      requestAnimationFrame(() => {
        const scaleToCover =
          Math.max(
            window.innerWidth / yesBtn.offsetWidth,
            window.innerHeight / yesBtn.offsetHeight
          ) * 1.35;

        yesBtn.style.transform = `translate(-50%, -50%) scale(${scaleToCover})`;
      });

      setTimeout(() => {
        window.location.href = "yes.html";
      }, 750);
    }
  });
})();
