// Starts each CATA route diagram (.diagram) when it scrolls into view: the lines draw on, the
// stops and phones arrive, then the route chips (already riding the lines since page load, via
// SMIL animateMotion with negative begin offsets) fade in. Used by / and /meetandeat/cata/.
const diagrams = document.querySelectorAll(".diagram");

if (diagrams.length && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        entry.target.classList.add("is-live");
        setTimeout(() => entry.target.classList.add("is-running"), 1400);
      }
    },
    // Start once the diagram is well into view, not the moment its edge appears.
    { rootMargin: "0px 0px -18% 0px" },
  );
  diagrams.forEach((diagram) => {
    diagram.classList.add("is-ready");
    observer.observe(diagram);
  });
}
