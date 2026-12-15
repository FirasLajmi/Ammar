// AMMARS server — zero dependencies. Run:  node server.js   (then open http://localhost:3000)
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto");
const PORT = process.env.PORT || 3000;
const ROOT = __dirname, DATA = path.join(ROOT, "data"), DB_FILE = path.join(DATA, "db.json");
const K = { EXPERTS: "ammars_kw_experts_v4", THREADS: "ammars_kw_threads_v4", BOOKINGS: "ammars_kw_bookings_v4", REVIEWS: "ammars_kw_reviews_v4" };
const SHARED = Object.values(K);
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json", ".webmanifest": "application/manifest+json", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8" };

fs.mkdirSync(DATA, { recursive: true });
const hash = (pw, salt = crypto.randomBytes(16).toString("hex")) => salt + ":" + crypto.scryptSync(pw, salt, 32).toString("hex");
const verify = (pw, stored) => {
  const [s, h] = stored.split(":");
  const a = Buffer.from(crypto.scryptSync(pw, s, 32).toString("hex")), b = Buffer.from(h);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
const norm = (s) => String(s || "").trim().toLowerCase().replace(/\s+/g, " ");

let db;
try { db = JSON.parse(fs.readFileSync(DB_FILE, "utf8")); } catch { db = null; }
if (!db) {
  db = {
    kv: {}, tomb: {}, secret: crypto.randomBytes(32).toString("hex"),
    accounts: [
      { id: "bilel", displayName: "Bilel Ammar", aliases: ["bilel ammar", "bilel", "بلال عمار", "بلال"], role: "admin", expertId: "bilel", pass: hash("Bilel@2026") },
      { id: "hamdi", displayName: "Hamdi Ammar", aliases: ["hamdi ammar", "hamdi", "حمدي عمار", "حمدي"], role: "expert", expertId: "hamdi", pass: hash("Hamdi@2026") },
      { id: "iskander", displayName: "Iskander", aliases: ["iskander", "إسكندر", "اسكندر"], role: "expert", expertId: "iskander", pass: hash("Iskander@2026") }
    ]
  };
  save();
}
let rev = 1;
function save() {
  const tmp = DB_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db));
  fs.renameSync(tmp, DB_FILE); // atomic: a crash can never leave a half-written file
}

function makeToken(acc) {
  const p = Buffer.from(JSON.stringify({ id: acc.id, exp: Date.now() + 30 * 864e5 })).toString("base64url");
  return p + "." + crypto.createHmac("sha256", db.secret).update(p).digest("base64url");
}
function auth(req) {
  const m = /^Bearer (.+)\.(.+)$/.exec(req.headers.authorization || "");
  if (!m) return null;
  const good = crypto.createHmac("sha256", db.secret).update(m[1]).digest("base64url");
  if (good.length !== m[2].length || !crypto.timingSafeEqual(Buffer.from(good), Buffer.from(m[2]))) return null;
  try {
    const p = JSON.parse(Buffer.from(m[1], "base64url").toString());
    return p.exp > Date.now() ? db.accounts.find((a) => a.id === p.id) || null : null;
  } catch { return null; }
}

// Union-by-id merge so a stale browser can never wipe someone else's new chat message/booking/review.
function mergeArr(key, incoming, existing) {
  const tomb = new Set(db.tomb[key] || []);
  const old = new Map(existing.map((i) => [i.id, i]));
  const fresh = [], seen = new Set();
  const out = existing.filter((i) => !tomb.has(i.id)).map((o) => {
    const it = incoming.find((x) => x && x.id === o.id);
    if (!it) return o;
    seen.add(o.id);
    if (Array.isArray(o.messages) || Array.isArray(it.messages)) {
      const ids = new Set((o.messages || []).map((m) => m.id));
      it.messages = [...(o.messages || []), ...(it.messages || []).filter((m) => !ids.has(m.id))];
    }
    return it;
  });
  for (const it of incoming) if (it && it.id && !old.has(it.id) && !tomb.has(it.id)) fresh.push(it);
  return [...fresh, ...out];
}

function body(req) {
  return new Promise((res, rej) => {
    let n = 0; const c = [];
    req.on("data", (d) => { n += d.length; if (n > 40e6) { rej(new Error("too big")); req.destroy(); } else c.push(d); });
    req.on("end", () => { try { res(JSON.parse(Buffer.concat(c).toString() || "null")); } catch (e) { rej(e); } });
  });
}
const send = (res, code, obj) => { res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" }); res.end(JSON.stringify(obj)); };

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  try {
    if (url.pathname === "/api/db" && req.method === "GET") {
      if (url.searchParams.get("rev") === String(rev)) return send(res, 200, { same: true, rev });
      return send(res, 200, { rev, kv: db.kv });
    }
    let m;
    if ((m = /^\/api\/db\/([\w-]+)$/.exec(url.pathname)) && req.method === "PUT") {
      const key = m[1];
      if (!SHARED.includes(key)) return send(res, 400, { error: "bad key" });
      const incoming = await body(req);
      if (!Array.isArray(incoming)) return send(res, 400, { error: "array expected" });
      const existing = db.kv[key] ? JSON.parse(db.kv[key]) : [];
      let value;
      if (key === K.EXPERTS) {
        const acc = auth(req);
        if (!acc) return send(res, 401, { error: "login required" });
        if (acc.role === "admin" || !existing.length) value = incoming;
        else { // an expert may only change his own profile
          const mine = incoming.find((e) => e.id === acc.expertId);
          if (!mine) return send(res, 400, { error: "own profile missing" });
          value = existing.map((e) => (e.id === acc.expertId ? mine : e));
        }
      } else value = mergeArr(key, incoming, existing);
      db.kv[key] = JSON.stringify(value); rev++; save();
      return send(res, 200, { rev, value: db.kv[key] });
    }
    if (url.pathname === "/api/delete" && req.method === "POST") {
      const acc = auth(req);
      if (!acc || acc.role !== "admin") return send(res, 403, { error: "admin only" });
      const { key, id } = await body(req);
      if (![K.THREADS, K.BOOKINGS, K.REVIEWS].includes(key)) return send(res, 400, { error: "bad key" });
      (db.tomb[key] = db.tomb[key] || []).push(id);
      if (db.kv[key]) db.kv[key] = JSON.stringify(JSON.parse(db.kv[key]).filter((i) => i.id !== id));
      rev++; save(); return send(res, 200, { ok: true });
    }
    if (url.pathname === "/api/reset" && req.method === "POST") {
      const acc = auth(req);
      if (!acc || acc.role !== "admin") return send(res, 403, { error: "admin only" });
      db.kv = {}; db.tomb = {}; rev++; save(); return send(res, 200, { ok: true });
    }
    if (url.pathname === "/api/login" && req.method === "POST") {
      const { name, password } = (await body(req)) || {};
      const acc = db.accounts.find((a) => a.aliases.includes(norm(name)) || norm(a.displayName) === norm(name));
      if (!acc || !password || !verify(String(password), acc.pass)) return send(res, 401, { error: "الاسم أو كلمة المرور غير صحيحة." });
      return send(res, 200, { token: makeToken(acc), role: acc.role, expertId: acc.expertId, displayName: acc.displayName });
    }
    if (url.pathname === "/api/password" && req.method === "POST") {
      const acc = auth(req);
      if (!acc) return send(res, 401, { error: "سجّل الدخول أولاً." });
      const { oldPassword, newPassword } = (await body(req)) || {};
      if (!verify(String(oldPassword || ""), acc.pass)) return send(res, 400, { error: "كلمة المرور الحالية غير صحيحة." });
      if (String(newPassword || "").length < 6) return send(res, 400, { error: "كلمة المرور الجديدة قصيرة (6 أحرف على الأقل)." });
      acc.pass = hash(String(newPassword)); save(); return send(res, 200, { ok: true });
    }
    // static files
    let rel = decodeURIComponent(url.pathname).replace(/^\/+/, "") || "index.html";
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT + path.sep) || /^(data|server\.js|set-domain\.js|node_modules)/.test(rel)) { res.writeHead(404); return res.end("Not found"); }
    fs.readFile(file, (e, buf) => {
      if (e) { res.writeHead(404); return res.end("Not found"); }
      res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" });
      res.end(buf);
    });
  } catch (e) { send(res, 500, { error: String(e.message || e) }); }
}).listen(PORT, () => console.log("AMMARS running → http://localhost:" + PORT + "\nData is saved in data/db.json"));
