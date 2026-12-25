const COOKIE_NAME = "pv_admin_session";
const PROJECTS_KEY = "projects:v1";
const DEFAULT_PROJECTS = [];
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
  const raw = await env.PROJECTS.get(PROJECTS_KEY);

  if (raw === null) return [];

  let value;

  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error("Project storage data is invalid. Existing data has been preserved.");
  }

  if (!Array.isArray(value)) {
    throw new Error("Project storage format is invalid. Existing data has been preserved.");
  }

  return value;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function renderProjectPage(project, origin) {
  const title = escapeHTML(project.title);
  const description = escapeHTML(project.description);
  const category = escapeHTML(project.category);
  const price = Number(project.price_ngn || 0);
  const url = `${origin}/project/${encodeURIComponent(project.id)}`;
  const image = /^https:\/\//i.test(project.cover_image_url || "")
    ? project.cover_image_url : "";

  const checkout = /^https:\/\/(www\.)?selar\.com\//i.test(project.selar_url || "")
    ? project.selar_url : "";

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "name": project.title,
    "description": project.description,
    "url": url,
    "inLanguage": "en",
    "publisher": {
      "@type": "Organization",
      "name": "ProjectVault"
    }
  };
  const createdDate = project.created_at && Date.parse(project.created_at);
  const updatedDate = project.updated_at && Date.parse(project.updated_at);

  if (createdDate && Number.isFinite(createdDate)) {
    structuredData.dateCreated = new Date(createdDate).toISOString();
  }

  if (updatedDate && Number.isFinite(updatedDate)) {
    structuredData.dateModified = new Date(updatedDate).toISOString();
  }
  if (image) structuredData.image = image;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="index,follow">
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="${title} — ProjectVault">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="ProjectVault">
<meta name="twitter:card" content="summary">
<title>${title} — ProjectVault</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/info-pages.css">
<script type="application/ld+json">${JSON.stringify(structuredData).replace(/</g, "\\u003c")}</script>
</head>
<body>
<header class="site-header">
<div class="nav-wrap">
<a class="brand" href="/"><span class="brand-mark">PV</span><span class="brand-name">Project<span>Vault</span></span></a>
<nav class="main-nav"><a href="/">Home</a><a href="/about.html#about">About</a><a href="/about.html#contact">Contact</a></nav>
<a class="nav-cta" href="/">Explore projects ↗</a>
</div>
</header>
<main class="section">
<p><a href="/">← Back to research library</a></p>
<p class="section-kicker">${category}</p>
<h1>${title}</h1>
${image ? `<img src="${escapeHTML(image)}" alt="${title} cover" style="max-width:100%;height:auto" loading="eager">` : ""}
<h2>Project overview</h2>
<p>${description}</p>
<p><strong>Price: ${new Intl.NumberFormat("en-NG", {style:"currency",currency:"NGN",maximumFractionDigits:0}).format(price)}</strong></p>
${checkout ? `<p><a class="cta-button" href="${escapeHTML(checkout)}" target="_blank" rel="noopener noreferrer">Buy securely on Selar →</a></p>` : ""}
<p>Payment is processed securely through Selar. Please review the project details before purchasing.</p>
</main>
<footer class="site-footer">
<div class="footer-main">
<a class="brand footer-brand" href="/"><span class="brand-mark">PV</span><span class="brand-name">Project<span>Vault</span></span></a>
<p>Discover. Research. Learn.</p>
<div class="footer-links">
<a href="/about.html#about">About Us</a>
<a href="/about.html#faq">FAQs</a>
<a href="/about.html#contact">Contact</a>
<a href="/policies.html#privacy">Privacy Policy</a>
<a href="/policies.html#terms">Terms of Use</a>
</div>
</div>
</footer>
</body>
</html>`;
}


function renderProjectSitemap(projects, origin) {
  const entries = [
    { loc: origin + "/" },
    { loc: origin + "/about.html" },
    { loc: origin + "/policies.html" },
    ...projects
      .filter((project) => project.status === "published")
      .map((project) => {
        const timestamp = project.updated_at && Date.parse(project.updated_at);
        return {
          loc: origin + "/project/" + encodeURIComponent(project.id),
          lastmod: timestamp && Number.isFinite(timestamp)
            ? new Date(timestamp).toISOString().slice(0, 10)
            : ""
        };
      })
  ];

  const xml = entries.map((entry) => {
    const lastmod = entry.lastmod
      ? "<lastmod>" + entry.lastmod + "</lastmod>"
      : "";
    return "  <url><loc>" + entry.loc.replace(/&/g, "&amp;") +
      "</loc>" + lastmod + "</url>";
  }).join("\n");

  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    xml + "\n</urlset>";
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

if (url.pathname === "/sitemap.xml" && request.method === "GET") {
  try {
    const projects = await getProjects(env);
    return new Response(renderProjectSitemap(projects, url.origin), {
      headers: {
        "content-type": "application/xml; charset=utf-8",
        "cache-control": "public, max-age=300"
      }
    });
  } catch {
    return new Response("Sitemap temporarily unavailable.", { status: 503 });
  }
}

const projectMatch = url.pathname.match(/^\/project\/([a-zA-Z0-9-]+)\/?$/);

if (projectMatch && request.method === "GET") {
  try {
    const projects = await getProjects(env);
    const project = projects.find(
      (item) => item.id === projectMatch[1] && item.status === "published"
    );

    if (!project) {
      return new Response("Research project not found.", {
        status: 404,
        headers: { "content-type": "text/plain; charset=utf-8" }
      });
    }

    return new Response(renderProjectPage(project, url.origin), {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, max-age=300"
      }
    });
  } catch {
    return new Response("Project page temporarily unavailable.", { status: 503 });
  }
}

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
        const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);

    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("X-Frame-Options", "DENY");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    headers.set(
  "Content-Security-Policy", "default-src 'self'; script-src 'self' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' https: data:; connect-src 'self' https://*.supabase.co; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self' https://selar.com https://www.selar.com; upgrade-insecure-requests"
);
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers
    });
  }
};
