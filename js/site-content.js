(async function () {
  const fallback = {};
  try {
    const response = await fetch("/data/site-content.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Site content request failed: " + response.status);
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
    const galleryImages = Array.isArray(data.gallery)
      ? data.gallery.filter(src => typeof src === "string" && /^\/?assets\/images\/[a-zA-Z0-9_./-]+$/.test(src))
      : [];
    const safeImagePath = src => src.startsWith("/") ? src : "/" + src;
    const makeGalleryCard = (src, index, homeCard = false) => {
      const card = document.createElement(homeCard ? "a" : "article");
      card.className = homeCard ? "home-gallery-card" : "gallery-post";
      if (homeCard) {
        card.href = "/pages/gallery.html";
        card.setAttribute("aria-label", "Open school gallery photo " + (index + 1));
      }
      const image = document.createElement("img");
      image.src = safeImagePath(src);
      image.alt = "GVHSS Makkaraparamba school photograph " + (index + 1);
      image.loading = index < 2 ? "eager" : "lazy";
      image.decoding = "async";
      image.addEventListener("error", () => {
        const parent = image.closest(".gallery-post, .home-gallery-card");
        if (parent) parent.classList.add("image-unavailable");
      }, { once: true });
      const frame = document.createElement("span");
      frame.className = "gallery-image-frame";
      frame.appendChild(image);
      card.appendChild(frame);
      if (!homeCard) {
        const meta = document.createElement("div");
        meta.className = "gallery-post-meta";
        const mark = document.createElement("span");
        mark.className = "gallery-avatar";
        mark.textContent = "GV";
        const identity = document.createElement("span");
        identity.className = "gallery-identity";
        const name = document.createElement("strong");
        name.textContent = "GVHSS Makkaraparamba";
        const sub = document.createElement("small");
        sub.textContent = "School moments";
        identity.append(name, sub);
        const number = document.createElement("span");
        number.className = "gallery-post-number";
        number.textContent = String(index + 1).padStart(2, "0");
        meta.append(mark, identity, number);
        card.appendChild(meta);
      }
      return card;
    };
    const enableGalleryRail = (rail, previous, next) => {
      if (!rail) return;
      const step = () => Math.max(rail.clientWidth * 0.78, 260);
      previous?.addEventListener("click", () => rail.scrollBy({ left: -step(), behavior: "smooth" }));
      next?.addEventListener("click", () => rail.scrollBy({ left: step(), behavior: "smooth" }));
      const update = () => {
        if (previous) previous.disabled = rail.scrollLeft <= 4;
        if (next) next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
      };
      rail.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
      requestAnimationFrame(update);
    };

    if (document.body.id === "top") {
      const section = document.querySelector("#gallery");
      const rail = section?.querySelector(".home-gallery-strip");
      const count = section?.querySelector("[data-gallery-count]");
      if (rail && galleryImages.length) {
        rail.replaceChildren(...galleryImages.map((src, i) => makeGalleryCard(src, i, true)));
        if (count) count.textContent = galleryImages.length + (galleryImages.length === 1 ? " photo" : " photos");
        enableGalleryRail(rail, section.querySelector("[data-gallery-prev]"), section.querySelector("[data-gallery-next]"));
      } else if (section && !galleryImages.length) {
        const empty = section.querySelector(".home-gallery-empty");
        if (empty) empty.hidden = false;
        if (count) count.textContent = "Photos coming soon";
      }
    }

    if (location.pathname.endsWith("/pages/gallery.html") || location.pathname.endsWith("/pages/gallery")) {
      setText(".gallery-hero h1", data.galleryTitle || "Our School Gallery");
      setText(".intro", data.galleryDescription || "A place for the moments, memories and experiences that make our school special.");
      const rail = document.querySelector(".gallery-posts");
      const count = document.querySelector("[data-gallery-count]");
      const empty = document.querySelector(".gallery-empty");
      if (rail && galleryImages.length) {
        rail.replaceChildren(...galleryImages.map((src, i) => makeGalleryCard(src, i)));
        if (count) count.textContent = galleryImages.length + (galleryImages.length === 1 ? " photo" : " photos");
        if (empty) empty.hidden = true;
        enableGalleryRail(rail, document.querySelector("[data-gallery-prev]"), document.querySelector("[data-gallery-next]"));
      } else if (empty) {
        empty.hidden = false;
        if (count) count.textContent = "Photos coming soon";
      }
    }
  } catch (error) {
    console.warn("Website content could not be loaded.", error);
    const galleryEmpty = document.querySelector(".gallery-empty");
    const homeEmpty = document.querySelector(".home-gallery-empty");
    const galleryCount = document.querySelector(".gallery-page [data-gallery-count]");
    const homeCount = document.querySelector("#gallery [data-gallery-count]");
    if (galleryEmpty) galleryEmpty.hidden = false;
    if (homeEmpty) homeEmpty.hidden = false;
    if (galleryCount) galleryCount.textContent = "Gallery temporarily unavailable";
    if (homeCount) homeCount.textContent = "Gallery temporarily unavailable";
    const rail = document.querySelector(".gallery-posts");
    if (rail) rail.replaceChildren();
  }
})();