const SUPABASE_URL = "https://yavnttjyvatudkcymjcn.supabase.co";
const SUPABASE_KEY = "15ef08c6-cf84-4f59-a7eb-93d81b197dcd";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
    SUPABASE_KEY
    );
document.addEventListener("DOMContentLoaded", function () {

  const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("searchInput");
      let projects = document.querySelectorAll(".project-card");
        const categories = document.querySelectorAll(".category-card");
          const emptyMessage = document.getElementById("emptyMessage");
            const year = document.getElementById("year");

              if (year) {
                  year.textContent = new Date().getFullYear();
                    }

                      let activeCategory = "all";

                        function filterProjects() {
                            const term = searchInput
                                  ? searchInput.value.toLowerCase().trim()
                                        : "";

                                            let count = 0;

                                                projects.forEach(function (project) {
                                                      const text = project.textContent.toLowerCase();
                                                            const category = (project.dataset.category || "").toLowerCase();

                                                                  const show =
                                                                          text.includes(term) &&
                                                                                  (activeCategory === "all" ||
                                                                                            category === activeCategory);

                                                                                                  project.style.display = show ? "" : "none";

                                                                                                        if (show) count++;
                                                                                                            });

                                                                                                                if (emptyMessage) {
                                                                                                                      emptyMessage.style.display = count ? "none" : "block";
                                                                                                                          }
                                                                                                                            }

                                                                                                                              if (searchForm) {
                                                                                                                                  searchForm.addEventListener("submit", function (event) {
                                                                                                                                        event.preventDefault();
                                                                                                                                              filterProjects();
                                                                                                                                                  });
                                                                                                                                                    }

                                                                                                                                                      categories.forEach(function (category) {
                                                                                                                                                          category.addEventListener("click", function () {
                                                                                                                                                                activeCategory = (
                                                                                                                                                                        category.dataset.category || "all"
                                                                                                                                                                              ).toLowerCase();

                                                                                                                                                                                    if (searchInput) searchInput.value = "";

                                                                                                                                                                                          filterProjects();
                                                                                                                                                                                              });
                                                                                                                                                                                                });

                                                                                                                                                                                                  document.addEventListener("click", function (event) {

                                                                                                                                                                                                      const button = event.target.closest(".view-button");

                                                                                                                                                                                                          if (!button) return;

                                                                                                                                                                                                              const project = button.closest(".project-card, article");

                                                                                                                                                                                                                  if (!project) return;

                                                                                                                                                                                                                      const title = project.querySelector("h3");
                                                                                                                                                                                                                          const description = project.querySelector("p");
                                                                                                                                                                                                                              const price = project.querySelector(".price");

                                                                                                                                                                                                                                  const modal = document.createElement("div");

                                                                                                                                                                                                                                      modal.style.cssText = `
                                                                                                                                                                                                                                            position: fixed;
                                                                                                                                                                                                                                                  inset: 0;
                                                                                                                                                                                                                                                        background: rgba(0,0,0,0.75);
                                                                                                                                                                                                                                                              z-index: 99999;
                                                                                                                                                                                                                                                                    display: flex;
                                                                                                                                                                                                                                                                          align-items: center;
                                                                                                                                                                                                                                                                                justify-content: center;
                                                                                                                                                                                                                                                                                      padding: 18px;
                                                                                                                                                                                                                                                                                          `;

                                                                                                                                                                                                                                                                                              const panel = document.createElement("div");

                                                                                                                                                                                                                                                                                                  panel.style.cssText = `
                                                                                                                                                                                                                                                                                                        background: white;
                                                                                                                                                                                                                                                                                                              color: #102b50;
                                                                                                                                                                                                                                                                                                                    width: 100%;
                                                                                                                                                                                                                                                                                                                          max-width: 500px;
                                                                                                                                                                                                                                                                                                                                max-height: 85vh;
                                                                                                                                                                                                                                                                                                                                      overflow-y: auto;
                                                                                                                                                                                                                                                                                                                                            padding: 25px;
                                                                                                                                                                                                                                                                                                                                                  border-radius: 14px;
                                                                                                                                                                                                                                                                                                                                                        font-family: Arial, sans-serif;
                                                                                                                                                                                                                                                                                                                                                            `;

                                                                                                                                                                                                                                                                                                                                                                const heading = document.createElement("h2");
                                                                                                                                                                                                                                                                                                                                                                    heading.textContent = title
                                                                                                                                                                                                                                                                                                                                                                          ? title.textContent
                                                                                                                                                                                                                                                                                                                                                                                : "Research Project";

                                                                                                                                                                                                                                                                                                                                                                                    const overviewHeading = document.createElement("h3");
                                                                                                                                                                                                                                                                                                                                                                                        overviewHeading.textContent = "Project Overview";

                                                                                                                                                                                                                                                                                                                                                                                            const summary = document.createElement("p");
                                                                                                                                                                                                                                                                                                                                                                                                summary.textContent = description
                                                                                                                                                                                                                                                                                                                                                                                                      ? description.textContent
                                                                                                                                                                                                                                                                                                                                                                                                            : "Project description coming soon.";

                                                                                                                                                                                                                                                                                                                                                                                                                const priceHeading = document.createElement("h3");
                                                                                                                                                                                                                                                                                                                                                                                                                    priceHeading.textContent = "Project Price";

                                                                                                                                                                                                                                                                                                                                                                                                                        const priceText = document.createElement("p");
                                                                                                                                                                                                                                                                                                                                                                                                                            priceText.textContent = price
                                                                                                                                                                                                                                                                                                                                                                                                                                  ? price.textContent
                                                                                                                                                                                                                                                                                                                                                                                                                                        : "Contact us for price information.";

                                                                                                                                                                                                                                                                                                                                                                                                                                            const notice = document.createElement("p");
                                                                                                                                                                                                                                                                                                                                                                                                                                                notice.textContent =
                                                                                                                                                                                                                                                                                                                                                                                                                                                      "Full project materials and secure purchasing will be available after the materials have been uploaded and verified.";

                                                                                                                                                                                                                                                                                                                                                                                                                                                          const closeButton = document.createElement("button");
                                                                                                                                                                                                                                                                                                                                                                                                                                                              closeButton.textContent = "Close";

                                                                                                                                                                                                                                                                                                                                                                                                                                                                  closeButton.style.cssText = `
                                                                                                                                                                                                                                                                                                                                                                                                                                                                        background: #15966b;
                                                                                                                                                                                                                                                                                                                                                                                                                                                                              color: white;
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    border: none;
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          padding: 13px 25px;
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                border-radius: 7px;
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      font-size: 16px;
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            cursor: pointer;
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                `;

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    closeButton.addEventListener("click", function () {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          modal.remove();
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              });

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  panel.append(
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        heading,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              overviewHeading,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    summary,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          priceHeading,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                priceText,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      notice,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            closeButton
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                );

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    modal.appendChild(panel);

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        modal.addEventListener("click", function (event) {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              if (event.target === modal) {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      modal.remove();
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            }
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                });

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    document.body.appendChild(modal);

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      });
async function loadResearchMaterials() {
        const projectGrid = document.getElementById("projectGrid");

          if (!projectGrid) return;

            const { data, error } = await supabaseClient
                .from("research_materials")
                    .select("*")
                        .eq("is_published", true)
                            .order("created_at", { ascending: false });

                              if (error) {
                                  console.error("Could not load research materials:", error);
                                      return;
                                        }

                                          if (!data || data.length === 0) return;

                                            projectGrid.innerHTML = "";

                                              data.forEach(function (item) {
                                                  const card = document.createElement("article");
                                                      card.className = "project-card";
                                                          card.dataset.category = item.category;

                                                              const tag = document.createElement("div");
                                                                  tag.className = "project-tag";
                                                                      tag.textContent = item.category;

                                                                          const heading = document.createElement("h3");
                                                                              heading.textContent = item.title;

                                                                                  const description = document.createElement("p");
                                                                                      description.textContent = item.description || "Research description coming soon.";

                                                                                          const footer = document.createElement("div");
                                                                                              footer.className = "project-footer";

                                                                                                  const price = document.createElement("span");
                                                                                                      price.className = "price";
                                                                                                          price.textContent = "₦" + Number(item.price_ngn).toLocaleString("en-NG");

                                                                                                              const button = document.createElement("button");
                                                                                                                  button.className = "view-button";
                                                                                                                      button.textContent = "View Details";

                                                                                                                          footer.append(price, button);
                                                                                                                              card.append(tag, heading, description, footer);
                                                                                                                                  projectGrid.appendChild(card);
                                                                                                                                    });

                                                                                                                                      projects = document.querySelectorAll(".project-card");
                                                                                                                                        filterProjects();
                                                                                                                                        }

                                                                                                                                        loadResearchMaterials();
                                                                                                                                    });
                                                     
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        filterProjects();

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        });
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        