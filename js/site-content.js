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
      setText(".topbar-inner > span", (data.siteName || "GVHSS Makkaraparamba").toUpperCase());
      setText(".hero .eyebrow", home.heroEyebrow);
      setText(".hero h1", home.heroTitle);
      const heroHeading = document.querySelector(".hero h1");
      if (heroHeading) heroHeading.style.whiteSpace = "pre-line";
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
      [1,2,3,4].forEach(n => {
        const card = document.querySelector(".feature-card:nth-child(" + n + ")");
        if (card) { setText(".feature-card:nth-child(" + n + ") h3", home["feature" + n + "Title"]); setText(".feature-card:nth-child(" + n + ") p", home["feature" + n + "Description"]); }
      });
      setText(".quote-content blockquote", home.quote);
      setText(".gallery-preview .eyebrow", home.galleryEyebrow);
      setText(".gallery-preview h2", home.galleryTitle);
      setText(".gallery-preview-copy", home.galleryDescription);
      setText(".contact-copy .eyebrow", home.contactEyebrow);
      setText(".contact-copy h2", home.contactTitle);
      setText(".contact-copy > p", home.contactDescription);
      const visibility = data.visibility || {};
      [["highlights","#highlights"],["quote",".quote-band"],["gallery","#gallery"],["contact","#contact"]].forEach(([key,selector]) => { const section=document.querySelector(selector); if(section) section.hidden=visibility[key]===false; });
      if (data.theme) { const root=document.documentElement; if(data.theme.primary) root.style.setProperty("--blue",data.theme.primary); if(data.theme.navy) root.style.setProperty("--navy",data.theme.navy); if(data.theme.pale) root.style.setProperty("--blue-pale",data.theme.pale); }
      const galleryTitle = data.galleryTitle || "Our School Gallery";
      const hero = document.querySelector(".hero-photo");
      if (hero && data.images?.hero) hero.style.backgroundImage = "url('" + data.images.hero + "')";
      const welcome = document.querySelector(".welcome-image");
      if (welcome && data.images?.welcome) welcome.src = data.images.welcome;
      const wa = document.getElementById("whatsapp-float");
      if (wa && /^\d{10,15}$/.test(data.whatsappNumber || "")) wa.dataset.number = data.whatsappNumber;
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
    const galleryImages = Array.isArray(data.gallery) ? data.gallery.filter(src => typeof src === "string" && src.startsWith("/assets/images/")) : [];
    const galleryStyle = document.createElement("style");
    galleryStyle.textContent = ".photo-grid,.home-gallery-strip{display:flex;gap:16px;overflow-x:auto;overflow-y:hidden;padding:4px 2px 16px;scroll-snap-type:x mandatory;scroll-behavior:smooth;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;touch-action:pan-x}.photo-grid{margin:8px 0 20px}.photo-card{flex:0 0 clamp(250px,34vw,390px);width:clamp(250px,34vw,390px);margin:0;overflow:hidden;border-radius:16px;background:#f3f7fc;scroll-snap-align:start}.photo-card img{display:block;width:100%;height:clamp(190px,26vw,280px);object-fit:cover;transition:transform .25s}.photo-card:hover img{transform:scale(1.03)}.home-gallery-strip{margin-top:24px}.home-gallery-strip a{flex:0 0 clamp(250px,34vw,390px);width:clamp(250px,34vw,390px);display:block;overflow:hidden;border-radius:15px;aspect-ratio:4/3;background:#f3f7fc;scroll-snap-align:start}.home-gallery-strip img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .25s}.home-gallery-strip a:hover img{transform:scale(1.04)}.photo-grid::-webkit-scrollbar,.home-gallery-strip::-webkit-scrollbar{height:8px}.photo-grid::-webkit-scrollbar-thumb,.home-gallery-strip::-webkit-scrollbar-thumb{background:#c7d5e4;border-radius:20px}.photo-grid,.home-gallery-strip{scrollbar-width:thin;scrollbar-color:#c7d5e4 transparent}@media(max-width:600px){.photo-grid,.home-gallery-strip{gap:12px;padding-bottom:12px}.photo-card,.home-gallery-strip a{flex-basis:82vw;width:82vw}.photo-card img{height:230px}}";
    document.head.appendChild(galleryStyle);

    // Show recent photos on the homepage as well as the full gallery page.
    if (document.body.id === "top") {
      const section = document.querySelector("#gallery .gallery-preview-inner");
      if (section && galleryImages.length) {
        let strip = section.querySelector(".home-gallery-strip");
        if (!strip) {
          strip = document.createElement("div");
          strip.className = "home-gallery-strip";
          section.appendChild(strip);
        }
        strip.innerHTML = galleryImages.map((src, i) =>
          '<a href="/pages/gallery.html" aria-label="Open school gallery"><img src="' + src.replace(/["<>]/g, "") + '" alt="GVHSS Makkaraparamba school photo ' + (i + 1) + '" loading="lazy"></a>'
        ).join("");
      }
    }

    if (location.pathname.endsWith("/pages/gallery.html")) {
      setText(".hero h1", data.galleryTitle || "Our School Gallery");
      setText(".intro", data.galleryDescription || "A place for the moments, memories and experiences that make our school special.");
      const wrap = document.querySelector(".gallery-wrap");
      if (wrap && galleryImages.length) {
        wrap.innerHTML = '<div class="photo-grid">' + galleryImages.map((src, i) =>
          '<figure class="photo-card"><img src="' + src.replace(/["<>]/g, "") + '" alt="GVHSS Makkaraparamba school photo ' + (i + 1) + '" loading="lazy"></figure>'
        ).join("") + '</div>';
      } else if (wrap) {
        const empty = wrap.querySelector(".empty");
        if (empty) empty.hidden = false;
      }
    }
  } catch (error) {
    console.warn("Website content could not be loaded.", error);
  }
})();