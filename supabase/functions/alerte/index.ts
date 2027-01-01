// Alerte sur les appareils de l'administrateur quand une demande ou une candidature arrive.
// Appelée par la base (déclencheur « alerte ») et par admin.html. Les clés sont créées ici et restent dans la table push_config.
import { b64, encrypt, vapid } from "./push.ts";

const URL_ = Deno.env.get("SUPABASE_URL")!, KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, SITE = "https://digivizo-agency.netlify.app";
const CORS = { "Access-Control-Allow-Origin": SITE, "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const reply = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

async function rest(path: string, init: RequestInit = {}) {
  const r = await fetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", Prefer: "return=representation", ...init.headers } });
  if (!r.ok) throw new Error(`${path.split("?")[0]} ${r.status}`);
  return r.json();
}

async function config() {
  let [c] = await rest("push_config?id=eq.1");
  if (!c.public_key) {
    const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]) as CryptoKeyPair;
    const row = { public_key: b64(await crypto.subtle.exportKey("raw", k.publicKey)), private_jwk: await crypto.subtle.exportKey("jwk", k.privateKey) };
    await rest("push_config?id=eq.1&public_key=is.null", { method: "PATCH", body: JSON.stringify(row) });
    [c] = await rest("push_config?id=eq.1"); // si deux appels arrivent ensemble, une seule paire de clés est gardée
  }
  return c;
}

async function send(c: { public_key: string; private_jwk: JsonWebKey }, msg: unknown) {
  const subs = await rest("push_subscriptions?select=id,endpoint,p256dh,auth");
  const res = await Promise.all(subs.map(async (s: Record<string, string>) => {
    try {
      const r = await fetch(s.endpoint, { method: "POST", signal: AbortSignal.timeout(10000), body: await encrypt(s.p256dh, s.auth, JSON.stringify(msg)),
        headers: { Authorization: await vapid(s.endpoint, c.public_key, c.private_jwk, SITE), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: "86400", Urgency: "high" } });
      if (r.status === 404 || r.status === 410) await rest(`push_subscriptions?id=eq.${s.id}`, { method: "DELETE" }); // appareil désabonné
      if (!r.ok) console.error("push", r.status, (await r.text()).slice(0, 200));
      return r.ok;
    } catch (e) { console.error("push", String(e)); return false; }
  }));
  return { appareils: res.length, envoyes: res.filter(Boolean).length };
}

async function admin(req: Request) {
  const auth = req.headers.get("authorization"); if (!auth) return false;
  const r = await fetch(`${URL_}/rest/v1/rpc/is_admin`, { method: "POST", headers: { apikey: req.headers.get("apikey") || "", Authorization: auth, "Content-Type": "application/json" }, body: "{}" });
  return r.ok && (await r.json()) === true;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return reply({ error: "method" }, 405);
  try {
    const q = await req.json().catch(() => ({}));
    if (q.action === "nouvelle") {
      const c = await config();
      if (req.headers.get("x-hook-secret") !== c.hook_secret) return reply({ error: "forbidden" }, 403);
      if (!["project_requests", "applications", "payments"].includes(q.table) || !/^[0-9a-f-]{36}$/.test(q.id)) return reply({ error: "input" }, 400);
      const [row] = await rest(`${q.table}?id=eq.${q.id}&select=full_name,${({ applications: "job_title", payments: "label,amount,test" } as Record<string, string>)[q.table] || "project_name"}`);
      if (!row) return reply({ error: "not_found" }, 404);
      if (q.table === "payments") return reply(await send(c, { title: row.test ? "Paiement d’essai reçu" : "Paiement reçu", body: `${row.full_name} : ${row.amount / 1000} DT, ${row.label}`, tag: q.id }));
      const job = q.table === "applications";
      return reply(await send(c, { title: job ? "Nouvelle candidature" : "Nouvelle demande de client", body: `${row.full_name} : ${job ? row.job_title : row.project_name}`, tag: q.id }));
    }
    if (!await admin(req)) return reply({ error: "forbidden" }, 403);
    const c = await config();
    if (q.action === "cle") return reply({ cle: c.public_key });
    if (q.action === "test") return reply(await send(c, { title: "Les alertes sont actives", body: "Vous serez prévenu ici à chaque nouvelle demande.", tag: "test" }));
    return reply({ error: "action" }, 400);
  } catch (e) { console.error(String(e)); return reply({ error: "server" }, 500); }
});
