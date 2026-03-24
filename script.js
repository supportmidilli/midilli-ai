const topNavButtons = Array.from(document.querySelectorAll(".topnav-link"));
const familySections = Array.from(document.querySelectorAll("[data-family-section]"));
const tagChips = Array.from(document.querySelectorAll(".tag-chip"));
const cards = Array.from(document.querySelectorAll(".agent-card"));
const reveals = Array.from(document.querySelectorAll(".reveal"));
const typeButtons = Array.from(document.querySelectorAll("#generationType .pill-button"));
const faqButtons = Array.from(document.querySelectorAll(".faq-question"));
const authModal = document.getElementById("authModal");
const authBackdrop = document.getElementById("authBackdrop");
const authClose = document.getElementById("authClose");

let activeFamily = "all";
let activeTag = null;

function openAuthModal() {
  authModal.classList.add("is-open");
  authModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeAuthModal() {
  authModal.classList.remove("is-open");
  authModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function updateSections() {
  familySections.forEach((section) => {
    const sectionFamily = section.dataset.familySection;
    const shouldShow = activeFamily === "all" || sectionFamily === activeFamily || sectionFamily === "featured";
    section.classList.toggle("is-hidden", !shouldShow);
  });
}

function updateCards() {
  cards.forEach((card) => {
    const tags = (card.dataset.tags || "").split(" ");
    const matchesFamily = activeFamily === "all" || tags.includes(activeFamily) || tags.includes("featured");
    const matchesTag = !activeTag || tags.includes(activeTag) || (activeTag === "animation" && tags.includes("motion"));

    card.classList.toggle("is-hidden", !(matchesFamily && matchesTag));
  });
}

function syncDiscovery() {
  updateSections();
  updateCards();
}

function setupRevealMotion() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    reveals.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  reveals.forEach((item, index) => {
    item.style.setProperty("--reveal-delay", `${Math.min(index * 35, 240)}ms`);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      root: null,
      threshold: 0.16,
      rootMargin: "0px 0px -8% 0px",
    }
  );

  reveals.forEach((item) => observer.observe(item));
}

topNavButtons.forEach((button) => {
  button.addEventListener("click", () => {
    topNavButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeFamily = button.dataset.family;
    syncDiscovery();
  });
});

tagChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const nextTag = chip.dataset.tag;
    activeTag = activeTag === nextTag ? null : nextTag;

    tagChips.forEach((item) => {
      item.classList.toggle("is-active", item.dataset.tag === activeTag);
    });

    syncDiscovery();
  });
});

typeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    typeButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
  });
});

faqButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const item = button.closest(".faq-item");
    const isOpen = item.classList.contains("is-open");

    faqButtons.forEach((entry) => {
      entry.setAttribute("aria-expanded", "false");
      entry.closest(".faq-item").classList.remove("is-open");
    });

    if (!isOpen) {
      item.classList.add("is-open");
      button.setAttribute("aria-expanded", "true");
    }
  });
});

cards.forEach((card) => {
  card.setAttribute("role", "button");
  card.addEventListener("click", () => {
    if (!card.classList.contains("is-hidden")) {
      openAuthModal();
    }
  });

  card.setAttribute("tabindex", "0");

  card.addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && !card.classList.contains("is-hidden")) {
      event.preventDefault();
      openAuthModal();
    }
  });
});

authBackdrop.addEventListener("click", closeAuthModal);
authClose.addEventListener("click", closeAuthModal);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && authModal.classList.contains("is-open")) {
    closeAuthModal();
  }
});

setupRevealMotion();
syncDiscovery();
