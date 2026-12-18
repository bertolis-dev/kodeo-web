// Effets visuels du site : apparition au défilement, « K » qui suit la souris,
// photos en léger parallaxe, ombre de l'en-tête. Tout est désactivé si le
// visiteur a demandé moins d'animations.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.querySelector(".masthead");
  const onScroll = () => header && header.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (calm || !("IntersectionObserver" in window)) return;

  // Apparition douce des blocs quand ils entrent à l'écran.
  const targets = document.querySelectorAll([
    "main section > .wrap > h2", ".section-heading", ".gallery-inner > h2",
    ".service-tile", ".plan-card", ".offer-grid article", ".work-preview-grid article",
    ".application-card", ".photo-frame", ".scope-list > div", ".example-list article",
    ".question-list details", ".welcome-photo", ".welcome-grid > div", ".work-case",
    ".live-board", ".steps li", ".rate-panel", ".estimator", ".advice-photo", ".demo-board"
  ].join(","));
  const seen = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const element = entry.target;
      element.classList.add("is-in");
      setTimeout(() => element.classList.remove("reveal", "is-in"), 1400);
      seen.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
  for (const element of targets) {
    if (element.getBoundingClientRect().top < innerHeight * .92) continue;
    const siblings = [...element.parentElement.children].filter(child => child.matches(element.tagName));
    element.style.setProperty("--delay", Math.min(siblings.indexOf(element), 5) * 90 + "ms");
    element.classList.add("reveal");
    seen.observe(element);
  }

  // Le « K » de l'accueil pivote légèrement en suivant la souris.
  const stage = document.querySelector(".showcase");
  const sculpture = stage?.querySelector(".sculpture");
  if (stage && sculpture && matchMedia("(hover: hover)").matches) {
    let frame;
    stage.addEventListener("pointermove", event => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = stage.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width - .5;
        const y = (event.clientY - box.top) / box.height - .5;
        sculpture.style.setProperty("--rx", (-y * 10).toFixed(2) + "deg");
        sculpture.style.setProperty("--ry", (x * 14).toFixed(2) + "deg");
        stage.style.setProperty("--mx", (x + .5) * 100 + "%");
        stage.style.setProperty("--my", (y + .5) * 100 + "%");
      });
    });
    stage.addEventListener("pointerleave", () => {
      sculpture.style.setProperty("--rx", "0deg");
      sculpture.style.setProperty("--ry", "0deg");
    });
  }

  // Les grandes photos glissent un peu plus lentement que la page.
  const photos = [...document.querySelectorAll(".photo-frame img, .welcome-photo img")];
  if (photos.length) {
    let ticking = false;
    const move = () => {
      ticking = false;
      for (const img of photos) {
        const box = img.parentElement.getBoundingClientRect();
        if (box.bottom < 0 || box.top > innerHeight) continue;
        const progress = (box.top + box.height / 2 - innerHeight / 2) / innerHeight;
        img.style.setProperty("--shift", (progress * -8).toFixed(2) + "%");
      }
    };
    addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(move); }
    }, { passive: true });
    move();
  }
})();
