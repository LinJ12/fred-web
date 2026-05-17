const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".site-nav");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
}

const revealItems = document.querySelectorAll(".reveal-on-scroll");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 }
  );

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const hero = document.querySelector(".release-hero");
const releaseTitle = document.querySelector(".release-title");
const heroTrackTitle = document.querySelector("#hero-track-title");
const carousel = document.querySelector("[data-cover-carousel]");
const nextButton = document.querySelector(".carousel-next");
const playToggle = document.querySelector(".play-toggle");
const activeAudio = new Audio();

if (hero && releaseTitle && heroTrackTitle && carousel && nextButton) {
  const cards = Array.from(carousel.querySelectorAll(".cover-card"));
  let activeIndex = Math.max(
    0,
    cards.findIndex((card) => card.dataset.title === "Sunday Morning")
  );

  const resetPlayButton = () => {
    activeAudio.pause();
    activeAudio.currentTime = 0;

    if (playToggle) {
      playToggle.setAttribute("aria-pressed", "false");
      playToggle.textContent = "Play";
      playToggle.setAttribute("aria-label", "Play preview");
    }
  };

  const updateCarousel = () => {
    cards.forEach((card, index) => {
      card.classList.remove("is-active", "is-next", "is-back", "is-exit");
      const position = (index - activeIndex + cards.length) % cards.length;

      if (position === 0) {
        card.classList.add("is-active");
      } else if (position === 1) {
        card.classList.add("is-next");
      } else if (position === 2) {
        card.classList.add("is-back");
      } else {
        card.classList.add("is-exit");
      }
    });

    const current = cards[activeIndex];
    const title = current.dataset.title || "New Track";
    const audioSource = current.dataset.audio || "";

    heroTrackTitle.textContent = title;
    activeAudio.src = audioSource;
    activeAudio.load();
  };

  nextButton.addEventListener("click", () => {
    carousel.classList.add("is-rotating");
    releaseTitle.classList.add("is-changing");

    window.setTimeout(() => {
      resetPlayButton();
      activeIndex = (activeIndex + 1) % cards.length;
      updateCarousel();
      releaseTitle.classList.remove("is-changing");
      carousel.classList.remove("is-rotating");
    }, 220);
  });

  updateCarousel();
}

if (playToggle) {
  activeAudio.addEventListener("ended", () => {
    playToggle.setAttribute("aria-pressed", "false");
    playToggle.textContent = "Play";
    playToggle.setAttribute("aria-label", "Play preview");
  });

  playToggle.addEventListener("click", async () => {
    const isPlaying = playToggle.getAttribute("aria-pressed") === "true";

    if (isPlaying) {
      activeAudio.pause();
      playToggle.setAttribute("aria-pressed", "false");
      playToggle.textContent = "Play";
      playToggle.setAttribute("aria-label", "Play preview");
      return;
    }

    try {
      await activeAudio.play();
      playToggle.setAttribute("aria-pressed", "true");
      playToggle.textContent = "Pause";
      playToggle.setAttribute("aria-label", "Pause preview");
    } catch {
      playToggle.setAttribute("aria-pressed", "false");
      playToggle.textContent = "Play";
      playToggle.setAttribute("aria-label", "Play preview");
    }
  });
}

const pageViews = Array.from(document.querySelectorAll(".page-view"));
const internalPageLinks = Array.from(
  document.querySelectorAll(
    '.site-nav a[href$=".html"], .brand-mark[href$=".html"], .floating-contact[href$=".html"], .text-link[href$=".html"]'
  )
);

const normalizePage = (page) => {
  if (!page || page === "/" || page.endsWith("/")) {
    return "index.html";
  }

  return page.split("/").pop() || "index.html";
};

const showView = (page, options = {}) => {
  const targetPage = normalizePage(page);
  const targetView =
    pageViews.find((view) => view.dataset.page === targetPage) ||
    pageViews.find((view) => view.dataset.page === "index.html");

  if (!targetView) {
    return;
  }

  pageViews.forEach((view) => {
    view.classList.toggle("is-active", view === targetView);
  });

  document.title = targetView.dataset.title || "Frederick Chang";

  document.querySelectorAll(".site-nav a").forEach((link) => {
    const linkPage = normalizePage(link.getAttribute("href"));
    if (linkPage === targetView.dataset.page) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  targetView.querySelectorAll(".reveal-on-scroll").forEach((item) => {
    item.classList.add("is-visible");
  });

  if (options.push) {
    window.history.pushState({ page: targetView.dataset.page }, "", targetView.dataset.page);
  }

  if (options.hash && targetView.dataset.page === "index.html") {
    window.setTimeout(() => {
      document.querySelector(options.hash)?.scrollIntoView({ behavior: "smooth" });
    }, 0);
  } else if (options.scroll !== false) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (nav && toggle) {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }
};

internalPageLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const href = link.getAttribute("href") || "";

    if (!href.endsWith(".html")) {
      return;
    }

    event.preventDefault();
    showView(href, { push: true });
  });
});

window.addEventListener("popstate", () => {
  showView(normalizePage(window.location.pathname), { scroll: false });
});

showView(normalizePage(window.location.pathname), {
  hash: window.location.hash,
  scroll: false
});
