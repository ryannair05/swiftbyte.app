if ("scrollRestoration" in history && !location.hash) history.scrollRestoration = "manual";

// Shared behaviour for every page: the mobile menu, the header hairline, scroll reveals, the
// pinned dining story, the promo video, and the scan-to-download panel. No dependencies.

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navigation");
function closeMenu() {
  menuButton?.setAttribute("aria-expanded", "false");
  navigation?.classList.remove("is-open");
}
menuButton?.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") !== "true";
  menuButton.setAttribute("aria-expanded", String(open));
  navigation.classList.toggle("is-open", open);
});
navigation?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

// The header only gets its hairline once there's content scrolling underneath it.
const header = document.querySelector(".header");
const syncHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 8);
syncHeader();
window.addEventListener("scroll", syncHeader, { passive: true });

// Reveal sections as they arrive. Without IntersectionObserver everything simply stays visible.
const revealItems = document.querySelectorAll(".reveal");
if (revealItems.length && "IntersectionObserver" in window) {
  document.documentElement.classList.add("js-reveal");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  revealItems.forEach((item) => revealObserver.observe(item));
}

// Hero waterfall: real dishes from Penn State menus drift past behind the headline.
const rain = document.querySelector(".dish-rain");
if (rain) {
  const dishes = ["Miso Glazed Cod", "Baked Potato", "Garlic Roasted Broccoli", "Veggie Burger", "Old Bay Fries", "Vegetable Lo Mein", "Corn Muffin", "Italian Sausage Sandwich", "Zucchini & Yellow Squash", "Buffalo Chicken Slider", "Maple Ginger Carrots", "Herb Roasted Salmon", "Belgian Waffle", "Greek Yogurt & Berries", "Cilantro Lime Rice", "Black Beans", "Grilled Herb Chicken Breast", "Fresh Roasted Brussels Sprouts", "Orange Teriyaki Chicken Skewer", "Ranch Fries", "Pulled Mushroom Quesabirria Tacos", "Cheese Pizza", "Penne Pasta", "Summer Bean Blend", "Cookies & Cream Brownie", "Scrambled Eggs", "Island Grilled Fish", "Seasoned Curly Fries"];
  const dots = ["#34c759", "#7d5cff", "#2acacc", "transparent", "transparent"];
  const cols = window.matchMedia("(max-width: 760px)").matches ? 3 : 7;
  for (let c = 0; c < cols; c++) {
    const col = document.createElement("div");
    col.className = "dish-col";
    col.style.setProperty("--dur", `${70 + ((c * 17) % 40)}s`);
    const order = dishes.slice(c * 4).concat(dishes.slice(0, c * 4));
    // Two identical halves loop seamlessly; each half repeats enough to cover a tall section.
    const half = Array(Math.max(1, Math.ceil(rain.offsetHeight / (order.length * 48)))).fill(order).flat();
    for (const name of half.concat(half)) {
      const row = document.createElement("span");
      row.textContent = name;
      row.style.setProperty("--dot", dots[(name.length + c) % dots.length]);
      col.append(row);
    }
    rain.append(col);
  }
}

// Download panel: a field of QR-code pixels that keep flickering, as if being scanned.
const field = document.querySelector(".qr-field");
if (field) {
  const cells = [];
  for (let i = 0; i < 520; i++) {
    const cell = document.createElement("i");
    if (Math.random() < 0.45) cell.className = "on";
    field.append(cell);
    cells.push(cell);
  }
  setInterval(() => {
    for (let i = 0; i < 24; i++) cells[(Math.random() * cells.length) | 0].classList.toggle("on");
  }, 160);
}

// Dining story: four feature tabs and a carousel of phones. The active phone faces you and its
// neighbours angle away on either side. It advances on its own while in view (the active tab shows
// a progress bar; hovering pauses it), and you can click a tab, click a side phone, tap a dot or swipe.
const story = document.querySelector(".story");
if (story) {
  const steps = [...story.querySelectorAll(".story-step")];
  const stage = story.querySelector(".story-stage");
  const screens = [...stage.querySelectorAll("img")];
  const n = screens.length;
  let current = 0;
  let inView = false;

  const dotBar = document.createElement("div");
  dotBar.className = "story-dots";
  const dots = screens.map((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Show screen ${i + 1} of ${n}`);
    dot.addEventListener("click", () => go(i));
    dotBar.append(dot);
    return dot;
  });
  stage.after(dotBar);

  // Position of each phone relative to the active one: 0 faces you, ±1 angle away, ±2 are hidden.
  // A phone that would have to cross behind the others first jumps (unanimated) to the hidden slot
  // on the side it's entering from, so every visible move is a short, natural turn.
  const layout = (dir) => {
    screens.forEach((screen, i) => {
      let pos = (i - current + n) % n;
      if (pos > n / 2) pos -= n;
      if (Math.abs(pos) === n / 2) pos = dir > 0 ? -2 : 2;
      const old = Number(screen.dataset.pos);
      if (!Number.isNaN(old) && Math.abs(pos - old) > 1) {
        screen.classList.add("no-anim");
        screen.dataset.pos = String(pos > 0 ? 2 : -2);
        void screen.offsetWidth;
        screen.classList.remove("no-anim");
      }
      screen.dataset.pos = String(pos);
      screen.setAttribute("aria-hidden", String(pos !== 0));
    });
  };
  const select = () => {
    steps.forEach((step, i) => {
      const on = i === current;
      step.classList.toggle("is-active", on);
      step.setAttribute("aria-selected", String(on));
      step.tabIndex = on ? 0 : -1;
    });
    dots.forEach((dot, i) => dot.setAttribute("aria-current", String(i === current)));
  };
  function go(index) {
    index = (index + n) % n;
    if (index === current) return;
    const dir = (index - current + n) % n <= n / 2 ? 1 : -1;
    current = index;
    elapsed = 0;
    layout(dir);
    select();
  }
  layout(1);
  select();

  steps.forEach((step, i) => {
    step.addEventListener("click", () => go(i));
    step.addEventListener("keydown", (event) => {
      const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        go(i);
      } else if (keys[event.key]) {
        event.preventDefault();
        go(current + keys[event.key]);
        steps[current].focus();
      }
    });
  });
  screens.forEach((screen, i) => screen.addEventListener("click", () => go(i)));

  // Swipe (touch or mouse drag) on the phones.
  let startX = null;
  stage.addEventListener("pointerdown", (event) => (startX = event.clientX));
  stage.addEventListener("pointerup", (event) => {
    if (startX === null) return;
    const dx = event.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) go(current + (dx < 0 ? 1 : -1));
  });

  // Auto-advance, driven by a frame loop rather than CSS animation events so it can't stall: the
  // active tab's bar fills over DURATION while the carousel is on screen, then the next screen turns
  // in. Dragging the phones holds it; any manual change restarts the bar.
  const DURATION = 5500;
  let elapsed = 0;
  let last = 0;
  let dragging = false;
  const bars = steps.map((step) => step.querySelector(".step-progress"));
  const frame = (now) => {
    const dt = last ? Math.min(now - last, 100) : 0;
    last = now;
    if (inView && !dragging && !document.hidden) elapsed += dt;
    bars.forEach((bar, i) => (bar.style.transform = `scaleX(${i === current ? Math.min(1, elapsed / DURATION) : 0})`));
    if (elapsed >= DURATION) go(current + 1);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  stage.addEventListener("pointerdown", () => (dragging = true));
  window.addEventListener("pointerup", () => (dragging = false));
  window.addEventListener("pointercancel", () => (dragging = false));
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => (inView = entry.isIntersecting), { threshold: 0.35 }).observe(stage);
  } else {
    inView = true;
  }
}

// Halls turnstile: the five halls sit on a ring that turns with the page as you scroll past.
const ring = document.querySelector(".halls");
if (ring) {
  const items = [...ring.children];
  let angle = 0;
  let target = 0;
  let running = false;
  const place = () => {
    const radius = Math.min(ring.clientWidth * (window.innerWidth < 761 ? 0.4 : 0.42), 470);
    items.forEach((item, i) => {
      const a = (i / items.length) * Math.PI * 2 + angle;
      const depth = (Math.cos(a) + 1) / 2; // 1 = front, 0 = back
      item.style.transform = `translateX(${(Math.sin(a) * radius).toFixed(1)}px) translateY(${((1 - depth) * -26).toFixed(1)}px) scale(${(0.58 + 0.42 * depth).toFixed(3)})`;
      item.style.opacity = (0.25 + 0.75 * depth).toFixed(3);
      item.style.zIndex = String(Math.round(depth * 10));
      item.style.filter = depth < 0.5 ? `blur(${((0.5 - depth) * 3).toFixed(1)}px)` : "";
    });
  };
  const tick = () => {
    angle += (target - angle) * 0.1;
    place();
    if (Math.abs(target - angle) > 0.0005) requestAnimationFrame(tick);
    else running = false;
  };
  const onScroll = () => {
    const rect = ring.getBoundingClientRect();
    const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
    target = -Math.min(1, Math.max(0, progress)) * Math.PI * 1.6;
    if (!running) {
      running = true;
      requestAnimationFrame(tick);
    }
  };
  onScroll();
  angle = target;
  place();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", place);
}

// Your day: the week's classes pop into the calendar once it's in view, then a "today" column
// steps through the week, brightening that day's classes and shimmering its free gaps.
const calendar = document.querySelector(".calendar");
if (calendar && "IntersectionObserver" in window) {
  const bg = calendar.querySelector(".cal-bg");
  const days = [...calendar.querySelectorAll(".cal-days span")];
  const blocks = [...calendar.querySelectorAll(".blk")];
  let day = 0;
  let timer = null;
  const showDay = () => {
    bg.style.setProperty("--day", day);
    days.forEach((d, i) => d.classList.toggle("is-today", i === day));
    blocks.forEach((b) => b.classList.toggle("is-today", Number(b.style.getPropertyValue("--d")) === day));
  };
  showDay();
  new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        calendar.classList.add("is-in");
        timer ??= setInterval(() => {
          day = (day + 1) % days.length;
          showDay();
        }, 2600);
      } else if (timer) {
        clearInterval(timer);
        timer = null;
      }
    },
    { rootMargin: "0px 0px -15% 0px" },
  ).observe(calendar);
}

// Promo video: plays only while on screen; a manual pause sticks until the viewer presses play.
const promo = document.getElementById("promo");
const promoToggle = document.querySelector(".film-toggle");
if (promo && promoToggle) {
  let pausedByViewer = false;
  const syncToggle = () => {
    const playing = !promo.paused;
    promoToggle.setAttribute("aria-pressed", String(playing));
    promoToggle.setAttribute("aria-label", playing ? "Pause video" : "Play video");
  };
  promo.addEventListener("play", syncToggle);
  promo.addEventListener("pause", syncToggle);
  promoToggle.addEventListener("click", () => {
    pausedByViewer = !promo.paused;
    if (pausedByViewer) promo.pause();
    else promo.play().catch(() => {});
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !pausedByViewer) promo.play().catch(() => {});
        else if (!entry.isIntersecting) promo.pause();
      },
      { threshold: 0.4 },
    ).observe(promo);
  }
}

// "Get the app": iPhone, iPad, Mac and Android go through /download.html to their store.
// Other desktops have no store to open, so they get a scan-to-download panel instead.
// /download.html also sends those desktops to /#get, which opens the same panel.
const isStorePlatform = /iPad|iPhone|iPod|Macintosh|Android/i.test(navigator.userAgent);
let getPanel;
function openGetPanel() {
  if (!getPanel) {
    getPanel = document.createElement("aside");
    getPanel.className = "get-panel";
    getPanel.setAttribute("role", "dialog");
    getPanel.setAttribute("aria-labelledby", "get-panel-title");
    getPanel.tabIndex = -1;
    getPanel.innerHTML = `
      <img class="get-qr" src="/assets/brand/qr-download.svg" width="112" height="112" alt="QR code for the Halls download page" />
      <div>
        <p class="get-title" id="get-panel-title">Get Halls on your phone</p>
        <p>Point your phone’s camera at the code. Halls is free on iPhone, iPad, Mac and Android.</p>
        <div class="get-badges">
          <a href="https://apps.apple.com/us/app/halls-campus-dining/id6446225508"><img src="/assets/brand/app-store.svg" width="108" height="36" alt="Download on the App Store" /></a>
          <a href="https://play.google.com/store/apps/details?id=com.ryannair05.meetandeat"><img src="/GetItOnGooglePlay.svg" width="139" height="54" alt="Get it on Google Play" /></a>
        </div>
      </div>
      <button class="get-close" type="button" aria-label="Close">×</button>`;
    getPanel.querySelector(".get-close").addEventListener("click", closeGetPanel);
    document.body.append(getPanel);
  }
  getPanel.hidden = false;
  getPanel.focus({ preventScroll: true });
}
function closeGetPanel() {
  if (!getPanel || getPanel.hidden) return;
  getPanel.hidden = true;
  if (location.hash === "#get") history.replaceState(null, "", location.pathname + location.search);
}
if (!isStorePlatform) {
  document.querySelectorAll('a[href="/download.html"]').forEach((link) =>
    link.addEventListener("click", (event) => {
      event.preventDefault();
      openGetPanel();
    }),
  );
  if (location.hash === "#get") openGetPanel();
}
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  closeGetPanel();
  if (menuButton?.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menuButton.focus();
  }
});
