// Test de bout en bout de l'API (serveur lancé) : npm run test:api [http://localhost:3000]
const B = process.argv[2] ?? "http://localhost:3000";
let fail = 0;
const ok = (c, m) => { console.log(`${c ? "✓" : "✗"} ${m}`); if (!c) fail++; };
const j = async (r) => r.json().catch(() => ({}));

const c = await j(await fetch(`${B}/api/calendars`, { method: "POST", body: "{}", headers: { "content-type": "application/json" } }));
const H = { "x-edit-token": c.editToken, "content-type": "application/json" };
ok(!!c.slug, "création du brouillon");
ok((await fetch(`${B}/api/calendars/${c.slug}`)).status === 404, "brouillon invisible sans token");
await fetch(`${B}/api/calendars/${c.slug}/days/2`, { method: "PUT", headers: H, body: JSON.stringify({ type: "NOTE", title: "SECRET", message: "SECRET" }) });
ok((await fetch(`${B}/api/calendars/${c.slug}/publish`, { method: "POST", headers: H, body: "{}" })).ok, "publication gratuite");
const sim = await j(await fetch(`${B}/api/calendars/${c.slug}?simulate=15`));
ok(sim.currentDay !== 15, "simulation ignorée sans token (anti-triche)");
const simOwner = await j(await fetch(`${B}/api/calendars/${c.slug}?simulate=1&token=${c.editToken}`));
ok(simOwner.currentDay === 1 && simOwner.days[1].message === null, "simulation créateur : case 2 masquée");
ok(!JSON.stringify(simOwner).includes("SECRET"), "aucune fuite du contenu futur");
ok((await fetch(`${B}/api/calendars/${c.slug}/open/9?simulate=1&token=${c.editToken}`, { method: "POST" })).status === 403, "ouverture d'une case future refusée");
const real = await j(await fetch(`${B}/api/calendars/${c.slug}?token=${c.editToken}`));
ok(real.editable === false, "vue destinataire par défaut même avec token (pas d'édition)");
ok((await fetch(`${B}/api/upload`, { method: "POST", body: new FormData() })).status === 401, "upload sans token refusé");
process.exit(fail ? 1 : 0);
