// Effets visuels du site : apparition au défilement, « K » qui suit la souris,
// photos en léger parallaxe, ombre de l'en-tête. Tout est désactivé si le
// visiteur a demandé moins d'animations.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.querySelector(".masthead");
  const onScroll = () => header && header.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Menu du téléphone : le libellé indique « Fermer » quand il est ouvert.
  const menu = document.querySelector(".mobile-menu");
  const label = menu && [...menu.querySelector("summary").childNodes].find(node => node.nodeType === 3 && node.textContent.trim());
  if (label) menu.addEventListener("toggle", () => { label.textContent = menu.open ? "Fermer" : "Menu"; });

  // Un clic sur certaines images les ouvre en grand.
  const zoomables = document.querySelectorAll(".hero-visual .window, .app-shot, .photo-frame, .welcome-photo, .advice-photo, .report-figure > img, .proof-shot > img");
  if (zoomables.length && "HTMLDialogElement" in window) {
    const box = document.createElement("dialog");
    box.className = "lightbox";
    box.setAttribute("aria-label", "Image agrandie");
    box.innerHTML = '<button class="lightbox-close" type="button" aria-label="Fermer">×</button><img alt="">';
    document.body.append(box);
    const big = box.querySelector("img");
    box.addEventListener("click", event => { if (event.target === box || event.target.closest(".lightbox-close")) box.close(); });
    box.addEventListener("close", () => big.removeAttribute("src"));
    for (const element of zoomables) {
      const img = element.matches("img") ? element : element.querySelector("img");
      if (!img) continue;
      element.closest("[aria-hidden]")?.removeAttribute("aria-hidden");
      element.classList.add("zoomable");
      element.setAttribute("role", "button");
      element.tabIndex = 0;
      element.setAttribute("aria-label", "Agrandir l’image");
      const open = () => { big.src = img.src || img.currentSrc; box.showModal(); };
      element.addEventListener("click", open);
      element.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); }
      });
    }
    // Les liens vers une capture l’ouvrent aussi en grand, sans quitter la page.
    for (const link of document.querySelectorAll("a[href$=\".png\"], a[href$=\".webp\"], a[href$=\".jpg\"]")) {
      link.addEventListener("click", event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        big.src = link.href;
        box.showModal();
      });
    }
  }

  if (calm || !("IntersectionObserver" in window)) return;

  // Apparition douce des blocs quand ils entrent à l'écran.
  const targets = document.querySelectorAll([
    "main section > .wrap > h2", ".section-heading", ".gallery-inner > h2",
    ".service-tile", ".plan-card", ".offer-grid article", ".work-preview-grid article",
    ".application-card", ".photo-frame", ".scope-list > div", ".example-list article",
    ".question-list details", ".welcome-photo", ".welcome-grid > div", ".work-case",
    ".live-board", ".steps li", ".rate-panel", ".estimator", ".advice-photo", ".demo-board",
    ".split-heading", ".audience-grid article", ".commitment-grid li", ".home-steps-grid li",
    ".related-card", ".cta-frame", ".intro-index a", ".about-facts li"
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
