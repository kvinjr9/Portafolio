(() => {
  const root = document.documentElement;
  root.classList.add("js");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover)").matches;

  // Entrada del hero
  requestAnimationFrame(() => document.body.classList.add("is-ready"));

  // Revelado al hacer scroll
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }),
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    io.observe(el);
  });

  // Barra de progreso + rotación 3D ligada al scroll
  const bar = document.querySelector(".progress");
  const scene = document.querySelector(".scene");
  let scrollY = 0;
  const onScroll = () => {
    const max = root.scrollHeight - innerHeight;
    scrollY = window.scrollY;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Escena 3D reacciona al mouse (suavizada)
  let tx = 0, ty = 0, cx = 0, cy = 0;
  if (fine && !reduce && scene) {
    addEventListener("mousemove", (e) => {
      tx = (e.clientX / innerWidth - 0.5) * 36;
      ty = -(e.clientY / innerHeight - 0.5) * 28;
    });
  }
  (function loop() {
    cx += (tx - cx) * 0.06;
    cy += (ty - cy) * 0.06;
    if (scene) {
      scene.style.setProperty("--rx", `${cx + scrollY * 0.04}deg`);
      scene.style.setProperty("--ry", `${cy}deg`);
    }
    requestAnimationFrame(loop);
  })();

  if (!fine || reduce) return;

  // Cursor personalizado
  const cursor = document.querySelector(".cursor");
  let mx = 0, my = 0, px = 0, py = 0;
  addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; cursor.classList.add("on"); });
  (function follow() {
    px += (mx - px) * 0.2; py += (my - py) * 0.2;
    cursor.style.transform = `translate(${px}px, ${py}px)`;
    requestAnimationFrame(follow);
  })();
  document.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("mouseenter", () => cursor.classList.add("big"));
    el.addEventListener("mouseleave", () => cursor.classList.remove("big"));
  });

  // Botones magnéticos
  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.25;
      const y = (e.clientY - r.top - r.height / 2) * 0.35;
      el.style.transform = `translate(${x}px, ${y}px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transition = "transform .5s cubic-bezier(.22,1,.36,1)";
      el.style.transform = "";
      setTimeout(() => (el.style.transition = ""), 500);
    });
  });

  // Tilt 3D en tarjetas y retrato
  document.querySelectorAll(".tilt").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transition = "transform .08s linear";
      el.style.transform = `perspective(900px) rotateY(${px * 12}deg) rotateX(${-py * 12}deg) translateZ(8px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transition = "transform .7s cubic-bezier(.22,1,.36,1)";
      el.style.transform = "";
    });
  });
})();
