const topNavButtons = Array.from(document.querySelectorAll(".topnav-link"));
const sidebarLinks = Array.from(document.querySelectorAll(".sidebar-nav .nav-link"));
const familySections = Array.from(document.querySelectorAll("[data-family-section]"));
const tagChips = Array.from(document.querySelectorAll(".tag-chip"));
const cards = Array.from(document.querySelectorAll(".agent-card"));
const reveals = Array.from(document.querySelectorAll(".reveal"));
const typeButtons = Array.from(document.querySelectorAll("#generationType .pill-button"));
const faqButtons = Array.from(document.querySelectorAll(".faq-question"));
const builderBlocks = Array.from(document.querySelectorAll(".builder-block"));
const examplePrompts = Array.from(document.querySelectorAll(".example-chip"));
const refineChips = Array.from(document.querySelectorAll(".refine-chip"));
const previewThumbs = Array.from(document.querySelectorAll(".preview-thumb"));
const newGenerateButton = document.getElementById("newGenerateButton");
const ideaInput = document.getElementById("ideaInput");
const advancedToggle = document.getElementById("advancedToggle");
const advancedPanel = document.getElementById("advancedPanel");
const builderSuggestions = document.getElementById("builderSuggestions");
const interpretationText = document.getElementById("interpretationText");
const conceptTags = document.getElementById("conceptTags");
const refinementList = document.getElementById("refinementList");
const confidenceBadge = document.getElementById("confidenceBadge");
const modelBadge = document.getElementById("modelBadge");
const modelSelect = document.getElementById("modelSelect");
const previewImage = document.getElementById("previewImage");
const adaptiveGroups = Array.from(document.querySelectorAll(".adaptive-group"));
const authModal = document.getElementById("authModal");
const authBackdrop = document.getElementById("authBackdrop");
const authClose = document.getElementById("authClose");

let activeFamily = "all";
let activeTag = null;

const builderData = {
  subject: ["Luxury perfume bottle", "Editorial portrait", "Futuristic app interface", "Minimal coffee setup"],
  style: ["Premium cinematic", "Editorial minimal", "High-fashion glossy", "Futuristic clean"],
  lighting: ["Soft studio glow", "Dramatic rim light", "Warm morning light", "Controlled neon edge light"],
  mood: ["Calm and premium", "Bold and dramatic", "Clean and minimal", "Aspirational and polished"],
};

const previewMap = {
  video: "assets/visual-transition-wave.svg",
  product: "assets/visual-model-stack.svg",
  portrait: "assets/visual-motion-runway.svg",
  default: "assets/hero-showcase.svg",
};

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

function appendPromptText(text) {
  const current = ideaInput.value.trim();
  ideaInput.value = current ? `${current}, ${text}` : text;
  updateIntentUI();
}

function renderBuilderSuggestions(type) {
  const suggestions = builderData[type] || [];
  builderSuggestions.innerHTML = suggestions
    .map((item) => `<button class="suggestion-chip" type="button">${item}</button>`)
    .join("");

  Array.from(builderSuggestions.querySelectorAll(".suggestion-chip")).forEach((chip) => {
    chip.addEventListener("click", () => appendPromptText(chip.textContent));
  });
}

function detectIntent(text) {
  const value = text.toLowerCase();
  const isVideo = /video|motion|camera|transition|teaser|animation|clip/.test(value);
  const isProduct = /product|bottle|packaging|material|surface|perfume|device/.test(value);
  const isPortrait = /portrait|face|skin|beauty|fashion model|headshot/.test(value);

  return {
    video: isVideo,
    product: isProduct,
    portrait: isPortrait,
  };
}

function extractConcepts(text) {
  if (!text.trim()) {
    return ["Subject", "Style", "Lighting"];
  }

  return text
    .split(/[,.]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 4);
}

function buildRefinements(text, intent) {
  const refinements = [];

  if (!/light|lighting|glow|shadow/.test(text.toLowerCase())) {
    refinements.push("Add lighting direction for more consistent output");
  }

  if (!/style|cinematic|editorial|minimal|realistic/.test(text.toLowerCase())) {
    refinements.push("Specify a stronger visual style");
  }

  if (intent.video) {
    refinements.push("Define camera movement or pacing");
  } else if (intent.product) {
    refinements.push("Describe material finish and reflections");
  } else if (intent.portrait) {
    refinements.push("Clarify facial detail and skin texture");
  } else {
    refinements.push("Clarify subject and output type");
  }

  return refinements.slice(0, 3);
}

function updateIntentUI() {
  const text = ideaInput.value.trim();
  const intent = detectIntent(text);
  const concepts = extractConcepts(text);
  const refinements = buildRefinements(text, intent);

  adaptiveGroups.forEach((group) => {
    const key = group.dataset.intentGroup;
    const shouldShow = intent[key];
    group.classList.toggle("is-relevant", shouldShow);
    group.hidden = !shouldShow;
  });

  if (!intent.video && !intent.product && !intent.portrait) {
    adaptiveGroups.forEach((group) => {
      group.hidden = false;
      group.classList.remove("is-relevant");
    });
  }

  interpretationText.textContent = text
    ? `MIDILLI interprets this as a ${intent.video ? "motion-led" : intent.product ? "product-focused" : intent.portrait ? "portrait-focused" : "general visual"} request centered on ${concepts[0].toLowerCase()}.`
    : "MIDILLI will interpret your prompt here before generation.";

  conceptTags.innerHTML = concepts
    .map((concept, index) => `<span class="tag-chip${index === 0 ? " is-active" : ""}">${concept}</span>`)
    .join("");

  refinementList.innerHTML = refinements
    .map((item) => `<button class="refine-chip" type="button">${item}</button>`)
    .join("");

  Array.from(refinementList.querySelectorAll(".refine-chip")).forEach((chip) => {
    chip.addEventListener("click", () => appendPromptText(chip.textContent));
  });

  confidenceBadge.textContent = `Confidence: ${text.length > 90 ? "high" : text.length > 35 ? "medium" : "low"}`;
  modelBadge.textContent = `Model: ${modelSelect.value}`;

  if (intent.video) {
    previewImage.src = previewMap.video;
  } else if (intent.product) {
    previewImage.src = previewMap.product;
  } else if (intent.portrait) {
    previewImage.src = previewMap.portrait;
  } else {
    previewImage.src = previewMap.default;
  }
}

function setActiveFamily(family) {
  activeFamily = family;
  topNavButtons.forEach((item) => {
    item.classList.toggle("active", item.dataset.family === family);
  });
  syncDiscovery();
}

function setActiveSidebar(link) {
  sidebarLinks.forEach((item) => item.classList.remove("active"));
  link.classList.add("active");
}

function scrollToSection(id) {
  const target = document.getElementById(id);

  if (!target) {
    return;
  }

  target.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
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
    setActiveFamily(button.dataset.family);
  });
});

sidebarLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    setActiveSidebar(link);

    const familyTarget = link.dataset.familyTarget;
    const scrollTarget = link.dataset.scrollTarget;

    if (familyTarget) {
      setActiveFamily(familyTarget);
    } else if (scrollTarget === "creationEngine") {
      setActiveFamily("all");
    }

    window.setTimeout(() => {
      if (scrollTarget) {
        scrollToSection(scrollTarget);
      }
    }, 20);
  });
});

builderBlocks.forEach((block) => {
  block.addEventListener("click", () => {
    builderBlocks.forEach((item) => item.classList.remove("active"));
    block.classList.add("active");
    renderBuilderSuggestions(block.dataset.builder);
  });
});

examplePrompts.forEach((prompt) => {
  prompt.addEventListener("click", () => {
    ideaInput.value = prompt.textContent.trim();
    updateIntentUI();
    ideaInput.focus();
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
    updateIntentUI();
  });
});

if (advancedToggle && advancedPanel) {
  advancedToggle.addEventListener("click", () => {
    const isHidden = advancedPanel.hasAttribute("hidden");
    advancedPanel.toggleAttribute("hidden");
    advancedToggle.textContent = isHidden ? "Hide Advanced" : "Refine / Advanced";
  });
}

if (ideaInput) {
  ideaInput.addEventListener("input", updateIntentUI);
}

if (modelSelect) {
  modelSelect.addEventListener("change", updateIntentUI);
}

previewThumbs.forEach((thumb) => {
  thumb.addEventListener("click", () => {
    previewThumbs.forEach((item) => item.classList.remove("is-active"));
    thumb.classList.add("is-active");
    const image = thumb.querySelector("img");

    if (image) {
      previewImage.src = image.getAttribute("src");
    }
  });
});

refineChips.forEach((chip) => {
  chip.addEventListener("click", () => appendPromptText(chip.textContent));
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

if (newGenerateButton && ideaInput) {
  newGenerateButton.addEventListener("click", () => {
    setActiveFamily("all");
    scrollToSection("creationEngine");

    window.setTimeout(() => {
      ideaInput.focus();
    }, 250);
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && authModal.classList.contains("is-open")) {
    closeAuthModal();
  }
});

setupRevealMotion();
renderBuilderSuggestions("subject");
updateIntentUI();
syncDiscovery();
