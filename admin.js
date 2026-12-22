(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const loginPanel = $("loginPanel"), appPanel = $("appPanel"), loginStatus = $("loginStatus");
  const formStatus = $("formStatus"), projectList = $("projectList");
  let projects = [];
  const money = (n) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(Number(n || 0));
  function message(el, text, type = "") { el.textContent = text; el.className = `status ${type}`; }
  async function api(path, options = {}) {
    const response = await fetch(path, { credentials: "same-origin", ...options, headers: { "content-type": "application/json", ...(options.headers || {}) } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
    return data;
  }
  function showApp() { loginPanel.classList.add("hidden"); appPanel.classList.remove("hidden"); $("logoutBtn").classList.remove("hidden"); }
  function showLogin() { appPanel.classList.add("hidden"); loginPanel.classList.remove("hidden"); $("logoutBtn").classList.add("hidden"); }
  async function loadProjects() {
    projects = await api("/api/admin/projects", { method: "GET", headers: {} });
    renderProjects();
  }
  function renderProjects() {
    $("projectCount").textContent = `(${projects.length})`;
    projectList.replaceChildren();
    if (!projects.length) { projectList.textContent = "No projects yet. Add your first project above."; return; }
    projects.forEach((project) => {
      const row = document.createElement("article"); row.className = "project";
      const info = document.createElement("div");
      const title = document.createElement("h3"); title.textContent = project.title;
      const desc = document.createElement("p"); desc.textContent = project.description;
      const meta = document.createElement("div");
      const tag = document.createElement("span"); tag.className = "tag"; tag.textContent = project.category;
      const state = document.createElement("span"); state.className = "tag"; state.textContent = project.status === "published" ? "Published" : "Draft";
      const price = document.createElement("span"); price.className = "price"; price.textContent = money(project.price_ngn);
      meta.append(tag, state, price); info.append(title, desc, meta);
      const actions = document.createElement("div"); actions.className = "project-actions";
      const edit = document.createElement("button"); edit.className = "secondary small"; edit.textContent = "Edit"; edit.addEventListener("click", () => fillForm(project));
      const toggle = document.createElement("button"); toggle.className = "secondary small"; toggle.textContent = project.status === "published" ? "Unpublish" : "Publish"; toggle.addEventListener("click", () => changeStatus(project));
      const del = document.createElement("button"); del.className = "danger small"; del.textContent = "Delete"; del.addEventListener("click", () => deleteProject(project));
      actions.append(edit, toggle, del); row.append(info, actions); projectList.append(row);
    });
  }
  function fillForm(p) {
    $("projectId").value = p.id; $("title").value = p.title; $("description").value = p.description;
    $("category").value = p.category; $("price").value = p.price_ngn; $("selar").value = p.selar_url || "";
    $("cover").value = p.cover_image_url || ""; $("status").value = p.status;
    $("formHeading").textContent = "Edit research project"; $("saveBtn").textContent = "Save changes";
    $("editorPanel").scrollIntoView({ behavior: "smooth", block: "start" }); message(formStatus, "Editing selected project.");
  }
  function resetForm() { $("projectForm").reset(); $("projectId").value = ""; $("formHeading").textContent = "Add a research project"; $("saveBtn").textContent = "Save project"; message(formStatus, ""); }
  async function changeStatus(p) {
    try { await api(`/api/admin/projects/${encodeURIComponent(p.id)}`, { method: "PUT", body: JSON.stringify({ ...p, status: p.status === "published" ? "draft" : "published" }) }); await loadProjects(); }
    catch (e) { alert(e.message); }
  }
  async function deleteProject(p) {
    if (!confirm(`Delete “${p.title}”? This cannot be undone.`)) return;
    try { await api(`/api/admin/projects/${encodeURIComponent(p.id)}`, { method: "DELETE", body: "{}" }); await loadProjects(); if ($("projectId").value === p.id) resetForm(); }
    catch (e) { alert(e.message); }
  }
  $("loginForm").addEventListener("submit", async (event) => {
    event.preventDefault(); message(loginStatus, "Signing in…");
    try { await api("/api/admin/login", { method: "POST", body: JSON.stringify({ password: $("password").value }) }); $("password").value = ""; showApp(); await loadProjects(); }
    catch (e) { message(loginStatus, e.message, "error"); }
  });
  $("projectForm").addEventListener("submit", async (event) => {
    event.preventDefault(); const id = $("projectId").value;
    const payload = { title: $("title").value, description: $("description").value, category: $("category").value, price_ngn: Number($("price").value), selar_url: $("selar").value.trim(), cover_image_url: $("cover").value.trim(), status: $("status").value };
    try { message(formStatus, "Saving…"); await api(id ? `/api/admin/projects/${encodeURIComponent(id)}` : "/api/admin/projects", { method: id ? "PUT" : "POST", body: JSON.stringify(payload) }); resetForm(); message(formStatus, "Project saved successfully.", "ok"); await loadProjects(); }
    catch (e) { message(formStatus, e.message, "error"); }
  });
  $("resetBtn").addEventListener("click", resetForm);
  $("logoutBtn").addEventListener("click", async () => { try { await api("/api/admin/logout", { method: "POST", body: "{}" }); } finally { showLogin(); } });
  (async () => { try { await loadProjects(); showApp(); } catch { showLogin(); } })();
})();
