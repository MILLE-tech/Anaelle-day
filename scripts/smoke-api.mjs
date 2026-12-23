// Test de bout en bout de l'API (serveur lancé) : npm run test:api [http://localhost:3000]
const B = process.argv[2] ?? "http://localhost:3000";
let fail = 0;
const ok = (c, m) => { console.log(`${c ? "✓" : "✗"} ${m}`); if (!c) fail++; };
const j = async (r) => r.json().catch(() => ({}));

const c = await j(await fetch(`${B}/api/calendars`, { method: "POST", body: "{}", headers: { "content-type": "application/json" } }));
const H = { "x-edit-token": c.editToken, "content-type": "application/json" };
ok(!!c.slug, "création du brouillon");
ok((await fetch(`${B}/api/calendars/${c.slug}`)).status === 404, "brouillon invisible sans token");
await fetch(`${B}/api/calendars/${c.slug}/days/2`, { method: "PUT", headers: H, body: JSON.stringify({ type: "NOTE", title: "SECRET", message: "SECRET", second: { type: "SCRATCH", title: "SECRET2", message: "SECRET2" } }) });
const d1 = await j(await fetch(`${B}/api/calendars/${c.slug}/days/1`, { method: "PUT", headers: H, body: JSON.stringify({ type: "NOTE", title: "A", message: "B", second: { type: "SCRATCH", title: "C", message: "D" } }) }));
ok(d1.second?.type === "SCRATCH" && d1.second.message === "D", "2e contenu enregistré");
ok((await fetch(`${B}/api/calendars/${c.slug}/publish`, { method: "POST", headers: H, body: "{}" })).ok, "publication gratuite");
const sim = await j(await fetch(`${B}/api/calendars/${c.slug}?simulate=15`));
ok(sim.currentDay !== 15, "simulation ignorée sans token (anti-triche)");
const simOwner = await j(await fetch(`${B}/api/calendars/${c.slug}?simulate=1&token=${c.editToken}`));
ok(simOwner.currentDay === 1 && simOwner.days[1].message === null, "simulation créateur : case 2 masquée");
ok(!JSON.stringify(simOwner).includes("SECRET"), "aucune fuite du contenu futur");
ok((await fetch(`${B}/api/calendars/${c.slug}/open/9?simulate=1&token=${c.editToken}`, { method: "POST" })).status === 403, "ouverture d'une case future refusée");
const open1 = await j(await fetch(`${B}/api/calendars/${c.slug}/open/1?simulate=1&token=${c.editToken}`, { method: "POST" }));
ok(open1.second?.title === "C", "2e contenu renvoyé à l'ouverture");
const real = await j(await fetch(`${B}/api/calendars/${c.slug}?token=${c.editToken}`));
ok(real.editable === false, "vue destinataire par défaut même avec token (pas d'édition)");
ok((await fetch(`${B}/api/upload`, { method: "POST", body: new FormData() })).status === 401, "upload sans token refusé");

// --- bonus / indices / réponses ---
const pt = (body) => fetch(`${B}/api/calendars/${c.slug}`, { method: "PATCH", headers: H, body: JSON.stringify(body) });
await pt({ bonusEnabled: true, bonusTitle: "BTITLE", bonusMessage: "BSECRET" });
await fetch(`${B}/api/calendars/${c.slug}/days/24`, { method: "PUT", headers: H, body: JSON.stringify({ type: "NOTE", message: "x", hint: "HINT24" }) });
const lockedView = await j(await fetch(`${B}/api/calendars/${c.slug}`));
ok(lockedView.bonus?.unlocked === false && lockedView.bonus.message === null, "bonus : contenu masqué avant l'heure");
ok(!JSON.stringify(lockedView).includes("BSECRET"), "bonus : aucune fuite");
ok(lockedView.days[23].hint === "HINT24" && lockedView.days[23].message === null, "indice visible, contenu masqué");
ok((await fetch(`${B}/api/calendars/${c.slug}/bonus`, { method: "POST" })).status === 403, "bonus : ouverture refusée avant l'heure");
ok((await fetch(`${B}/api/calendars/${c.slug}/bonus?simulate=26`, { method: "POST" })).status === 403, "bonus : simulation sans token refusée");
const bOpen = await j(await fetch(`${B}/api/calendars/${c.slug}/bonus?simulate=26&token=${c.editToken}`, { method: "POST" }));
ok(bOpen.message === "BSECRET", "bonus : ouvert en simulation créateur");
const rp = await fetch(`${B}/api/calendars/${c.slug}/reply/1?simulate=1&token=${c.editToken}`, { method: "POST", body: JSON.stringify({ reply: "❤️" }), headers: { "content-type": "application/json" } });
ok(rp.ok, "réponse en simulation acceptée (non enregistrée)");
ok((await fetch(`${B}/api/calendars/${c.slug}/reply/24`, { method: "POST", body: JSON.stringify({ reply: "x" }), headers: { "content-type": "application/json" } })).status === 403, "réponse sur case future refusée");
const ed = await j(await fetch(`${B}/api/calendars/${c.slug}?token=${c.editToken}&edit=1`));
ok(ed.bonus?.message === "BSECRET", "bonus visible dans l'éditeur");


// --- chasse (réponses jamais exposées, progression serveur) ---
const tp = (path, body, method = "POST") => fetch(`${B}/api/calendars/${c.slug}/treasure${path}`, { method, headers: H, body: JSON.stringify(body) });
await tp("", { enabled: true, final: "FINALTXT", useDefaults: true }, "PUT");
const t0 = await j(await fetch(`${B}/api/calendars/${c.slug}/treasure`));
ok(t0.total === 8 && t0.solved === 0 && t0.current?.position === 1, "chasse : démarre à l'étape 1");
ok(!JSON.stringify(t0).includes("echo") && !JSON.stringify(t0).includes("FINALTXT"), "chasse : réponse et message final masqués");
ok(t0.current.hint1 === null, "chasse : indice 1 verrouillé au départ");
const bad = await j(await tp("/answer", { answer: "nimporte" }));
ok(bad.correct === false && bad.solved === 0, "chasse : mauvaise réponse refusée");
const good = await j(await tp("/answer", { answer: "L'Écho" }));
ok(good.correct === true && good.solved === 1, "chasse : bonne réponse (accents/majuscules tolérés)");
await tp("/answer", { answer: "x" }); await tp("/answer", { answer: "x" }); await tp("/answer", { answer: "x" });
const locked = await tp("/answer", { answer: "37" });
ok(locked.status === 429, "chasse : blocage après 3 erreurs");
await tp("/reset", {});
ok((await j(await fetch(`${B}/api/calendars/${c.slug}/treasure`))).solved === 0, "chasse : réinitialisation");


// --- portail secret ---
const vp = (path, body, method = "POST") => fetch(`${B}/api/calendars/${c.slug}/vault${path}`, { method, headers: H, body: JSON.stringify(body) });
await vp("", { enabled: true, password: "Minuit", word: "Étoile", bonusNeedsWord: true, exos: ["a","b","c","d","e","f"].map((x, i) => ({ prompt: "Q" + i, answers: "r" + i })) }, "PUT");
ok((await vp("/enter", { password: "faux" })).status === 401, "portail : mauvais mot de passe refusé");
const v0 = await j(await vp("/enter", { password: "minuit" }));
ok(v0.total === 6 && v0.exos.every((e) => e.letter === null), "portail : exercices sans lettres au départ");
ok(!JSON.stringify(v0).includes("r0") && !JSON.stringify(v0).toLowerCase().includes("etoile"), "portail : réponses et mot masqués");
const exoId = v0.exos[0].id;
const wrongA = await j(await vp("/answer", { password: "minuit", id: exoId, answer: "zzz" }));
ok(wrongA.correct === false, "portail : mauvaise réponse");
const wf = await j(await vp("/final", { password: "minuit", word: "etoile" }));
ok(wf.correct === false, "portail : mot final refusé tant que tout n'est pas résolu");
for (const e of v0.exos) { const n = ["Q0","Q1","Q2","Q3","Q4","Q5"].indexOf(e.prompt); await vp("/answer", { password: "minuit", id: e.id, answer: "r" + n }); }
const v1 = await j(await vp("/enter", { password: "minuit" }));
ok(v1.solved === 6 && v1.exos.map((e) => e.letter).sort().join("") === "EEILOT", "portail : lettres révélées après résolution");
ok((await j(await vp("/final", { password: "minuit", word: "Étoile" }))).correct === true, "portail : mot final accepté");
const bn = await fetch(`${B}/api/calendars/${c.slug}/bonus?simulate=26&token=${c.editToken}`, { method: "POST", body: JSON.stringify({ word: "nope" }) });
ok(bn.status === 403, "bonus : mot requis");
ok((await j(await fetch(`${B}/api/calendars/${c.slug}/bonus?simulate=26&token=${c.editToken}`, { method: "POST", body: JSON.stringify({ word: "ETOILE" }) }))).message === "BSECRET", "bonus : s'ouvre avec le bon mot");
const pubView = await j(await fetch(`${B}/api/calendars/${c.slug}?simulate=26&token=${c.editToken}`));
ok(pubView.bonus.needsWord === true && pubView.bonus.message === null, "bonus : contenu non exposé tant que le mot n'est pas donné");

process.exit(fail ? 1 : 0);
