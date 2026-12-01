// PosterVerse 1.0 — interaction layer
(() => {
  "use strict";

  const header = document.querySelector("[data-header]");
  const navToggle = document.querySelector("[data-nav-toggle]");
  const nav = document.getElementById("site-nav");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Header state ------------------------------------------------------- */
  const onScroll = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobile navigation -------------------------------------------------- */
  const setNav = (open) => {
    if (!header || !navToggle) return;
    header.classList.toggle("nav-open", open);
    document.body.classList.toggle("nav-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    const label = navToggle.querySelector(".sr-only");
    if (label) label.textContent = open ? "Close menu" : "Open menu";
  };

  navToggle?.addEventListener("click", () => {
    setNav(!header.classList.contains("nav-open"));
  });

  document.querySelector("[data-nav-scrim]")?.addEventListener("click", () => setNav(false));

  nav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setNav(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header?.classList.contains("nav-open")) {
      setNav(false);
      navToggle?.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) setNav(false);
  });

  /* Reveal on scroll --------------------------------------------------- */
  const revealItems = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -56px 0px" }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  /* Scrollspy ---------------------------------------------------------- */
  const navLinks = Array.from(document.querySelectorAll('.nav > a[href^="#"]:not(.btn)'));
  if (navLinks.length && "IntersectionObserver" in window) {
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);
    const visibleSections = new Set();

    const syncActive = () => {
      navLinks.forEach((link) => {
        const active = visibleSections.has(link.getAttribute("href").slice(1));
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleSections.add(entry.target.id);
          } else {
            visibleSections.delete(entry.target.id);
          }
        });
        syncActive();
      },
      { rootMargin: "-38% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((section) => spy.observe(section));
  }

  /* FAQ accordion ------------------------------------------------------ */
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });

  /* Poster readiness checklist ---------------------------------------- */
  const checklist = document.querySelector("[data-checklist]");
  if (checklist) {
    const boxes = Array.from(checklist.querySelectorAll("[data-check]"));
    const bar = checklist.querySelector("[data-progress-bar]");
    const track = checklist.querySelector("[data-progress-track]");
    const count = checklist.querySelector("[data-progress-text]");
    const message = checklist.querySelector("[data-checklist-message]");
    const reset = checklist.querySelector("[data-reset]");
    const storageKey = "posterverse-poster-checklist-v1";

    const loadState = () => {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
        if (Array.isArray(saved)) {
          saved.forEach((checked, index) => {
            if (boxes[index]) boxes[index].checked = Boolean(checked);
          });
        }
      } catch (_) {
        /* Private mode or storage disabled — the checklist still works. */
      }
    };

    const update = (save = true) => {
      const done = boxes.filter((box) => box.checked).length;
      const total = boxes.length;
      const complete = done === total;

      if (bar) bar.style.width = `${(done / total) * 100}%`;
      if (count) count.textContent = `${done} / ${total} ready`;
      if (track) track.setAttribute("aria-valuenow", String(done));
      if (message) {
        message.textContent = complete
          ? "Print-ready. Go make it visible."
          : "Start with the story, finish with the file.";
      }
      checklist.classList.toggle("is-complete", complete);

      if (save) {
        try {
          localStorage.setItem(storageKey, JSON.stringify(boxes.map((box) => box.checked)));
        } catch (_) {
          /* Saving is a convenience, not a requirement. */
        }
      }
    };

    loadState();
    update(false);
    boxes.forEach((box) => box.addEventListener("change", () => update(true)));
    reset?.addEventListener("click", () => {
      boxes.forEach((box) => { box.checked = false; });
      update(true);
      boxes[0]?.focus();
    });
  }
})();
