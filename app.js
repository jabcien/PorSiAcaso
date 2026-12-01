const STORAGE_KEY = "saved_bookmarks_v1";

let links = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let selectedCategory = "Todas";

const linkForm = document.getElementById("linkForm");
const titleInput = document.getElementById("titleInput");
const urlInput = document.getElementById("urlInput");
const categoryInput = document.getElementById("categoryInput");
const searchInput = document.getElementById("searchInput");
const categoryFilters = document.getElementById("categoryFilters");
const linksGrid = document.getElementById("linksGrid");
const exportBtn = document.getElementById("exportBtn");
const importInput = document.getElementById("importInput");

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
}

function normalizeUrl(rawUrl) {
  const trimmed = rawUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function renderFilters() {
  const categories = ["Todas", ...new Set(links.map((item) => item.category.trim()).filter(Boolean))];
  categoryFilters.innerHTML = "";

  categories.forEach((category) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = category;
    btn.className = `filter-btn ${selectedCategory === category ? "active" : ""}`;
    btn.addEventListener("click", () => {
      selectedCategory = category;
      renderFilters();
      renderLinks();
    });
    categoryFilters.appendChild(btn);
  });
}

function renderLinks() {
  const query = searchInput.value.trim().toLowerCase();

  const filtered = links.filter((item) => {
    const matchesCategory =
      selectedCategory === "Todas" ||
      item.category.toLowerCase() === selectedCategory.toLowerCase();

    const matchesQuery =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.url.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);

    return matchesCategory && matchesQuery;
  });

  linksGrid.innerHTML = "";

  if (filtered.length === 0) {
    linksGrid.innerHTML = `<p class="link-url">No hay enlaces que coincidan con el filtro.</p>`;
    return;
  }

  filtered.forEach((item) => {
    const card = document.createElement("article");
    card.className = "link-card";

    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = item.category;

    const title = document.createElement("h2");
    title.className = "link-title";
    title.textContent = item.title;

    const urlText = document.createElement("p");
    urlText.className = "link-url";
    urlText.textContent = item.url;

    const topBlock = document.createElement("div");
    topBlock.append(badge, title, urlText);

    const footer = document.createElement("div");
    footer.className = "card-footer";

    const openLink = document.createElement("a");
    openLink.className = "open-link";
    openLink.href = item.url;
    openLink.target = "_blank";
    openLink.rel = "noopener noreferrer";
    openLink.textContent = "Abrir enlace";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Eliminar";
    deleteBtn.addEventListener("click", () => {
      links = links.filter((entry) => entry.id !== item.id);
      saveToStorage();
      renderFilters();
      renderLinks();
    });

    footer.append(openLink, deleteBtn);
    card.append(topBlock, footer);
    linksGrid.appendChild(card);
  });
}

linkForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const newItem = {
    id: crypto.randomUUID(),
    title: titleInput.value.trim(),
    url: normalizeUrl(urlInput.value),
    category: categoryInput.value.trim() || "General",
  };

  links.unshift(newItem);
  saveToStorage();
  linkForm.reset();
  renderFilters();
  renderLinks();
});

searchInput.addEventListener("input", renderLinks);

exportBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(links, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "respaldo-enlaces.json";
  a.click();
  URL.revokeObjectURL(url);
});

importInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!Array.isArray(parsed)) return;
      links = parsed;
      saveToStorage();
      renderFilters();
      renderLinks();
    } catch {
      alert("El archivo JSON no es válido.");
    }
  };
  reader.readAsText(file);
});

renderFilters();
renderLinks();