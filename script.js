
(() => {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cl = (v, a, b) => Math.min(b, Math.max(a, v));
  let mx = innerWidth / 2, my = innerHeight / 2, cx2 = mx, cy2 = my, vw, vh;

  // Hero name: split into letters so each can react to the cursor
  $$("#name .ln").forEach((ln, li) => {
    const t = ln.textContent; ln.textContent = "";
    [...t].forEach((c, i) => {
      const s = document.createElement("span");
      s.className = "ch"; s.textContent = c; s.style.setProperty("--i", i + li * 5);
      ln.appendChild(s);
    });
  });
  const chs = $$(".ch");

  // Story: words light up as you scroll
  const wEl = $("#words");
  wEl.innerHTML = wEl.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" ");
  const ws = $$(".w");

  // Interactive dot field
  const cv = $("#field"), ctx = cv.getContext("2d"), G = innerWidth < 720 ? 44 : 36;
  let dots = [];
  const rips = [];
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    vw = innerWidth; vh = innerHeight;
    cv.width = vw * dpr; cv.height = vh * dpr;
    cv.style.width = vw + "px"; cv.style.height = vh + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = [];
    for (let y = G / 2; y < vh + G; y += G) for (let x = G / 2; x < vw + G; x += G) dots.push([x, y]);
  }

  const cur = $("#cur");
  function frame(t) {
    ctx.clearRect(0, 0, vw, vh);
    while (rips.length && t - rips[0].t > 1800) rips.shift();
    const sy = scrollY;
    for (const [px, py] of dots) {
      let x = px + (rm ? 0 : Math.sin((py + sy * 0.6) * 0.012 + t * 0.0008) * 3), y = py;
      const dx = x - mx, dy = y - my, d = Math.hypot(dx, dy) || 1, R = 150;
      let k = 0;
      if (d < R) { k = 1 - d / R; x += (dx / d) * k * k * 28; y += (dy / d) * k * k * 28; }
      for (const rp of rips) {
        const rx = px - rp.x, ry = py - rp.y, rd = Math.hypot(rx, ry) || 1, dl = Math.abs(rd - (t - rp.t) * 0.7);
        if (dl < 70) { const q = 1 - dl / 70; k = Math.max(k, q); x += (rx / rd) * q * 16; y += (ry / rd) * q * 16; }
      }
      ctx.fillStyle = k > 0 ? `rgba(31,111,197,${0.25 + k * 0.75})` : "rgba(0,0,0,.14)";
      ctx.beginPath(); ctx.arc(x, y, 1.3 + k * 2.2, 0, 6.283); ctx.fill();
    }
    if (sy < vh) chs.forEach((c) => {
      const r = c.getBoundingClientRect();
      const d = Math.hypot(r.left + r.width / 2 - mx, r.top + r.height / 2 - my);
      c.style.setProperty("--w", Math.round(400 + 400 * cl(1 - d / 380, 0, 1)));
    });
    cx2 += (mx - cx2) * 0.2; cy2 += (my - cy2) * 0.2;
    cur.style.transform = `translate(${cx2}px,${cy2}px)`;
    requestAnimationFrame(frame);
  }

  addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; });
  document.addEventListener("pointerover", (e) => cur.classList.toggle("big", !!e.target.closest("a,.card,.tag,.chip")));

  // Pinned horizontal project track
  const wk = $("#work"), pItems = $$(".pi"), pPanels = $$(".pp");
  let pa = -1;
  function setProject(i) {
    if (i === pa) return;
    const first = pa < 0; pa = i;
    pItems.forEach((el, k) => el.classList.toggle("on", k === i));
    pPanels.forEach((el, k) => el.classList.toggle("on", k === i));
    const ul = pItems[i].closest("ul");
    if (ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: pItems[i].parentElement.offsetLeft - 16, behavior: "smooth" });
    if (!first) { const r = pPanels[i].getBoundingClientRect(); rips.push({ x: r.left + r.width / 2, y: r.top + r.height / 2, t: performance.now() }); }
  }
  pItems.forEach((el, k) => el.addEventListener("click", () => {
    scrollTo({ top: wk.getBoundingClientRect().top + scrollY + ((k + 0.5) / pItems.length) * (wk.offsetHeight - vh) });
  }));

  const bar = $("#bar"), scene = $("#scene"), secs = $$("main > section"), tls = $$(".tl li"), story = $("#story");
  function update() {
    bar.style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - vh)})`;
    nums.forEach((el) => {
      const li = el.parentElement, t = rm ? 1 : cl((vh * 0.92 - li.getBoundingClientRect().top) / (vh * 0.5), 0, 1), e = 1 - Math.pow(1 - t, 3);
      li.style.setProperty("--t", e.toFixed(3));
      el.textContent = fmt(Math.round(+el.dataset.to * e)) + (t === 1 ? el.dataset.s || "" : "");
    });
    rib.style.transform = `translate3d(${rbox.getBoundingClientRect().top * 0.6 - vh * 0.6}px,0,0)`;
    const sp = cl(-story.getBoundingClientRect().top / (story.offsetHeight - vh), 0, 1);
    const n = Math.round(cl(sp * 1.25, 0, 1) * ws.length);
    ws.forEach((w, i) => w.classList.toggle("on", i < n));
    const p = cl(-wk.getBoundingClientRect().top / (wk.offsetHeight - vh), 0, 0.999);
    setProject(Math.floor(p * pItems.length));
    tls.forEach((li) => {
      const r = li.getBoundingClientRect();
      li.style.setProperty("--o", cl(1.2 - Math.abs(r.top + r.height / 2 - vh / 2) / (vh / 2), 0.18, 1).toFixed(2));
    });
    const cur = secs.find((s) => { const r = s.getBoundingClientRect(); return r.top <= vh / 2 && r.bottom > vh / 2; });
    if (cur) scene.textContent = cur.dataset.name;
  }
  const rib = $("#ribbon"), rbox = rib.parentElement;
  let tick = false;
  const onScroll = () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; update(); }); } };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { size(); update(); });

  const fmt = (n) => n.toLocaleString("en-US");
  const nums = $$(".n");


  // Magnetic email link
  const mail = $("#mail");
  addEventListener("pointermove", () => {
    const r = mail.getBoundingClientRect(), dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2);
    const near = Math.hypot(dx, dy) < r.width * 0.6 && r.top < vh && r.bottom > 0;
    mail.style.transform = near ? `translate(${dx * 0.06}px,${dy * 0.15}px)` : "";
  });

  // Touch devices: no hover, so reset the field when a finger lifts
  const touch = matchMedia("(hover: none)").matches;
  if (touch) { mx = my = -999; $(".hint").textContent = "Touch the screen. Then scroll."; }
  const lift = (e) => { if (e.pointerType === "touch") { mx = my = -999; } };
  addEventListener("pointerup", lift); addEventListener("pointercancel", lift);

  // Mobile menu
  const mb = $("#mb");
  mb.addEventListener("click", () => mb.setAttribute("aria-expanded", document.body.classList.toggle("menu")));
  $$("header nav a").forEach((a) => a.addEventListener("click", () => { document.body.classList.remove("menu"); mb.setAttribute("aria-expanded", "false"); }));

  // Click ripple through the dot field
  addEventListener("pointerdown", (e) => rips.push({ x: e.clientX, y: e.clientY, t: performance.now() }));

  // Rotating roles from the LinkedIn headline
  const roles = ["Strategy & Sustainability Consultant", "Founder, International Matrix Foundation", "Harvard Youth Leadership Summit Delegate", "UN Millennium Fellow '26", "Cyber Ambassador, ISEA MeitY", "Responsible AI & ESG"];
  const roleEl = $("#role"); let ri = 0, rt;
  const nextRole = () => {
    ri = (ri + 1) % roles.length; roleEl.textContent = roles[ri];
    roleEl.classList.remove("rs"); void roleEl.offsetWidth; roleEl.classList.add("rs");
    clearTimeout(rt); rt = setTimeout(nextRole, 2800);
  };
  rt = setTimeout(nextRole, 3600);
  $(".tag").addEventListener("click", nextRole);

  // Staggered reveals
  const vo = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("on"); vo.unobserve(e.target); } }), { threshold: 0.12 });
  $$(".rv").forEach((el) => vo.observe(el));
  $$(".chip").forEach((c, i) => { c.style.transitionDelay = "0s"; });

  size(); update();
  addEventListener("load", () => { update(); });
  requestAnimationFrame(frame);
})();
