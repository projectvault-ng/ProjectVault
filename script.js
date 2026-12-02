
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const projectGrid = document.getElementById("projectGrid");
const emptyMessage = document.getElementById("emptyMessage");

const projectCards = Array.from(
  document.querySelectorAll(".project-card")
  );

  const categoryButtons = document.querySelectorAll(
    ".category-card"
    );

    let activeCategory = "All";

    function filterProjects() {
      const searchTerm = searchInput.value
          .toLowerCase()
              .trim();

                let visibleCount = 0;

                  projectCards.forEach((card) => {
                      const content = card.textContent.toLowerCase();
                          const category = card.dataset.category;

                              const matchesSearch = content.includes(searchTerm);

                                  const matchesCategory =
                                        activeCategory === "All" ||
                                              category === activeCategory;

                                                  const shouldShow = matchesSearch && matchesCategory;

                                                      card.style.display = shouldShow ? "flex" : "none";

                                                          if (shouldShow) {
                                                                visibleCount++;
                                                                    }
                                                                      });

                                                                        emptyMessage.hidden = visibleCount !== 0;
                                                                        }

                                                                        searchForm.addEventListener("submit", (event) => {
                                                                          event.preventDefault();
                                                                            filterProjects();
                                                                              document.getElementById("projects").scrollIntoView({
                                                                                  behavior: "smooth"
                                                                                    });
                                                                                    });

                                                                                    searchInput.addEventListener("input", filterProjects);

                                                                                    categoryButtons.forEach((button) => {
                                                                                      button.addEventListener("click", () => {
                                                                                          const selectedCategory = button.dataset.category;

                                                                                              if (activeCategory === selectedCategory) {
                                                                                                    activeCategory = "All";
                                                                                                          button.classList.remove("active");
                                                                                                              } else {
                                                                                                                    activeCategory = selectedCategory;

                                                                                                                          categoryButtons.forEach((item) => {
                                                                                                                                  item.classList.remove("active");
                                                                                                                                        });

                                                                                                                                              button.classList.add("active");
                                                                                                                                                  }

                                                                                                                                                      filterProjects();

                                                                                                                                                          document.getElementById("projects").scrollIntoView({
                                                                                                                                                                behavior: "smooth"
                                                                                                                                                                    });
                                                                                                                                                                      });
                                                                                                                                                                      });

                                                                                                                                                                      document.querySelectorAll(".view-button").forEach((button) => {
                                                                                                                                                                        button.addEventListener("click", () => {
                                                                                                                                                                            const card = button.closest(".project-card");
                                                                                                                                                                                const title = card.querySelector("h3").textContent;

                                                                                                                                                                                    alert(
                                                                                                                                                                                          "Project: " + title +
                                                                                                                                                                                                "\n\nProjectVault's full project details and secure purchasing system will be activated in a later development stage."
                                                                                                                                                                                                    );
                                                                                                                                                                                                      });
                                                                                                                                                                                                      });

                                                                                                                                                                                                      document.getElementById("year").textContent =
                                                                                                                                                                                                        new Date().getFullYear();
                                                                                                                                                                                                        