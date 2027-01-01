// Paiement en ligne avec Flouci (docs.flouci.com). Secrets Supabase : FLOUCI_PUBLIC, FLOUCI_PRIVATE, et FLOUCI_ACTIF=oui pour ouvrir au public.
// Sans FLOUCI_ACTIF, seuls les liens créés dans l'administration marchent, et leurs paiements sont marqués « essai ».
// Le montant vient toujours de la base ou de tarifs.ts, jamais du navigateur. Un paiement n'est validé qu'après vérification chez Flouci.
import { TARIFS } from "./tarifs.ts";

const env = (k: string) => (Deno.env.get(k) || "").trim();
const URL_ = env("SUPABASE_URL"), KEY = env("SUPABASE_SERVICE_ROLE_KEY"), SITE = "https://digivizo-agency.netlify.app";
const PUB = env("FLOUCI_PUBLIC"), PRIV = env("FLOUCI_PRIVATE"), LIVE = env("FLOUCI_ACTIF").toLowerCase() === "oui", API = env("FLOUCI_API") || "https://developers.flouci.com/api/v2";
const READY = !!(PUB && PRIV);
const CORS = { "Access-Control-Allow-Origin": SITE, "Access-Control-Allow-Headers": "apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const reply = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/, PID = /^[\w-]{6,100}$/;
type Row = { id: string; label: string; amount: number; status: string; test: boolean; flouci_id: string | null; double_id: string | null };

async function rest(path: string, init: RequestInit = {}) {
  const r = await fetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", Prefer: "return=representation", ...init.headers } });
  if (!r.ok) throw new Error(`${path.split("?")[0]} ${r.status} ${(await r.text()).slice(0, 200)}`);
  return r.json();
}
const find = async (id: string): Promise<Row | undefined> => (await rest(`payments?id=eq.${id}&select=id,label,amount,status,test,flouci_id,double_id`))[0];
const patch = (q: string, o: unknown): Promise<Row[]> => rest(`payments?${q}`, { method: "PATCH", body: JSON.stringify(o) });
const view = (r: Row) => ({ id: r.id, label: r.label, amount: r.amount, status: r.status, test: r.test || !LIVE, ouvert: READY });

const enc = new TextEncoder(), hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function allowed(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  const v = hex(await crypto.subtle.digest("SHA-256", enc.encode(KEY + ip))).slice(0, 32);
  return await rest("rpc/pay_hit", { method: "POST", body: JSON.stringify({ p_visitor: v, p_hour: 40 }) }) === true;
}

async function flouci(path: string, body?: unknown) {
  const r = await fetch(API + path, { method: body ? "POST" : "GET", signal: AbortSignal.timeout(15000), headers: { Authorization: `Bearer ${PUB}:${PRIV}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.result) throw new Error(`flouci ${path.split("/")[1]} ${r.status} ${JSON.stringify(j).slice(0, 200)}`);
  return j;
}

async function open(row: Row) {
  const back = `${SITE}/payer?id=${row.id}`;
  const { result } = await flouci("/generate_payment", { amount: String(row.amount), success_link: `${back}&retour=ok`, fail_link: `${back}&retour=non`, developer_tracking_id: row.id,
    webhook: `${URL_}/functions/v1/paiement`, webhook_version: 2, session_timeout_secs: 1800, accept_card: true });
  const u = new URL(result.link);
  if (u.protocol !== "https:" || !PID.test(result.payment_id)) throw new Error("flouci link");
  await patch(`id=eq.${row.id}&status=eq.attente`, { flouci_id: result.payment_id });
  return u.href;
}

// Demande à Flouci l'état du paiement, puis l'enregistre une seule fois.
async function settle(row: Row, pid: string) {
  if (row.status === "paye" && (row.flouci_id === pid || row.double_id)) return row;
  const j = await flouci(`/verify_payment/${pid}`), p = j.result;
  if (j.success !== true || p.status !== "SUCCESS") return row;
  if (p.developer_tracking_id !== row.id || Number(p.amount) !== row.amount) { console.error("paiement refusé : ligne ou montant différent", row.id, pid); return row; }
  const done = await patch(`id=eq.${row.id}&status=neq.paye`, { status: "paye", flouci_id: pid, method: String(p.type || "").slice(0, 30), paid_at: new Date().toISOString(), test: !LIVE });
  if (done[0]) return done[0];
  const now = (await find(row.id))!;
  if (now.flouci_id !== pid) { await patch(`id=eq.${row.id}&double_id=is.null`, { double_id: pid }); console.error("double paiement", row.id, pid); }
  return now;
}

async function signed(head: string, raw: string) {
  const m = head.match(/^t=(\d+),\s*v1=([0-9a-f]{64})$/i);
  if (!m || Math.abs(Date.now() / 1000 - +m[1]) > 600) return false;
  const k = await crypto.subtle.importKey("raw", enc.encode(PRIV), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  return crypto.subtle.verify("HMAC", k, Uint8Array.from(m[2].match(/../g)!, (x) => parseInt(x, 16)), enc.encode(`${m[1]}.${raw}`));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return reply({ error: "method" }, 405);
  try {
    const raw = await req.text(), sig = req.headers.get("x-flouci-signature");
    let q; try { q = JSON.parse(raw); } catch { return reply({ error: "input" }, 400); }
    if (!q || typeof q !== "object") return reply({ error: "input" }, 400);

    if (sig) {
      if (!READY || !await signed(sig, raw)) return reply({ error: "signature" }, 403);
      if (UUID.test(q.developer_tracking_id) && PID.test(q.payment_id)) { const row = await find(q.developer_tracking_id); if (row) await settle(row, q.payment_id); }
      return reply({ ok: true });
    }
    if (q.action === "etat") return reply({ actif: READY && LIVE });
    if (!await allowed(req)) return reply({ error: "trop" }, 429);

    if (q.action === "acheter") {
      if (!READY || !LIVE) return reply({ error: "ferme" }, 503);
      const t = typeof q.pack === "string" && Object.hasOwn(TARIFS, q.pack) ? TARIFS[q.pack] : null;
      if (!t) return reply({ error: "input" }, 400);
      if (q.prix !== t.prix) return reply({ error: "prix" }, 409); // la page ouverte affiche un ancien prix
      const s = (k: string) => typeof q[k] === "string" ? q[k].trim() : "", full_name = s("full_name"), phone = s("phone"), email = s("email");
      if (full_name.length < 3 || full_name.length > 120 || !/^[+0-9 ().\-]{8,25}$/.test(phone) || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) || email.length > 254) return reply({ error: "input" }, 400);
      const [row] = await rest("payments", { method: "POST", body: JSON.stringify({ kind: "pack", label: t.nom, amount: t.prix * 1000, full_name, phone, email }) });
      return reply({ url: await open(row) });
    }
    if (!UUID.test(q.id)) return reply({ error: "input" }, 400);
    let row = await find(q.id); if (!row) return reply({ error: "introuvable" }, 404);
    if (q.action === "voir") {
      const pid = PID.test(q.payment_id) ? q.payment_id : row.flouci_id;
      if (READY && pid && row.status !== "paye") try { row = await settle(row, pid); } catch (e) { console.error(String(e)); }
      return reply(view(row));
    }
    if (q.action === "payer") {
      if (row.status !== "attente") return reply(view(row));
      if (!READY) return reply({ error: "ferme" }, 503);
      return reply({ url: await open(row) });
    }
    return reply({ error: "action" }, 400);
  } catch (e) { console.error(String(e)); return reply({ error: "server" }, 500); }
});
