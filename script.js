/* ProjectVault storefront: Cloudflare catalogue + Supabase fallback. */
(function () {
  "use strict";
  const config = window.PROJECTVAULT_CONFIG || {};
  const money = (value) => new Intl.NumberFormat("en-NG", {
    style: "currency", currency: "NGN", maximumFractionDigits: 0
  }).format(Number(value || 0));

  document.addEventListener("DOMContentLoaded", () => {
    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("searchInput");
    const grid = document.getElementById("projectGrid");
    const emptyMessage = document.getElementById("emptyMessage");
    const year = document.getElementById("year");
    const categoryButtons = Array.from(document.querySelectorAll(".category-card"));
    const clearFilters = document.getElementById("clearFilters");
    const resultsLabel = document.getElementById("resultsLabel");
    let activeCategory = "all";
    if (year) year.textContent = new Date().getFullYear();
    if (!grid) return;

    function visibleCards() { return Array.from(grid.querySelectorAll(".project-card")); }
    function filterProjects() {
      const term = (searchInput?.value || "").trim().toLocaleLowerCase();
      let count = 0;
      visibleCards().forEach((card) => {
        const category = (card.dataset.category || "").toLocaleLowerCase();
        const matches = card.textContent.toLocaleLowerCase().includes(term) &&
          (activeCategory === "all" || category === activeCategory);
        card.hidden = !matches;
        if (matches) count += 1;
      });
      if (emptyMessage) emptyMessage.hidden = count !== 0;
      if (clearFilters) clearFilters.hidden = !term && activeCategory === "all";
      if (resultsLabel) resultsLabel.textContent = `${count} ${count === 1 ? "project" : "projects"} available`;
    }
    function resetFilters() {
      activeCategory = "all";
      if (searchInput) searchInput.value = "";
      categoryButtons.forEach((item) => item.classList.remove("active"));
      filterProjects();
    }
    searchForm?.addEventListener("submit", (event) => { event.preventDefault(); filterProjects(); });
    searchInput?.addEventListener("input", filterProjects);
    clearFilters?.addEventListener("click", resetFilters);
    categoryButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const selected = (button.dataset.category || "all").toLocaleLowerCase();
        activeCategory = activeCategory === selected ? "all" : selected;
        categoryButtons.forEach((item) => item.classList.toggle("active", item === button && activeCategory !== "all"));
        filterProjects();
        document.getElementById("projects")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    function makeButton(label, className) {
      const button = document.createElement("button");
      button.type = "button"; button.className = className; button.textContent = label;
      return button;
    }
    function openDetails(card) {
      const title = card.querySelector("h3")?.textContent?.trim() || "Research project";
      const description = card.dataset.description || card.querySelector("p")?.textContent?.trim() || "Project description will be updated soon.";
      const category = card.dataset.category || "Research";
      const price = card.dataset.price || card.querySelector(".price")?.textContent?.replace(/[^0-9.]/g, "") || "0";
      const checkout = (card.dataset.selarUrl || "").trim();
      const overlay = document.createElement("div"); overlay.className = "pv-modal-overlay";
      const dialog = document.createElement("section"); dialog.className = "pv-modal";
      dialog.setAttribute("role", "dialog"); dialog.setAttribute("aria-modal", "true");
      dialog.setAttribute("aria-labelledby", "pv-modal-title");
      const close = makeButton("×", "pv-modal-close"); close.setAttribute("aria-label", "Close project details");
      const tag = document.createElement("span"); tag.className = "pv-modal-tag"; tag.textContent = category;
      const heading = document.createElement("h2"); heading.id = "pv-modal-title"; heading.textContent = title;
      const descriptionHeading = document.createElement("h3"); descriptionHeading.textContent = "Project overview";
      const copy = document.createElement("p"); copy.textContent = description;
      const priceLine = document.createElement("p"); priceLine.className = "pv-modal-price"; priceLine.textContent = `Price: ${money(price)}`;
      const note = document.createElement("p"); note.className = "pv-modal-note";
      note.textContent = "Before paying, confirm that the project title and price shown here match the Selar checkout page. Payment is processed securely through Selar, not on ProjectVault. Follow the instructions on Selar after payment to access your purchase.";
      const actions = document.createElement("div"); actions.className = "pv-modal-actions";
      const closeAction = makeButton("Continue browsing", "pv-secondary-button");
      closeAction.addEventListener("click", () => overlay.remove()); actions.appendChild(closeAction);
      if (checkout && /^https:\/\/(www\.)?selar\.com\//i.test(checkout)) {
        const buy = document.createElement("a"); buy.className = "pv-buy-button"; buy.href = checkout;
        buy.target = "_blank"; buy.rel = "noopener noreferrer"; buy.textContent = "Buy securely on Selar";
        actions.appendChild(buy);
      } else {
        const unavailable = document.createElement("p"); unavailable.className = "pv-coming-soon";
        unavailable.textContent = "Purchasing will be enabled when the verified research file is uploaded to Selar.";
        actions.appendChild(unavailable);
      }
      dialog.append(close, tag, heading, descriptionHeading, copy, priceLine, note, actions);
      overlay.appendChild(dialog);
      overlay.addEventListener("click", (event) => { if (event.target === overlay) overlay.remove(); });
      close.addEventListener("click", () => overlay.remove());
      function escapeHandler(event) {
        if (event.key === "Escape") { overlay.remove(); document.removeEventListener("keydown", escapeHandler); }
      }
      document.addEventListener("keydown", escapeHandler);
      document.body.appendChild(overlay); close.focus();
    }
    document.addEventListener("click", (event) => {
      const button = event.target.closest(".view-button"); if (!button) return;
      const card = button.closest(".project-card"); if (card) openDetails(card);
    });

    function renderProjects(data) {
      if (!Array.isArray(data)) return false;
      const fragment = document.createDocumentFragment();
      data.filter((item) => item.status !== "draft").forEach((item) => {
        const card = document.createElement("article"); card.className = "project-card";
        card.dataset.category = item.category || "Research";
        card.dataset.description = item.description || "";
        card.dataset.price = String(item.price_ngn || 0);
        card.dataset.selarUrl = item.selar_url || "";

        const cover = document.createElement("div"); cover.className = "project-cover";
        const coverLabel = document.createElement("span"); coverLabel.className = "cover-label";
        coverLabel.textContent = `PROJECTVAULT / ${(item.category || "RESEARCH").toUpperCase()}`;
        const coverSymbol = document.createElement("span"); coverSymbol.className = "cover-symbol"; coverSymbol.textContent = "▤";
        const coverTitle = document.createElement("span"); coverTitle.className = "cover-title";
        coverTitle.textContent = (item.title || "Research material").length > 54
          ? `${item.title.slice(0, 51)}…` : (item.title || "Research material");
        const coverSubtitle = document.createElement("span"); coverSubtitle.className = "cover-subtitle"; coverSubtitle.textContent = "Academic research material";
        const coverFooter = document.createElement("span"); coverFooter.className = "cover-footer"; coverFooter.textContent = "RESEARCH MATERIAL";
        cover.append(coverLabel, coverSymbol, coverTitle, coverSubtitle, coverFooter);
        if (item.cover_image_url && /^https:\/\//i.test(item.cover_image_url)) {
          const image = document.createElement("img"); image.src = item.cover_image_url;
          image.alt = `${item.title || "Research project"} cover`; image.loading = "lazy";
          image.addEventListener("error", () => image.remove()); cover.appendChild(image);
        }

        const body = document.createElement("div"); body.className = "project-body";
        const meta = document.createElement("div"); meta.className = "project-meta";
        const tag = document.createElement("span"); tag.className = "project-tag"; tag.textContent = item.category || "Research";
        const type = document.createElement("span"); type.className = "project-type"; type.textContent = "Research project";
        meta.append(tag, type);
        const heading = document.createElement("h3"); heading.textContent = item.title || "Untitled research project";
        const description = document.createElement("p"); description.className = "project-description";
        description.textContent = item.description || "Explore this research material.";
        const footer = document.createElement("div"); footer.className = "project-footer";
        const price = document.createElement("span"); price.className = "price"; price.textContent = money(item.price_ngn);
        const view = makeButton("View details →", "view-button");
footer.append(price, view);

const projectLink = document.createElement("a");
projectLink.href = `/project/${encodeURIComponent(item.id)}`;
projectLink.textContent = "Open full project page →";
projectLink.style.display = "inline-block";
projectLink.style.marginTop = "12px";
projectLink.style.fontWeight = "600";
projectLink.style.color = "#087f8c";
projectLink.style.textDecoration = "none";

body.append(meta, heading, description, footer, projectLink);
card.append(cover, body);
fragment.appendChild(card);
        body.append(meta, heading, description, footer); card.append(cover, body); fragment.appendChild(card);
      });
      grid.replaceChildren(fragment);
      filterProjects();
      return true;
    }
    async function loadCloudflareProjects() {
      const response = await fetch("/api/projects", { headers: { "accept": "application/json" }, cache: "no-store" });
      if (!response.ok) throw new Error("Catalogue API unavailable");
      return renderProjects(await response.json());
    }
    async function loadSupabaseProjects() {
      const validUrl = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(config.supabaseUrl || "");
      const validKey = typeof config.supabaseAnonKey === "string" && config.supabaseAnonKey.length > 20;
      if (!validUrl || !validKey || !window.supabase?.createClient) return false;
      try {
        const client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);
        const { data, error } = await client.from("pv_projects").select("id,title,description,category,price_ngn,selar_url,cover_image_url,status").eq("status", "published").order("created_at", { ascending: false });
        if (error) throw error;
        return renderProjects(data);
      } catch (error) { console.warn("ProjectVault could not load the Supabase catalogue.", error); return false; }
    }
    filterProjects();
    (async () => {
      try { const loaded = await loadCloudflareProjects(); if (loaded) return; }
      catch (error) { console.warn("ProjectVault could not load its Cloudflare catalogue.", error); }
      await loadSupabaseProjects();
    })();
  });
})();
