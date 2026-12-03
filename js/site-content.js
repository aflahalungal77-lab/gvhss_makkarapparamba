(async function () {
  const fallback = {};
  try {
    const response = await fetch("/data/site-content.json", { cache: "no-store" });
    if (!response.ok) return;
    const data = await response.json();
    const home = data.home || {};
    const about = data.about || {};
    const setText = (selector, value) => {
      const el = document.querySelector(selector);
      if (el && typeof value === "string") el.textContent = value;
    };
    if (document.body.id === "top") {
      setText(".topbar-inner > span", "GVHSS MAKKARAPPARAMBA");
      setText(".hero .eyebrow", home.heroEyebrow);
      setText(".hero h1", home.heroTitle);
      setText(".hero-description", home.heroDescription);
      setText(".hero-note strong", home.heroNoteTitle);
      setText(".hero-note small", home.heroNoteSubtitle);
      setText(".welcome-copy .eyebrow", home.welcomeEyebrow);
      setText(".welcome-copy h2", home.welcomeTitle);
      setText(".welcome-copy .lead", home.welcomeLead);
      setText(".welcome-copy > p:not(.eyebrow):not(.lead)", home.welcomeBody);
      setText(".section-heading .eyebrow", home.highlightsEyebrow);
      setText(".section-heading h2", home.highlightsTitle);
      setText(".section-heading > p", home.highlightsDescription);
      setText(".quote-content blockquote", home.quote);
      setText(".gallery-preview .eyebrow", home.galleryEyebrow);
      setText(".gallery-preview h2", home.galleryTitle);
      setText(".gallery-preview-copy", home.galleryDescription);
      setText(".contact-copy .eyebrow", home.contactEyebrow);
      setText(".contact-copy h2", home.contactTitle);
      setText(".contact-copy > p", home.contactDescription);
      const hero = document.querySelector(".hero-photo");
      if (hero && data.images?.hero) hero.style.backgroundImage = "url('" + data.images.hero + "')";
      const welcome = document.querySelector(".welcome-image");
      if (welcome && data.images?.welcome) welcome.src = data.images.welcome;
      const wa = document.getElementById("whatsapp-float");
      if (wa && /^\\d{10,15}$/.test(data.whatsappNumber || "")) wa.dataset.number = data.whatsappNumber;
    }
    if (document.body.classList.contains("about-page")) {
      setText(".ab-hero .ab-kicker", about.heroKicker);
      setText(".ab-hero h1", about.heroTitle);
      const aboutHeading = document.querySelector(".ab-hero h1");
      if (aboutHeading) aboutHeading.style.whiteSpace = "pre-line";
      setText(".ab-hero p", about.heroDescription);
      setText(".ab-copy h2", about.introTitle);
      const paragraphs = document.querySelectorAll(".ab-copy p");
      if (paragraphs[0]) paragraphs[0].textContent = about.introParagraph1 || "";
      if (paragraphs[1]) paragraphs[1].textContent = about.introParagraph2 || "";
      const photo = document.querySelector(".ab-photo");
      if (photo && data.images?.about) photo.src = data.images.about;
    }
    if (location.pathname.endsWith("/pages/gallery.html")) {
      setText(".hero .eyebrow", "GVHSS Makkaraparamba");
      setText(".hero h1", data.galleryTitle || "Our School Gallery");
      setText(".intro", data.galleryDescription || "A place for the moments, memories and experiences that make our school special.");
      const wrap = document.querySelector(".gallery-wrap");
      if (wrap && Array.isArray(data.gallery) && data.gallery.length) {
        wrap.innerHTML = '<div class="photo-grid">' + data.gallery.map((src, i) =>
          '<figure class="photo-card"><img src="' + String(src).replace(/["<>]/g, "") + '" alt="GVHSS Makkaraparamba school photo ' + (i + 1) + '" loading="lazy"></figure>'
        ).join("") + '</div>';
        const style = document.createElement("style");
        style.textContent = ".photo-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:18px}.photo-card{margin:0;overflow:hidden;border-radius:18px;background:#f3f7fc}.photo-card img{display:block;width:100%;height:260px;object-fit:cover}.photo-card:hover img{transform:scale(1.03);transition:transform .25s}";
        document.head.appendChild(style);
      }
    }
  } catch (error) {
    console.warn("Website content could not be loaded.", error);
  }
})();