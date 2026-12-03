/* GVHSS Makkaraparamba — website interactions */
document.addEventListener("DOMContentLoaded", async () => {
  let HM_WHATSAPP_NUMBER = "";
  try {
    const response = await fetch("/data/site-content.json", { cache: "no-store" });
    if (response.ok) {
      const settings = await response.json();
      HM_WHATSAPP_NUMBER = String(settings.whatsappNumber || "").replace(/\D/g, "");
    }
  } catch (_) {}

  if (window.lucide) window.lucide.createIcons();
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const menuToggle = document.querySelector(".menu-toggle");
  const mainNav = document.getElementById("main-nav");
  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const open = mainNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open menu");
    }));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        mainNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  const floatingTop = document.querySelector(".floating-top");
  if (floatingTop) {
    const update = () => floatingTop.classList.toggle("visible", window.scrollY > 350);
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  function validNumber() { return /^\d{10,15}$/.test(HM_WHATSAPP_NUMBER); }
  function openWhatsApp(message) {
    if (!validNumber()) {
      alert("The school's official WhatsApp number has not been configured yet.");
      return;
    }
    window.open("https://wa.me/" + HM_WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");
  }

  const whatsappFloat = document.getElementById("whatsapp-float");
  if (whatsappFloat) whatsappFloat.addEventListener("click", event => {
    event.preventDefault();
    openWhatsApp("Hello Sir, I would like to know more about GVHSS Makkaraparamba.");
  });

  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  if (form) form.addEventListener("submit", event => {
    event.preventDefault();
    const values = new FormData(form);
    const name = String(values.get("name") || "").trim();
    const email = String(values.get("email") || "").trim();
    const subject = String(values.get("subject") || "").trim();
    const message = String(values.get("message") || "").trim();
    if (!name || !subject || !message) {
      if (status) status.textContent = "Please complete all required fields.";
      return;
    }
    if (!validNumber()) {
      if (status) status.textContent = "The school's official WhatsApp number has not been configured yet.";
      return;
    }
    if (status) status.textContent = "Opening WhatsApp. Please review your message and press Send.";
    openWhatsApp(["Hello Sir,", "", "I have an enquiry about GVHSS Makkaraparamba.", "", "Name: " + name, email ? "Email: " + email : "", "Topic: " + subject, "", "Message:", message].filter(Boolean).join("\n"));
  });
});
