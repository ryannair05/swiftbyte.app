// Motion layer for the homepage (GSAP + ScrollTrigger, vendored in /vendor). Everything here is
// enhancement: without it the page is complete and static. Pieces, top to bottom:
//   1. the hero phones fanning out as you scroll away (desktop; the entrance itself is CSS)
//   2. masked headline reveals
//   4. parallax phones and cards arriving
//   5. clip-path "opening" transitions for the CATA chapter and the download panel
//   6. marquees whose speed and direction follow your scroll
//   7. hover tilt with a pointer-following glare
// The CATA route animation lives only in the CATA chapter (route-diagram.mjs).
(() => {
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger || !document.querySelector(".hero-stage")) return;
  gsap.registerPlugin(ScrollTrigger);
  // Mobile address bars resize the viewport as you scroll; don't recalculate everything when they do.
  ScrollTrigger.config({ ignoreMobileResize: true });
  document.documentElement.classList.add("has-gsap");
  const ease = "expo.out";

  // Wraps each word of a heading in a clipping mask so it can rise into view. Gradient phrases
  // (.accent) move as one piece, because splitting them would restart the gradient per word.
  function splitWords(el) {
    const masks = [];
    const wrap = (node) => {
      const mask = document.createElement("span");
      mask.className = "mask";
      node.replaceWith(mask);
      mask.append(node);
      masks.push(mask);
    };
    [...el.childNodes].forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const parts = node.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.append(part);
          const word = document.createElement("span");
          word.textContent = part;
          frag.append(word);
        });
        const words = [...frag.childNodes].filter((n) => n.nodeType === Node.ELEMENT_NODE);
        node.replaceWith(frag);
        words.forEach(wrap);
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== "BR") {
        wrap(node);
      }
    });
    return masks.map((m) => m.firstElementChild);
  }

  // 1. The hero's entrance is CSS (it plays on first paint). On wider screens, scrolling away fans
  // the side phones out while the centre one lifts toward you.
  const wide = window.matchMedia("(min-width: 761px)").matches;
  // ...and as you scroll away the side phones fan out while the centre one lifts toward you.
  if (wide) gsap
    .timeline({ scrollTrigger: { trigger: ".hero-stage", start: "top 75%", end: "bottom top", scrub: 1 } })
    .to(".hero-phone:nth-child(1)", { xPercent: -16, y: -30, rotation: -6 }, 0)
    .to(".hero-phone:nth-child(3)", { xPercent: 16, y: -30, rotation: 6 }, 0)
    .to(".hero-phone:nth-child(2)", { y: -110, scale: 1.05 }, 0);
  if (wide) gsap.to(".hero > .wrap", { yPercent: 35, opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "45% top", scrub: true } });
  if (wide) gsap.fromTo(".dining-rain .dish-rain", { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: "#dining", start: "top bottom", end: "bottom top", scrub: true } });

  // 2. Section headlines rise word by word; the chapter chip pops in first.
  gsap.utils.toArray(".section .title").forEach((title) => {
    const words = splitWords(title);
    const head = title.closest(".section-head, .reveal") || title;
    head.classList.remove("reveal");
    const eyebrow = head.querySelector(".eyebrow");
    const lede = head.querySelector(".lede");
    const tl = gsap.timeline({ defaults: { ease }, scrollTrigger: { trigger: title, start: "top 84%" } });
    if (eyebrow) tl.from(eyebrow, { x: -24, opacity: 0, duration: 0.6 });
    tl.from(words, { yPercent: 115, duration: 0.9, stagger: 0.045 }, 0.05);
    if (lede) tl.from(lede, { y: 20, opacity: 0, duration: 0.7 }, 0.3);
  });

  // 4b. Phones drift at their own speeds (data-speed), which gives each pair real depth.
  if (wide) gsap.utils.toArray("[data-speed]").forEach((el) => {
    const speed = Number(el.dataset.speed) || 1;
    gsap.fromTo(el, { yPercent: 10 * speed }, {
      yPercent: -10 * speed,
      ease: "none",
      scrollTrigger: { trigger: el.closest("section") || el, start: "top bottom", end: "bottom top", scrub: true },
    });
  });

  // 4c. Cards, tiles and principles arrive in staggered batches.
  ["#your-day .feature", ".bento .tile"].forEach((selector) => {
    const items = gsap.utils.toArray(selector);
    if (!items.length) return;
    gsap.set(items, { opacity: 0, y: 70, scale: 0.94 });
    ScrollTrigger.batch(items, {
      start: "top 88%",
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, scale: 1, duration: 0.85, ease, stagger: 0.07, overwrite: true }),
    });
  });

  // 5. The CATA chapter and the download panel open up like a window as they arrive.
  const transit = document.querySelector(".transit");
  if (transit) {
    gsap.fromTo(transit, { clipPath: "inset(0% 5% round 48px)" }, {
      clipPath: "inset(0% 0% round 0px)",
      ease: "none",
      scrollTrigger: { trigger: transit, start: "top 95%", end: "top 15%", scrub: true },
    });
  }
  const panel = document.querySelector(".download-panel");
  if (panel) {
    panel.classList.remove("reveal");
    gsap.fromTo(panel, { clipPath: "inset(12% 10% round 36px)", scale: 0.96 }, {
      clipPath: "inset(0% 0% round 36px)",
      scale: 1,
      ease: "none",
      scrollTrigger: { trigger: panel, start: "top 95%", end: "top 30%", scrub: true },
    });
    gsap.from(".download-copy > *", {
      y: 30, opacity: 0, duration: 1, ease, stagger: 0.07,
      scrollTrigger: { trigger: panel, start: "top 75%" },
    });
  }

  // 6. Marquees: steady drift, sped up and reversed by scroll velocity.
  gsap.utils.toArray(".marquee").forEach((marquee, i) => {
    const track = marquee.querySelector(".marquee-track");
    const base = i % 2 ? -1 : 1;
    const loop = gsap.to(track, { xPercent: -50, duration: i % 2 ? 30 : 38, ease: "none", repeat: -1 });
    if (base < 0) loop.progress(1).reverse(0);
    loop.timeScale(base);
    ScrollTrigger.create({
      trigger: marquee,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const dir = self.direction * base;
        const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 250, 6);
        gsap.to(loop, { timeScale: dir * boost, duration: 0.2, overwrite: true });
        gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.2, overwrite: false });
      },
    });
  });

  // 7. Hover tilt with glare, on pointers that can hover.
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    gsap.utils.toArray(".tilt").forEach((card) => {
      const rx = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3.out" });
      const ry = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3.out" });
      gsap.set(card, { transformPerspective: 1000 });
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty("--mx", `${x * 100}%`);
        card.style.setProperty("--my", `${y * 100}%`);
        ry((x - 0.5) * 10);
        rx((0.5 - y) * 8);
      });
      card.addEventListener("pointerleave", () => {
        rx(0);
        ry(0);
      });
    });
  }

})();
