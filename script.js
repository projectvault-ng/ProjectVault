/* ProjectVault storefront
 * Static catalogue remains available while the original Supabase workspace is recovered.
 * Configure Supabase only with the project's public anon/publishable key (never service_role).
 */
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
    let activeCategory = "all";

    if (year) year.textContent = new Date().getFullYear();
    if (!grid) return;

    function visibleCards() {
      return Array.from(grid.querySelectorAll(".project-card"));
    }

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
    }

    searchForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      filterProjects();
    });
    searchInput?.addEventListener("input", filterProjects);

    categoryButtons.forEach((button) => {
      button.addEventListener("click", () => {
        activeCategory = (button.dataset.category || "all").toLocaleLowerCase();
        categoryButtons.forEach((item) => item.classList.toggle("active", item === button));
        if (searchInput) searchInput.value = "";
        filterProjects();
        document.getElementById("projects")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    function makeButton(label, className) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = className;
      button.textContent = label;
      return button;
    }

    function openDetails(card) {
      const title = card.querySelector("h3")?.textContent?.trim() || "Research project";
      const description = card.dataset.description || card.querySelector("p")?.textContent?.trim() || "Project description will be updated soon.";
      const category = card.dataset.category || "Research";
      const price = card.dataset.price || card.querySelector(".price")?.textContent?.replace(/[^0-9.]/g, "") || "0";
      const checkout = (card.dataset.selarUrl || "").trim();

      const overlay = document.createElement("div");
      overlay.className = "pv-modal-overlay";
      overlay.setAttribute("role", "presentation");
      const dialog = document.createElement("section");
      dialog.className = "pv-modal";
      dialog.setAttribute("role", "dialog");
      dialog.setAttribute("aria-modal", "true");
      dialog.setAttribute("aria-labelledby", "pv-modal-title");

      const close = makeButton("×", "pv-modal-close");
      close.setAttribute("aria-label", "Close project details");
      const tag = document.createElement("span");
      tag.className = "pv-modal-tag";
      tag.textContent = category;
      const heading = document.createElement("h2");
      heading.id = "pv-modal-title";
      heading.textContent = title;
      const descriptionHeading = document.createElement("h3");
      descriptionHeading.textContent = "Project overview";
      const copy = document.createElement("p");
      copy.textContent = description;
      const priceLine = document.createElement("p");
      priceLine.className = "pv-modal-price";
      priceLine.textContent = `Price: ${money(price)}`;
      const note = document.createElement("p");
      note.className = "pv-modal-note";
      note.textContent = "The complete research file is supplied by the seller through the secure checkout and delivery process. Review the product description before purchasing.";
      const actions = document.createElement("div");
      actions.className = "pv-modal-actions";
      const closeAction = makeButton("Continue browsing", "pv-secondary-button");
      closeAction.addEventListener("click", () => overlay.remove());
      actions.appendChild(closeAction);

      if (checkout && /^https:\/\/(www\.)?selar\.com\//i.test(checkout)) {
        const buy = document.createElement("a");
        buy.className = "pv-buy-button";
        buy.href = checkout;
        buy.target = "_blank";
        buy.rel = "noopener noreferrer";
        buy.textContent = "Buy securely on Selar";
        actions.appendChild(buy);
      } else {
        const unavailable = document.createElement("p");
        unavailable.className = "pv-coming-soon";
        unavailable.textContent = "Purchasing will be enabled when the verified research file is uploaded to Selar.";
        actions.appendChild(unavailable);
      }

      dialog.append(close, tag, heading, descriptionHeading, copy, priceLine, note, actions);
      overlay.appendChild(dialog);
      overlay.addEventListener("click", (event) => {
        if (event.target === overlay) overlay.remove();
      });
      close.addEventListener("click", () => overlay.remove());
      document.addEventListener("keydown", function escapeHandler(event) {
        if (event.key === "Escape") {
          overlay.remove();
          document.removeEventListener("keydown", escapeHandler);
        }
      });
      document.body.appendChild(overlay);
      close.focus();
    }

    document.addEventListener("click", (event) => {
      const button = event.target.closest(".view-button");
      if (!button) return;
      const card = button.closest(".project-card");
      if (card) openDetails(card);
    });

    // Optional live catalogue. If Supabase is unavailable or not configured,
    // the three existing HTML sample cards remain visible and searchable.
    async function loadPublishedProjects() {
      const validUrl = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(config.supabaseUrl || "");
      const validKey = typeof config.supabaseAnonKey === "string" && config.supabaseAnonKey.length > 20;
      if (!validUrl || !validKey || !window.supabase?.createClient) return;

      try {
        const client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);
        const { data, error } = await client.from("pv_projects")
          .select("id,title,description,category,price_ngn,selar_url,status")
          .eq("status", "published")
          .order("created_at", { ascending: false });
        if (error) throw error;
        if (!Array.isArray(data) || data.length === 0) return;

        const fragment = document.createDocumentFragment();
        data.forEach((item) => {
          const card = document.createElement("article");
          card.className = "project-card";
          card.dataset.category = item.category || "Research";
          card.dataset.description = item.description || "";
          card.dataset.price = String(item.price_ngn || 0);
          card.dataset.selarUrl = item.selar_url || "";
          const tag = document.createElement("div");
          tag.className = "project-tag";
          tag.textContent = item.category || "Research";
          const heading = document.createElement("h3");
          heading.textContent = item.title || "Untitled research project";
          const description = document.createElement("p");
          description.textContent = item.description || "Explore this research material.";
          const footer = document.createElement("div");
          footer.className = "project-footer";
          const price = document.createElement("span");
          price.className = "price";
          price.textContent = money(item.price_ngn);
          const view = makeButton("View Details", "view-button");
          footer.append(price, view);
          card.append(tag, heading, description, footer);
          fragment.appendChild(card);
        });
        grid.replaceChildren(fragment);
        filterProjects();
      } catch (error) {
        console.warn("ProjectVault is showing its built-in catalogue because the live catalogue could not be loaded.", error);
      }
    }

    filterProjects();
    loadPublishedProjects();
  });
})();
