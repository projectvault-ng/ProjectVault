const COOKIE_NAME = "pv_admin_session";
const PROJECTS_KEY = "projects:v1";
const DEFAULT_PROJECTS = [];
  {
    id: "pv-social-media",
    title: "Impact of Social Media on Students' Academic Performance",
    description: "Explore the relationship between social media usage and academic achievement among students.",
    category: "Education",
    price_ngn: 3500,
    selar_url: "",
    cover_image_url: "",
    status: "published",
    created_at: "2026-01-01T00:00:00.000Z"
  },
  {
    id: "pv-healthcare-delivery",
    title: "Factors Affecting Quality Healthcare Delivery in Hospitals",
    description: "An examination of factors influencing healthcare service delivery and patient satisfaction.",
    category: "Nursing",
    price_ngn: 4000,
    selar_url: "",
    cover_image_url: "",
    status: "published",
    created_at: "2026-01-02T00:00:00.000Z"
  },
  {
    id: "pv-small-business",
    title: "The Role of Small-Scale Businesses in Economic Development",
    description: "An assessment of small businesses and their contributions to economic growth.",
    category: "Business",
    price_ngn: 3000,
    selar_url: "",
    cover_image_url: "",
    status: "published",
    created_at: "2026-01-03T00:00:00.000Z"
  },
  {
    id: "pv-puerperal-sepsis",
    title: "Knowledge of Puerperal Sepsis Among Pregnant Women Attending Antenatal Clinic at St. Joseph's Hospital Adazi-Nnukwu, Anambra State",
    description: "This research project examines the knowledge of puerperal sepsis among pregnant women attending antenatal clinic at St. Joseph’s Hospital, Adazi-Nnukwu, Anambra State. The document is organised into five chapters and includes relevant references and an appendix.",
    category: "Nursing",
    price_ngn: 6000,
    selar_url: "https://selar.com/94t9733184",
    cover_image_url: "",
    status: "published",
    created_at: "2026-01-04T00:00:00.000Z"
  }
];

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" }
  });
}
function b64url(bytes) {
  let binary = "";
  new Uint8Array(bytes).forEach((b) => binary += String.fromCharCode(b));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function fromB64url(value) {
  const base = value.replace(/-/g, "+").replace(/_/g, "/");
  return atob(base + "=".repeat((4 - base.length % 4) % 4));
}
async function sign(value, secret) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
}
async function makeSession(secret) {
  const payload = b64url(new TextEncoder().encode(JSON.stringify({ exp: Date.now() + 12 * 60 * 60 * 1000 })));
  return `${payload}.${await sign(payload, secret)}`;
}
async function validSession(request, secret) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE_NAME}=`));
  if (!match) return false;
  const token = decodeURIComponent(match.slice(COOKIE_NAME.length + 1));
  const [payload, signature] = token.split(".");
  if (!payload || !signature || signature !== await sign(payload, secret)) return false;
  try { return JSON.parse(fromB64url(payload)).exp > Date.now(); } catch { return false; }
}
function safeEqual(a, b) {
  const aa = new TextEncoder().encode(a);
  const bb = new TextEncoder().encode(b);
  let diff = aa.length ^ bb.length;
  for (let i = 0; i < Math.max(aa.length, bb.length); i++) diff |= (aa[i] || 0) ^ (bb[i] || 0);
  return diff === 0;
}
async function getProjects(env) {
  let value = await env.PROJECTS.get(PROJECTS_KEY, "json");
  if (!Array.isArray(value)) {
    value = DEFAULT_PROJECTS;
    await env.PROJECTS.put(PROJECTS_KEY, JSON.stringify(value));
  }
  return value;
}
function cleanProject(input, previous = {}) {
  const title = String(input.title || "").trim();
  const description = String(input.description || "").trim();
  const category = String(input.category || "").trim();
  const price = Number(input.price_ngn);
  const selar = String(input.selar_url || "").trim();
  const cover = String(input.cover_image_url || "").trim();
  const status = input.status === "draft" ? "draft" : "published";
  if (!title || !description || !category || !Number.isFinite(price) || price < 0) throw new Error("Enter a title, description, category and valid price.");
  if (selar && !/^https:\/\/(www\.)?selar\.com\//i.test(selar)) throw new Error("Enter a valid HTTPS Selar product link.");
  if (cover && !/^https:\/\//i.test(cover)) throw new Error("Cover image must be a public HTTPS image URL.");
  return {
    id: previous.id || crypto.randomUUID(), title, description, category,
    price_ngn: Math.round(price), selar_url: selar, cover_image_url: cover,
    status, created_at: previous.created_at || new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      if (!env.PROJECTS) return json({ error: "Project storage is not configured yet." }, 503);
      if (url.pathname === "/api/projects" && request.method === "GET") {
        const projects = await getProjects(env);
        return json(projects.filter((p) => p.status === "published"));
      }
      if (url.pathname === "/api/admin/login" && request.method === "POST") {
        if (!env.ADMIN_PASSWORD) return json({ error: "Admin password is not configured." }, 503);
        let body;
        try { body = await request.json(); } catch { return json({ error: "Invalid request." }, 400); }
        if (!safeEqual(String(body.password || ""), env.ADMIN_PASSWORD)) return json({ error: "Incorrect password." }, 401);
        const token = await makeSession(env.ADMIN_PASSWORD);
        return new Response(JSON.stringify({ ok: true }), {
          headers: {
            "content-type": "application/json; charset=utf-8",
            "cache-control": "no-store",
            "set-cookie": `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=43200`
          }
        });
      }
      if (url.pathname === "/api/admin/logout" && request.method === "POST") {
        return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json", "set-cookie": `${COOKIE_NAME}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0` } });
      }
      if (!env.ADMIN_PASSWORD || !await validSession(request, env.ADMIN_PASSWORD)) return json({ error: "Please sign in again." }, 401);
      if (url.pathname === "/api/admin/projects" && request.method === "GET") return json(await getProjects(env));
      if (url.pathname === "/api/admin/projects" && request.method === "POST") {
        try {
          const body = await request.json();
          const projects = await getProjects(env);
          const item = cleanProject(body);
          projects.unshift(item);
          await env.PROJECTS.put(PROJECTS_KEY, JSON.stringify(projects));
          return json(item, 201);
        } catch (error) { return json({ error: error.message || "Could not save project." }, 400); }
      }
      const match = url.pathname.match(/^\/api\/admin\/projects\/([a-zA-Z0-9-]+)$/);
      if (match && request.method === "PUT") {
        try {
          const projects = await getProjects(env);
          const index = projects.findIndex((p) => p.id === match[1]);
          if (index < 0) return json({ error: "Project not found." }, 404);
          projects[index] = cleanProject(await request.json(), projects[index]);
          await env.PROJECTS.put(PROJECTS_KEY, JSON.stringify(projects));
          return json(projects[index]);
        } catch (error) { return json({ error: error.message || "Could not update project." }, 400); }
      }
      if (match && request.method === "DELETE") {
        const projects = await getProjects(env);
        const remaining = projects.filter((p) => p.id !== match[1]);
        if (remaining.length === projects.length) return json({ error: "Project not found." }, 404);
        await env.PROJECTS.put(PROJECTS_KEY, JSON.stringify(remaining));
        return json({ ok: true });
      }
      return json({ error: "Not found." }, 404);
    }
    return env.ASSETS.fetch(request);
  }
};
