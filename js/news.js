document.addEventListener("DOMContentLoaded", async () => {
  const wrap = document.getElementById("home-news-grid");
  const section = document.getElementById("news");
  if (!wrap || !section) return;

  // Keep the entire homepage news section hidden until published news exists.
  section.hidden = true;

  try {
    const response = await fetch("/data/site-content.json", { cache: "no-store" });
    if (!response.ok) throw new Error("News data unavailable");

    const data = await response.json();
    const items = (Array.isArray(data.news) ? data.news : [])
      .filter(item => item && item.status === "published" && item.title && item.id)
      .sort((a, b) =>
        Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) ||
        String(b.date || "").localeCompare(String(a.date || ""))
      )
      .slice(0, 3);

    // No published news: do not show the heading, cards, or section spacing.
    if (items.length === 0) return;

    const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);

    wrap.innerHTML = items.map(item =>
      '<article class="home-news-card">' +
        '<span class="home-news-tag">' + escapeHTML(item.category || "News") + '</span>' +
        '<time>' + escapeHTML(item.date || "") + '</time>' +
        '<h3>' + escapeHTML(item.title) + '</h3>' +
        '<p>' + escapeHTML(item.summary || "") + '</p>' +
        '<a href="pages/news.html?id=' + encodeURIComponent(item.id) + '">Read full news →</a>' +
      '</article>'
    ).join("");

    section.hidden = false;
  } catch (error) {
    // Hide the section on fetch errors too; never show an empty/failed news block.
    section.hidden = true;
    console.warn("School news could not be loaded.", error);
  }
});
