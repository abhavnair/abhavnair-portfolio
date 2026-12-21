(() => {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cl = (v, a, b) => Math.min(b, Math.max(a, v));
  let dark = document.documentElement.dataset.th === "dark";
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
  ws.forEach((w, i) => { w.style.transitionDelay = Math.min(i * 28, 1800) + "ms"; });
  // About: no scroll scrubbing, it plays once, smoothly, when the section comes into view
  new IntersectionObserver((es, io) => es.forEach((e) => { if (e.isIntersecting) { $("#story").classList.add("lit"); io.disconnect(); } }), { threshold: 0.35 }).observe($("#story"));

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
  const pic = $(".pic"), hero = $("#hero"), mq = $("#mq"), mqBox = $("#mqbox");
  let lastT = 0, lastY = scrollY, sv = 0, lastSk = "", mqx = 0, mqW = 0, mqPause = false;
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
      ctx.fillStyle = k > 0 ? `rgba(31,111,197,${0.25 + k * 0.75})` : dark ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.14)";
      ctx.beginPath(); ctx.arc(x, y, 1.3 + k * 2.2, 0, 6.283); ctx.fill();
    }
    if (sy < vh) chs.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const d = Math.hypot(r.left + r.width / 2 - mx, r.top + r.height / 2 - my);
      c.style.setProperty("--w", Math.round(400 + 400 * cl(1 - d / 380, 0, 1) + (rm ? 0 : 45 * (0.5 + 0.5 * Math.sin(t * 0.002 + i * 0.7)))));
    });
    const dt = Math.min(t - (lastT || t), 50); lastT = t;
    sv += (scrollY - lastY - sv) * 0.15; lastY = scrollY;
    if (!rm) {
      const sk = cl(sv * 0.1, -3, 3).toFixed(2) + "deg";
      if (sk !== lastSk) { lastSk = sk; document.documentElement.style.setProperty("--sk", sk); }
      if (mqW && !mqPause) {
        mqx -= (70 + Math.min(Math.abs(sv), 40) * 8) * dt / 1000;
        if (mqx <= -mqW) mqx += mqW;
        mq.style.transform = `translate3d(${mqx.toFixed(1)}px,0,0)`;
      }
    }
    if (pic && mx >= 0) {
      pic.style.setProperty("--px", ((mx / vw - 0.5) * -16).toFixed(1) + "px");
      pic.style.setProperty("--py", ((my / vh - 0.5) * -16).toFixed(1) + "px");
    }
    if (mx >= 0 && sy < vh) {
      hero.style.setProperty("--fx", ((mx / vw - 0.5) * -70).toFixed(1) + "px");
      hero.style.setProperty("--fy", ((my / vh - 0.5) * -70).toFixed(1) + "px");
    }
    cx2 += (mx - cx2) * 0.2; cy2 += (my - cy2) * 0.2;
    cur.style.transform = `translate(${cx2}px,${cy2}px)`;
    requestAnimationFrame(frame);
  }

  addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; });
  document.addEventListener("pointerover", (e) => cur.classList.toggle("big", !!e.target.closest("a,.pc,.tag,.chip,.idc")));

  // Pinned horizontal project track

  const tlEl = $(".tl");
  const bar = $("#bar"), scene = $("#scene"), secs = $$("main > section"), tls = $$(".tl li"), story = $("#story");
  function update() {
    bar.style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - vh)})`;
    rib.style.transform = `translate3d(${rbox.getBoundingClientRect().top * 0.6 - vh * 0.6}px,0,0)`;
    hero.style.setProperty("--hp", cl(scrollY / vh, 0, 1).toFixed(3));
    if (ft) { const fr = ft.getBoundingClientRect(); ft.style.setProperty("--fp", cl((vh - fr.top) / (fr.height * 0.9), 0, 1).toFixed(3)); }
        tls.forEach((li) => {
      const r = li.getBoundingClientRect();
      li.style.setProperty("--o", cl(1.2 - Math.abs(r.top + r.height / 2 - vh / 2) / (vh / 2), 0.18, 1).toFixed(2));
      li.classList.toggle("seen", r.top < vh * 0.62);
    });
    if (tlEl) { const tr = tlEl.getBoundingClientRect(); tlEl.style.setProperty("--tp", cl((vh * 0.6 - tr.top) / tr.height, 0, 1).toFixed(3)); }
    const cur = secs.find((s) => { const r = s.getBoundingClientRect(); return r.top <= vh / 2 && r.bottom > vh / 2; });
    if (cur && scene.textContent !== cur.dataset.name) {
      scene.textContent = cur.dataset.name;
      scene.classList.remove("sw"); void scene.offsetWidth; scene.classList.add("sw");
    }
  }
  const rib = $("#ribbon"), rbox = rib.parentElement, ft = $("#ft");
  let tick = false;
  const onScroll = () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; update(); }); } };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { size(); update(); });

  const fmt = (n) => n.toLocaleString("en-US");
  const nums = $$(".n");
  // Stats: staggered fade-in and a single count-up when the row comes into view
  const statsEl = $(".stats");
  const countUp = (el, delay) => {
    const to = +el.dataset.to, s = el.dataset.s || "", li = el.parentElement;
    setTimeout(() => {
      li.classList.add("in");
      if (rm) { el.textContent = fmt(to) + s; return; }
      const t0 = performance.now(), dur = 1800;
      const run = (now) => {
        const p = cl((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 4);
        el.textContent = fmt(Math.round(to * e)) + (p === 1 ? s : "");
        if (p < 1) requestAnimationFrame(run);
      };
      requestAnimationFrame(run);
    }, delay);
  };
  new IntersectionObserver((es, io) => es.forEach((e) => {
    if (e.isIntersecting) { nums.forEach((el, i) => countUp(el, i * 160)); io.disconnect(); }
  }), { threshold: 0.3 }).observe(statsEl);


  // Magnetic email link
  const mail = $("#mail");
  addEventListener("pointermove", () => {
    const r = mail.getBoundingClientRect(), dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2);
    const near = Math.hypot(dx, dy) < r.width * 0.6 && r.top < vh && r.bottom > 0;
    mail.style.transform = near ? `translate(${dx * 0.06}px,${dy * 0.15}px)` : "";
  });

  // Touch devices: no hover, so reset the field when a finger lifts
  const touch = matchMedia("(hover: none)").matches;
  if (touch) { mx = my = -999; $(".hint").textContent = "Pull the card. Then scroll."; }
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

  // Lanyard: a stretchy verlet rope, a black ID card, a calm idle sway
  let lanOn = false, lanStart = 0;
  const lan = $("#lan"), idc = $("#idc");
  if (lan && idc) {
    const N = 12, pts = [], sb = $("#sb"), sh = $("#sh"), ss = $("#ss");
    let dragging = false, tx = 0, ty = 0, th = 0, av = 0, ax = 0, ay = -40, ropeLen = 200, seg = 0, lanT = 0, offX = 0, offY = 0, dx0 = 0, dy0 = 0;
    const setup = () => {
      const fs = parseFloat(getComputedStyle(idc).fontSize) || 16;
      ax = lan.clientWidth / 2; ropeLen = fs * 12; seg = ropeLen / (N - 1);
      if (!pts.length) {
        for (let i = 0; i < N; i++) { const x = ax + i * 7, y = ay + 4 + i * 2; pts.push({ x, y, px: x, py: y }); }
        pts[N - 1].px = pts[N - 1].x - 22; // strong sideways kick: the opening burst
      }
    };
    const step = (h, t) => {
      const g = 2400 * h * h, dmp = Math.pow(0.5, h), mv = 3200 * h;
      const drive = rm || !lanStart ? 0 : Math.sin(t * 0.0016) * 0.00035 * cl((t - lanStart - 6000) / 3000, 0, 1) * (dragging ? 0 : 1);
      pts[0].x = ax; pts[0].y = ay;
      for (let i = 1; i < N; i++) {
        const p = pts[i], vx = cl((p.x - p.px) * dmp, -mv, mv), vy = cl((p.y - p.py) * dmp, -mv, mv);
        p.px = p.x; p.py = p.y;
        p.x += vx + drive * (i / (N - 1)); p.y += vy + g;
      }
      for (let it = 0; it < 6; it++) for (let i = 1; i < N; i++) {
        const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
        if (d > seg) {
          const f = ((d - seg) / d) * 0.55, wa = i === 1 ? 0 : 1, wb = i === N - 1 ? 0.5 : 1, s2 = wa + wb;
          a.x += (dx * f * wa) / s2; a.y += (dy * f * wa) / s2; b.x -= (dx * f * wb) / s2; b.y -= (dy * f * wb) / s2;
        }
      }
      if (dragging) { const q = pts[N - 1]; q.x = tx; q.y = ty; }
    };
    const render = (dt) => {
      const q = pts[N - 1], a = pts[N - 2];
      av += ((-Math.atan2(q.x - a.x, q.y - a.y) - th) * 140 - av * 7) * dt;
      th = cl(th + av * dt, -1.4, 1.4);
      idc.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) rotate(${th.toFixed(3)}rad)`;
      idc.style.setProperty("--sh", (th * 57.3).toFixed(1));
      let len = 0;
      for (let i = 1; i < N; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      const w = cl(24 / Math.sqrt(Math.max(1, len / ropeLen)), 6, 24); // the strap thins as it stretches
      sb.style.strokeWidth = w.toFixed(1); sh.style.strokeWidth = Math.max(1.5, w * 0.17).toFixed(1); ss.style.strokeWidth = Math.max(1, w * 0.11).toFixed(1);
      let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < N - 1; i++) { const m = pts[i], n = pts[i + 1]; d += ` Q${m.x.toFixed(1)},${m.y.toFixed(1)} ${((m.x + n.x) / 2).toFixed(1)},${((m.y + n.y) / 2).toFixed(1)}`; }
      d += ` L${q.x.toFixed(1)},${q.y.toFixed(1)}`;
      sb.setAttribute("d", d); sh.setAttribute("d", d); ss.setAttribute("d", d);
    };
    const lp = (e) => { const r = lan.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r]; };
    idc.addEventListener("pointerdown", (e) => {
      const [x, y] = lp(e), q = pts[N - 1];
      offX = x - q.x; offY = y - q.y; dx0 = x; dy0 = y; tx = q.x; ty = q.y;
      dragging = true; idc.setPointerCapture(e.pointerId); idc.classList.add("grab");
    });
    idc.addEventListener("pointermove", (e) => {
      const cr = idc.getBoundingClientRect();
      idc.style.setProperty("--gx", (((e.clientX - cr.left) / cr.width) * 100).toFixed(0) + "%");
      idc.style.setProperty("--gy", (((e.clientY - cr.top) / cr.height) * 100).toFixed(0) + "%");
      if (!dragging) return;
      const [x, y, r] = lp(e);
      tx = cl(x - offX, 24 - r.left, innerWidth - 24 - r.left); // drag it anywhere on screen
      ty = cl(y - offY, ay + 30, innerHeight - 30 - r.top);
    });
    const release = (e) => {
      if (!dragging) return;
      dragging = false; idc.classList.remove("grab");
      const q = pts[N - 1], [x, y] = lp(e);
      q.px = q.x - cl(q.x - q.px, -30, 30); q.py = q.y - cl(q.y - q.py, -30, 30);
      if (Math.hypot(x - dx0, y - dy0) < 5) {
        q.px = q.x - (Math.random() < 0.5 ? -1 : 1) * 4;
        const r = idc.getBoundingClientRect(); rips.push({ x: r.left + r.width / 2, y: r.top + r.height / 2, t: performance.now() });
      }
    };
    idc.addEventListener("pointerup", release); idc.addEventListener("pointercancel", release);
    idc.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const q = pts[N - 1]; q.px = q.x + (e.key === "ArrowLeft" ? 1 : -1) * 4; e.preventDefault();
    });
    setup(); addEventListener("resize", setup);
    const lanFrame = (t) => {
      requestAnimationFrame(lanFrame);
      const dt = Math.min((t - (lanT || t)) / 1000, 1 / 30); lanT = t;
      const b = lan.getBoundingClientRect();
      if (b.bottom < -100 || b.top > innerHeight + 100) return;
      if (lanOn) for (let k = 0; k < 3; k++) step(dt / 3, t);
      render(dt);
    };
    requestAnimationFrame(lanFrame);
  }

  // Cinematic loading intro: grain, title words keyed to progress, then the screen splits open
  const ld = $("#ld"), ldn = $("#ldn"), ldbar = $("#ldbar"), ldw = $("#ldw");
  const ldWords = ["Strategy", "Sustainability", "Responsible", "AI", "Abhav R Nair"];
  if (ld) {
    let ready = false, p = 0, over = false, wi = -1;
    const t0 = performance.now(), minT = rm ? 400 : 4600;
    const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    Promise.all([document.fonts ? document.fonts.ready : 0, new Promise((res) => (document.readyState === "complete" ? res() : addEventListener("load", res)))]).then(() => { ready = true; });
    const finish = () => {
      if (over) return; over = true;
      ld.classList.add("go");
      setTimeout(() => document.body.classList.remove("loading"), 350);
      setTimeout(() => { lanOn = true; lanStart = performance.now(); if (lan) lan.classList.add("on"); }, 900);
      setTimeout(() => ld.remove(), 1700);
    };
    const tick = (now) => {
      if (over) return;
      const el = Math.min((now - t0) / minT, 1), goal = Math.min(ready ? 1 : 0.88, ease(el));
      p += (goal - p) * 0.2;
      ldn.textContent = String(Math.round(p * 100)).padStart(3, "0");
      ldbar.style.transform = `scaleX(${p.toFixed(3)})`;
      const k = Math.min(ldWords.length - 1, Math.floor(p * ldWords.length));
      if (k !== wi) { wi = k; ldw.textContent = ldWords[k]; ldw.classList.remove("in"); void ldw.offsetWidth; ldw.classList.add("in"); }
      if (ready && el >= 1 && p > 0.995) { ldn.textContent = "100"; ldbar.style.transform = "scaleX(1)"; setTimeout(finish, 450); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setTimeout(finish, 9000);
  } else { lanOn = true; lanStart = performance.now(); if (lan) lan.classList.add("on"); }

  // Live elements: clock, ambient ripples, "ongoing" dots, spotlight on boxes
  const clk = $("#clk");
  if (clk) {
    const tickClock = () => { clk.textContent = "Thiruvananthapuram \u00b7 " + new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour12: false }) + " IST"; };
    tickClock(); setInterval(tickClock, 1000);
  }
  if (!rm) setInterval(() => { if (document.visibilityState === "visible" && !document.body.classList.contains("loading")) rips.push({ x: Math.random() * vw, y: Math.random() * vh, t: performance.now() }); }, 5500);
  $$(".yr").forEach((y) => { if (/now|present/i.test(y.textContent)) y.classList.add("live"); });
  $$(".pc,.tl li,.plain li,#skills .stack>div").forEach((el) => el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", e.clientX - r.left + "px"); el.style.setProperty("--my", e.clientY - r.top + "px");
  }));

  // Photo carousels beside each section: slide on their own, pause on hover, swipe on touch
  $$(".car").forEach((car) => {
    const tr = car.querySelector(".car-tr"), dotsEl = car.querySelector(".dots");
    const side = car.closest(".side"), split = car.closest(".split"), arrows = side.querySelector(".arr");
    let i = 0, timer, hover = false, sx = null;
    const slides = () => [...tr.children];
    const draw = () => {
      const n = slides().length;
      if (!n) { side.hidden = true; split.classList.add("solo"); return; }
      i = (i + n) % n;
      tr.style.transform = `translate3d(${-i * 100}%,0,0)`;
      dotsEl.innerHTML = "<i></i>".repeat(n);
      [...dotsEl.children].forEach((d, k) => d.classList.toggle("on", k === i));
      dotsEl.hidden = arrows.hidden = n < 2;
    };
    const go = (k) => { i = k; draw(); };
    const restart = () => { clearInterval(timer); if (!rm) timer = setInterval(() => { if (!hover) go(i + 1); }, 4200); };
    const drop = (s) => { s.remove(); draw(); };
    slides().forEach((s) => {
      const im = s.querySelector("img");
      if (im.complete && !im.naturalWidth) drop(s); else im.addEventListener("error", () => drop(s));
    });
    side.querySelector(".pv").addEventListener("click", () => { go(i - 1); restart(); });
    side.querySelector(".nx").addEventListener("click", () => { go(i + 1); restart(); });
    side.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hover = true; });
    side.addEventListener("pointerleave", () => { hover = false; });
    car.addEventListener("pointerdown", (e) => { sx = e.clientX; });
    car.addEventListener("pointerup", (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 40) { go(i + (e.clientX < sx ? 1 : -1)); restart(); } sx = null; });
    draw(); restart();
  });

  // Logo marquee: duplicate the set so the loop is seamless
  if (mq) {
    [...mq.children].forEach((c) => { const k = c.cloneNode(true); k.setAttribute("aria-hidden", "true"); mq.appendChild(k); });
    const meas = () => { mqW = mq.scrollWidth / 2; };
    meas(); addEventListener("resize", meas); addEventListener("load", meas);
    mqBox.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") mqPause = true; });
    mqBox.addEventListener("pointerleave", () => { mqPause = false; });
  }

  // More reveals: headings, list items, skill chips pop in one by one
  $$("h2").forEach((h) => h.classList.add("rv"));
  $$(".plain li").forEach((el, i) => { el.classList.add("rv"); el.style.transitionDelay = (i % 6) * 70 + "ms"; });
  const chipIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    [...e.target.children].forEach((c, i) => { c.style.animationDelay = i * 45 + "ms"; c.classList.replace("pre", "pop"); });
    chipIO.unobserve(e.target);
  }), { threshold: 0.15 });
  $$(".chips").forEach((el) => { [...el.children].forEach((c) => c.classList.add("pre")); chipIO.observe(el); });

  // Staggered reveals
  const vo = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("on"); vo.unobserve(e.target); } }), { threshold: 0.12 });
  $$(".rv").forEach((el) => vo.observe(el));
  $$(".chip").forEach((c, i) => { c.style.transitionDelay = "0s"; });

  // Hero background video: plays only while the hero is on screen
  const hv = $("#hv");
  if (hv && !rm) {
    hv.muted = true;
    let heroVis = false, mobileFailed = false;
    const portrait = matchMedia("(max-width: 720px) and (orientation: portrait)");
    const playIf = () => { if (heroVis) { const p = hv.play(); if (p) p.catch(() => {}); } else hv.pause(); };
    const pick = () => {
      const s = portrait.matches && !mobileFailed ? "video/hero-mobile.mp4" : "video/hero.mp4";
      if (hv.getAttribute("src") === s) return;
      hv.classList.remove("on"); hv.setAttribute("src", s); hv.load(); playIf();
    };
    let retried = false;
    hv.addEventListener("error", () => {
      if (!mobileFailed && (hv.getAttribute("src") || "").includes("mobile")) { mobileFailed = true; pick(); }
      else if (!retried) { retried = true; setTimeout(() => { hv.load(); playIf(); }, 800); }
      else hv.closest(".hv").classList.add("off");
    });
    if (portrait.addEventListener) portrait.addEventListener("change", pick); else if (portrait.addListener) portrait.addListener(pick);
    // Some browsers (Safari, data saver) block autoplay: start on the first touch, click or scroll
    const kick = () => { if (heroVis && hv.paused) playIf(); };
    ["pointerdown", "touchstart", "keydown", "scroll"].forEach((ev) => addEventListener(ev, kick, { passive: true }));
    hv.addEventListener("canplay", playIf);
    new IntersectionObserver((es) => es.forEach((e) => { heroVis = e.isIntersecting; playIf(); }), { threshold: 0.05 }).observe(hero);
    hv.addEventListener("playing", () => hv.classList.add("on"));
    pick();
  } else if (hv) hv.closest(".hv").remove();


  // ===== v19: immersive layer =====
  const isTouch = matchMedia("(hover: none)").matches;

  // Smooth inertial scrolling (desktop wheel only; touch stays native)
  let lenis = null;
  if (typeof Lenis !== "undefined" && !rm) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    const lr = (t) => { lenis.raf(t); requestAnimationFrame(lr); };
    requestAnimationFrame(lr);
    const sync = () => { const b = document.body.classList; if (b.contains("loading") || b.contains("menu")) lenis.stop(); else lenis.start(); };
    new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    sync();
  }

  // Section jumps with a colour wipe (also used by the map)
  const wipe = $("#wipe");
  const jump = (top) => { if (lenis) lenis.scrollTo(top, { immediate: true, force: true }); else scrollTo({ top, behavior: "instant" }); };
  const goHash = (id) => {
    const tgt = id && id.length > 1 ? $(id) : null;
    if (!tgt) return false;
    const top = Math.max(0, tgt.getBoundingClientRect().top + scrollY - (tgt.matches("li") ? vh * 0.3 : 0));
    const flash = () => { if (tgt.matches("li")) { tgt.classList.remove("flash"); void tgt.offsetWidth; tgt.classList.add("flash"); } };
    if (rm || !wipe) { jump(top); flash(); return true; }
    wipe.style.transition = "transform .5s cubic-bezier(.7,0,.2,1)"; wipe.style.transform = "translateY(0)";
    setTimeout(() => {
      jump(top); update(); flash();
      wipe.style.transition = "transform .6s cubic-bezier(.7,0,.2,1)"; wipe.style.transform = "translateY(-100%)";
      setTimeout(() => { wipe.style.transition = "none"; wipe.style.transform = ""; }, 650);
    }, 520);
    return true;
  };
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => { if (goHash(a.getAttribute("href"))) e.preventDefault(); }));

  // Magnetic links
  const mags = $$("header nav a,.links a,.ft-cta,.brand");
  if (!isTouch) addEventListener("pointermove", () => mags.forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    const dx = mx - (r.left + r.width / 2), dy = my - (r.top + r.height / 2);
    el.style.translate = Math.hypot(dx, dy) < Math.max(r.width, r.height) * 0.9 ? `${(dx * 0.25).toFixed(1)}px ${(dy * 0.35).toFixed(1)}px` : "";
  }));

  // 3D tilt on project cards
  if (!isTouch) $$(".pc").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--ry", (x * 10).toFixed(2) + "deg"); el.style.setProperty("--rx", (-y * 8).toFixed(2) + "deg");
    });
    el.addEventListener("pointerleave", () => { el.style.removeProperty("--rx"); el.style.removeProperty("--ry"); });
  });

  // Context-aware cursor label
  document.addEventListener("pointerover", (e) => {
    const t = e.target, L = t.closest(".fri-btn") ? "Ask" : t.closest(".idc,.car") ? "Drag" : t.closest(".pc") ? "Read" : t.closest('a[href^="mailto"],.ft-cta') ? "Email" : "";
    if (L) cur.dataset.l = L; else delete cur.dataset.l;
  });

  // Footer logo reacts to the cursor
  const ftPanel = $(".ft-panel"), ftBig = $(".ft-big");
  if (ftBig) new IntersectionObserver((es, io) => es.forEach((e) => { if (e.isIntersecting) { ftBig.classList.add("in"); io.disconnect(); } }), { threshold: 0.4 }).observe(ftBig);
  if (ftPanel && ftBig && !isTouch) {
    ftPanel.addEventListener("pointermove", (e) => {
      const r = ftBig.getBoundingClientRect();
      ftBig.style.setProperty("--lx", (((e.clientX - (r.left + r.width / 2)) / r.width) * 40).toFixed(1) + "px");
      ftBig.style.setProperty("--lg", "1");
    });
    ftPanel.addEventListener("pointerleave", () => { ftBig.style.setProperty("--lx", "0px"); ftBig.style.setProperty("--lg", "0"); });
  }

  // Theme toggle
  const thm = $("#thm");
  const paintTheme = () => { thm.textContent = dark ? "☀" : "☾"; };
  paintTheme();
  thm.addEventListener("click", () => {
    dark = !dark;
    if (dark) document.documentElement.dataset.th = "dark"; else delete document.documentElement.dataset.th;
    try { localStorage.setItem("th", dark ? "dark" : "light"); } catch (e) {}
    paintTheme();
  });

  // Sound toggle: off by default. Higher, louder pad (phone speakers cannot play deep bass), soft bells, tap ticks on touch
  const snd = $("#snd");
  let ac = null, master = null, comp = null, soundOn = false, lastBlip = 0, bellTimer = 0, keep = null;
  const silentWav = () => {
    const n = 4000, b = new Uint8Array(44 + n), dv = new DataView(b.buffer), w = (o, t) => [...t].forEach((c, i) => { b[o + i] = c.charCodeAt(0); });
    w(0, "RIFF"); dv.setUint32(4, 36 + n, true); w(8, "WAVEfmt "); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, 8000, true); dv.setUint32(28, 8000, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true); w(36, "data"); dv.setUint32(40, n, true); b.fill(128, 44);
    return URL.createObjectURL(new Blob([b], { type: "audio/wav" }));
  };
  const buildAudio = () => {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
    master = ac.createGain(); master.gain.value = 0; master.connect(comp);
    const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1800; lp.connect(master);
    [[110, 0.5], [220, 0.6], [261.63, 0.45], [329.63, 0.45], [440, 0.32], [659.25, 0.2]].forEach(([f, a], i) => {
      const o = ac.createOscillator(); o.type = i < 2 ? "sine" : "triangle"; o.frequency.value = f; o.detune.value = (i - 2.5) * 5;
      const g = ac.createGain(); g.gain.value = a * 0.5; o.connect(g); g.connect(lp); o.start();
    });
    const lfo = ac.createOscillator(); lfo.frequency.value = 0.08; const lg = ac.createGain(); lg.gain.value = 500; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
  };
  const bell = () => {
    if (!soundOn || !ac) return;
    const t = ac.currentTime, f = [523.25, 587.33, 659.25, 783.99, 880][Math.floor(Math.random() * 5)], o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 2.3);
  };
  snd.addEventListener("click", () => {
    try {
      if (!ac) buildAudio();
      soundOn = !soundOn;
      if (navigator.audioSession) navigator.audioSession.type = "playback"; // iPhone: play even with the silent switch on
      if (!keep) { keep = new Audio(silentWav()); keep.loop = true; keep.setAttribute("playsinline", ""); }
      if (soundOn) { const p = keep.play(); if (p) p.catch(() => {}); } else keep.pause();
      ac.resume();
      master.gain.setTargetAtTime(soundOn ? 0.5 : 0, ac.currentTime, 0.5);
      clearInterval(bellTimer); if (soundOn) { bell(); bellTimer = setInterval(bell, 2600); }
      snd.setAttribute("aria-pressed", soundOn); snd.title = "Sound (" + (soundOn ? "on" : "off") + ")";
    } catch (err) { console.warn("Sound unavailable", err); }
  });
  const sndTick = (e) => {
    if (!soundOn || !ac || !e.target.closest("a,.pc,.chip,button,.idc")) return;
    const n = performance.now(); if (n - lastBlip < 90) return; lastBlip = n;
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine"; o.frequency.value = 880 + Math.random() * 300;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    o.connect(g); g.connect(comp); o.start(t); o.stop(t + 0.18);
  };
  document.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") sndTick(e); });
  document.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") sndTick(e); });

  // World map: dotted land, World/India views, clickable places that jump to the matching part of the page
  const gm = $("#gm");
  if (gm) {
    const g = gm.getContext("2d"), box = gm.parentElement, tip = $("#gmtip"), linksEl = $("#gmlinks"), tabs = $$(".gm-tabs button");
    const polys = [
      [[-168,66],[-162,70],[-141,70],[-125,72],[-95,73],[-82,69],[-82,63],[-94,59],[-90,56],[-80,52],[-79,58],[-77,62],[-70,60],[-64,60],[-56,52],[-60,47],[-66,45],[-70,42],[-74,40],[-76,35],[-81,31],[-80,26],[-82,28],[-84,30],[-90,29],[-94,29],[-97,26],[-97,22],[-95,19],[-91,19],[-90,21],[-87,21],[-88,16],[-84,15],[-83,10],[-80,8],[-78,8],[-80,7],[-86,12],[-92,14],[-96,16],[-105,20],[-109,25],[-115,30],[-118,32],[-121,35],[-124,40],[-124,48],[-128,51],[-133,57],[-140,60],[-148,61],[-153,58],[-160,56],[-165,60]],
      [[-78,8],[-72,12],[-62,10],[-52,5],[-50,0],[-44,-2],[-35,-6],[-39,-14],[-41,-22],[-48,-26],[-54,-34],[-58,-38],[-65,-41],[-66,-47],[-69,-52],[-72,-54],[-74,-48],[-73,-40],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-80,0],[-77,4]],
      [[-10,36],[-9,43],[-2,44],[-4,48],[2,51],[8,54],[9,57],[11,58],[18,60],[22,65],[26,70],[30,70],[40,67],[40,60],[40,50],[30,46],[28,41],[24,38],[20,40],[16,38],[12,44],[8,44],[3,43],[-2,37]],
      [[-17,21],[-10,30],[-6,36],[10,37],[20,33],[32,31],[35,28],[43,12],[51,12],[45,2],[40,-4],[40,-15],[35,-24],[32,-29],[25,-34],[18,-34],[14,-22],[12,-6],[9,4],[-8,4],[-16,12]],
      [[26,70],[60,70],[80,73],[110,77],[140,72],[170,70],[180,66],[160,60],[155,52],[142,46],[135,43],[127,38],[122,40],[122,30],[110,20],[108,12],[104,9],[100,13],[98,8],[103,1],[98,16],[92,22],[88,22],[80,15],[77,8],[73,17],[68,24],[58,25],[56,26],[50,30],[48,28],[56,19],[44,12],[35,28],[36,36],[28,41],[40,50],[40,60],[40,67]],
      [[114,-22],[122,-18],[130,-12],[137,-12],[142,-11],[146,-19],[153,-26],[150,-37],[141,-38],[135,-35],[128,-32],[115,-34]],
      [[-55,60],[-45,60],[-20,70],[-20,82],[-55,82],[-70,76]],
      [[-5,50],[1,51],[-2,56],[-5,58],[-6,54]],
      [[130,31],[135,35],[140,40],[142,45],[145,43],[141,36],[136,33]],
      [[95,5],[104,-4],[106,-6],[98,0]],
      [[109,2],[117,7],[119,1],[116,-4],[110,-3]],
      [[44,-25],[50,-15],[47,-13],[44,-17]]
    ];
    const india = [[74.5,37],[77.8,35.5],[79.2,32.8],[78.7,31],[80.2,30.2],[81.1,30.1],[84,27.9],[88,27.3],[88.8,28],[92,27.9],[96,29.2],[97.3,28],[95.6,26.2],[94.6,24.4],[93.4,22.9],[92.4,21.6],[91.5,22.8],[90,22.2],[88.6,21.7],[87,20.8],[86.4,19.9],[85,19.3],[83.3,17.8],[82,16.5],[80.5,15.7],[80.3,13.4],[79.9,11.6],[79.3,10.3],[78.2,8.9],[77.5,8.1],[76.6,9],[75.4,11.8],[74.6,14.4],[73.4,16.8],[72.8,19.2],[72.7,21.1],[72.2,21.9],[70.4,20.9],[69,22.2],[68.4,23.5],[70,24.3],[71.3,24.5],[70.6,27.5],[72,30],[74,31.5],[74.8,32.8],[74.4,35]];
    const lanka = [[79.8,9.6],[81.8,7.6],[81.3,6],[80,6],[79.8,7.8]];
    const inside = (x, y, p) => { let c = false; for (let i = 0, k = p.length - 1; i < p.length; k = i++) { const xi = p[i][0], yi = p[i][1], xj = p[k][0], yj = p[k][1]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
    const inIndia = (x, y) => inside(x, y, india) || inside(x, y, lanka);
    const wland = [], fine = [];
    for (let la = 78; la > -56; la -= 2.6) for (let lo = -168; lo < 190; lo += 2.6) if (polys.some((p) => inside(lo, la, p))) wland.push([lo, la, inIndia(lo, la)]);
    for (let la = 37; la > 5.5; la -= 0.45) for (let lo = 67; lo < 98.5; lo += 0.45) if (inIndia(lo, la)) fine.push([lo, la]);

    const WORLD = [
      { n: "Thiruvananthapuram", lo: 76.9, la: 8.5, side: -1, dy: 14, zoom: true, s: "Home base. Zoom in to see where I have chaired and worked across India." },
      { n: "UAE", lo: 55.3, la: 25.2, side: -1, dy: 0, href: "#g-uae", s: "Ambassador for India, International Diplomats (UAE)." },
      { n: "New York", lo: -74, la: 40.7, side: -1, dy: 10, href: "#g-ioy", s: "Ambassador for India, International Organization of Youth (IOY)." },
      { n: "Harvard", lo: -71.1, la: 42.4, side: 1, dy: -10, href: "#g-harvard", s: "Delegate, Harvard Youth Leadership Summit (HPAIR, Harvard College)." },
      { n: "Europe", lo: 10, la: 50, side: 1, dy: 0, href: "#g-imf", s: "International Matrix Foundation collaborations with European universities." },
      { n: "Southeast Asia", lo: 102, la: 10, side: 1, dy: 0, href: "#g-imf", s: "International Matrix Foundation collaborations with Southeast Asian universities." }
    ];
    const IND = [
      { n: "Thiruvananthapuram", lo: 76.94, la: 8.52, side: -1, dy: 4, href: "#g-sg", s: "Home base. Secretary-General, Rajadhani MUN 2025, Kerala's first international MUN." },
      { n: "IIT Bombay", lo: 72.91, la: 19.13, side: -1, dy: 0, href: "#g-chair", s: "Chaired committees at IIT Bombay." },
      { n: "IIT Madras", lo: 80.23, la: 12.99, side: 1, dy: 0, href: "#g-chair", s: "Chaired committees at IIT Madras." },
      { n: "IIT Roorkee", lo: 77.89, la: 29.86, side: 1, dy: 0, href: "#g-chair", s: "Chaired committees at IIT Roorkee." },
      { n: "IIT Kharagpur", lo: 87.31, la: 22.32, side: 1, dy: 0, href: "#g-chair", s: "Chaired committees at IIT Kharagpur." },
      { n: "NIT Rourkela", lo: 84.85, la: 22.26, side: -1, dy: -9, href: "#g-chair", s: "Chaired committees at NIT Rourkela." },
      { n: "KIIT, Bhubaneswar", lo: 85.82, la: 20.35, side: 1, dy: 8, href: "#g-chair", s: "Chaired committees at KIIT, including KIIT IS MUN 2026." },
      { n: "NIT Agartala", lo: 91.28, la: 23.83, side: 1, dy: 4, href: "#g-chair", s: "Chaired committees at NIT Agartala." },
      { n: "IIIT Guwahati", lo: 91.7, la: 26.19, side: 1, dy: -2, href: "#g-chair", s: "Chaired committees at IIIT Guwahati." }
    ];
    const GROUPS = { world: WORLD, india: IND };
    let view = "world", vt = 0, W = 0, curH = 0, dpr = 1, vis = false, lastN = 0, hov = null, sel = null, lastType = "mouse";
    const arcStart = { world: null, india: null }, hit = [];
    const lerp = (a, b, t) => a + (b - a) * t;
    const bez = (a, b, t) => { const cx = (a[0] + b[0]) / 2, cy = Math.min(a[1], b[1]) - Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.3; const u = 1 - t; return [u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1]]; };

    function draw(now) {
      const dt = Math.min(now - (lastN || now), 60); lastN = now;
      const tgt = view === "india" ? 1 : 0;
      vt = rm ? tgt : vt + Math.max(-dt / 950, Math.min(dt / 950, tgt - vt));
      const e = vt * vt * (3 - 2 * vt);
      const H = Math.round(lerp(W * 0.42, Math.min(W * 0.95, 640), e));
      if (H !== curH) { curH = H; gm.width = Math.round(W * dpr); gm.height = Math.round(H * dpr); gm.style.height = H + "px"; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const lon0 = lerp(-170, 66, e), lon1 = lerp(190, 99, e), lat0 = lerp(80, 38, e), lat1 = lerp(-58, 5, e);
      const s = Math.min(W / (lon1 - lon0), H / (lat0 - lat1)), cx = (lon0 + lon1) / 2, cy = (lat0 + lat1) / 2;
      const X = (lo) => W / 2 + (lo - cx) * s, Y = (la) => H / 2 - (la - cy) * s;
      const base = dark ? "255,255,255" : "0,0,0", a0 = dark ? 0.2 : 0.17, r0 = Math.max(0.9, (W / 360) * 0.95);
      const stA = `rgba(${base},${a0})`, stB = `rgba(${base},${(a0 * (1 - 0.8 * e)).toFixed(3)})`, stC = `rgba(${base},${(a0 * (1 - e)).toFixed(3)})`;
      wland.forEach(([lo, la, ind]) => {
        const x = X(lo), y = Y(la); if (x < -4 || x > W + 4 || y < -4 || y > H + 4) return;
        if (ind && e > 0.98) return;
        g.fillStyle = ind ? stC : e > 0 ? stB : stA; g.beginPath(); g.arc(x, y, r0, 0, 6.283); g.fill();
      });
      if (e > 0.01) {
        g.fillStyle = `rgba(${base},${(a0 * 1.2 * e).toFixed(3)})`;
        const rf = Math.max(1.3, Math.min(3.4, s * 0.13));
        fine.forEach(([lo, la]) => { const x = X(lo), y = Y(la); if (x < -4 || x > W + 4 || y < -4 || y > H + 4) return; g.beginPath(); g.arc(x, y, rf, 0, 6.283); g.fill(); });
      }
      hit.length = 0;
      const fs = Math.max(10, Math.min(13, W / 70));
      [["world", 1 - e], ["india", e]].forEach(([key, v]) => {
        if (v < 0.02) return;
        const list = GROUPS[key], pts = list.map((p) => [X(p.lo), Y(p.la)]);
        if (arcStart[key] === null) arcStart[key] = now;
        g.globalAlpha = v;
        for (let j = 1; j < list.length; j++) {
          const a = pts[0], b = pts[j], pa = rm ? 1 : Math.max(0, Math.min(1, (now - arcStart[key] - (j - 1) * 180) / 1000)), ea = 1 - Math.pow(1 - pa, 3);
          if (ea <= 0) continue;
          g.beginPath(); g.moveTo(a[0], a[1]);
          for (let k = 1; k <= 50; k++) { const q = bez(a, b, (k / 50) * ea); g.lineTo(q[0], q[1]); }
          g.strokeStyle = "rgba(31,111,197,.7)"; g.lineWidth = 1.4; g.shadowColor = "rgba(31,111,197,.8)"; g.shadowBlur = 7; g.stroke(); g.shadowBlur = 0;
          if (pa >= 1 && !rm) { const q = bez(a, b, (now / 2600 + j * 0.27) % 1); g.fillStyle = "#fff"; g.shadowColor = "#5aa0ff"; g.shadowBlur = 10; g.beginPath(); g.arc(q[0], q[1], 2.3, 0, 6.283); g.fill(); g.shadowBlur = 0; }
        }
        list.forEach((p, i) => {
          const [x, y] = pts[i], on = hov === p || sel === p, pulse = rm ? 0 : (Math.sin(now / 500 + i) + 1) / 2;
          g.strokeStyle = `rgba(31,111,197,${on ? 0.9 : 0.5 - pulse * 0.4})`; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, (on ? 9 : 4) + pulse * 8, 0, 6.283); g.stroke();
          g.fillStyle = "#1f6fc5"; g.shadowColor = "rgba(31,111,197,.9)"; g.shadowBlur = 10; g.beginPath(); g.arc(x, y, on ? 5 : 3.4, 0, 6.283); g.fill(); g.shadowBlur = 0;
          g.font = `${on ? 700 : 600} ${fs}px "Hanken Grotesk",sans-serif`; g.fillStyle = dark ? "#e6e8ec" : "#111"; g.textAlign = p.side > 0 ? "left" : "right"; g.textBaseline = "middle";
          g.fillText(p.n, x + p.side * 11, y + (p.dy || 0));
          if (v > 0.6) hit.push({ p, x, y });
        });
        g.globalAlpha = 1;
      });
      if (hov) { const h = hit.find((q) => q.p === hov); if (h) placeTip(h); }
    }
    const placeTip = (h) => {
      tip.innerHTML = `<b>${h.p.n}</b><span>${h.p.s}</span><i>${h.p.zoom ? "Click to zoom in" : "Click to view on this page"} &rarr;</i>`;
      tip.classList.add("on");
      const w = tip.offsetWidth, left = Math.max(w / 2 + 4, Math.min(box.clientWidth - w / 2 - 4, gm.offsetLeft + h.x));
      tip.style.left = left + "px"; tip.style.top = gm.offsetTop + h.y + "px";
    };
    const redraw = () => { if (rm || !vis) draw(performance.now()); };
    const setHover = (p) => {
      if (hov === p) return;
      hov = p; gm.style.cursor = p ? "pointer" : "";
      if (!p) tip.classList.remove("on");
      redraw();
    };
    const act = (p) => { if (p.zoom) setView("india"); else goHash(p.href); };
    const pick = (e) => {
      const r = gm.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, R = e.pointerType === "touch" ? 26 : 16;
      let best = null, bd = R;
      hit.forEach((h) => { const d = Math.hypot(h.x - x, h.y - y); if (d < bd) { bd = d; best = h.p; } });
      return best;
    };
    gm.addEventListener("pointerdown", (e) => { lastType = e.pointerType; });
    gm.addEventListener("pointermove", (e) => { if (e.pointerType !== "touch") setHover(pick(e)); });
    gm.addEventListener("pointerleave", () => { if (lastType !== "touch") setHover(null); });
    gm.addEventListener("click", (e) => {
      const p = pick(e);
      if (!p) { sel = null; setHover(null); return; }
      if (lastType === "touch" && sel !== p) { sel = p; setHover(p); redraw(); return; }
      act(p);
    });
    const buildLinks = () => {
      linksEl.innerHTML = "";
      GROUPS[view].forEach((p) => {
        const a = document.createElement("a"); a.href = p.zoom ? "#global" : p.href; a.textContent = p.zoom ? p.n + " (zoom in)" : p.n;
        a.addEventListener("click", (e) => { e.preventDefault(); act(p); });
        a.addEventListener("mouseenter", () => setHover(p)); a.addEventListener("mouseleave", () => setHover(null));
        a.addEventListener("focus", () => setHover(p)); a.addEventListener("blur", () => setHover(null));
        linksEl.appendChild(a);
      });
    };
    function setView(v) {
      if (v === view) return;
      view = v; sel = null; arcStart[v] = performance.now(); hov = null; tip.classList.remove("on");
      tabs.forEach((b) => { const on = b.dataset.v === v; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
      buildLinks(); redraw();
    }
    tabs.forEach((b) => b.addEventListener("click", () => setView(b.dataset.v)));
    buildLinks();
    const loop = (now) => { if (!vis) return; draw(now); requestAnimationFrame(loop); };
    new IntersectionObserver((es) => es.forEach((en) => { vis = en.isIntersecting; if (vis && !rm) { lastN = 0; requestAnimationFrame(loop); } }), { threshold: 0.1 }).observe(gm);
    const fit = () => { W = gm.clientWidth; dpr = Math.min(devicePixelRatio || 1, 2); curH = 0; draw(performance.now()); };
    addEventListener("resize", fit); fit();
    thm.addEventListener("click", redraw);
  }


  // ===== Aura: the site assistant. Answers come only from what is on this site =====
  const fri = $("#fri");
  if (fri) {
    const btn = $("#fribtn"), panel = $("#fripanel"), msgs = $("#frimsgs"), chipsEl = $("#frichips"), form = $("#friform"), inp = $("#friin"), nudge = $("#frinudge"), face = $("#frface"), armR = $("#friarm"), armIn = $("#friarmin");
    const E = (cx, cy, rx, ry) => `<ellipse class="fri-eye" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#8fc0ff"/>`;
    const cheeks = '<circle cx="67" cy="100" r="4.5" fill="#3d7dd8" opacity=".55"/><circle cx="133" cy="100" r="4.5" fill="#3d7dd8" opacity=".55"/>';
    const FACES = {
      idle: `<g>${E(82, 84, 9, 12)}${E(118, 84, 9, 12)}<circle cx="85" cy="80" r="3" fill="#fff"/><circle cx="121" cy="80" r="3" fill="#fff"/><path d="M92 103 q8 7 16 0" stroke="#8fc0ff" stroke-width="3.5" fill="none" stroke-linecap="round"/>${cheeks}</g>`,
      happy: `<g><path d="M72 88 q10 -14 20 0" stroke="#8fc0ff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M108 88 q10 -14 20 0" stroke="#8fc0ff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M90 100 q10 12 20 0 z" fill="#8fc0ff"/>${cheeks}</g>`,
      think: `<g>${E(85, 80, 9, 12)}${E(121, 80, 9, 12)}<circle cx="88" cy="75" r="3" fill="#fff"/><circle cx="124" cy="75" r="3" fill="#fff"/><path d="M94 104 h12" stroke="#8fc0ff" stroke-width="3.5" stroke-linecap="round"/></g><g fill="#8fc0ff"><circle class="fri-dot" cx="156" cy="40" r="4"/><circle class="fri-dot" cx="168" cy="30" r="4"/><circle class="fri-dot" cx="181" cy="20" r="4"/></g>`,
      talk: `<g>${E(82, 82, 9, 12)}${E(118, 82, 9, 12)}<circle cx="85" cy="78" r="3" fill="#fff"/><circle cx="121" cy="78" r="3" fill="#fff"/><ellipse class="fri-talk" cx="100" cy="104" rx="8" ry="6" fill="#8fc0ff"/>${cheeks}</g>`
    };
    let pose = "", poseT = 0, open = false, greeted = false, busy = false, nudged = false;
    const setPose = (p, ms) => {
      const f = p === "wave" ? "happy" : p;
      if (p !== pose) { pose = p; face.innerHTML = FACES[f]; armR.classList.toggle("fri-wave", p === "wave"); armIn.setAttribute("transform", p === "wave" ? "rotate(0 140 158)" : "rotate(-10 140 158)"); }
      clearTimeout(poseT); if (ms) poseT = setTimeout(() => setPose("idle"), ms);
    };
    setPose("idle");

    const B = (t, h) => ({ t, h }), U = (t, u) => ({ t, u });
    const MAIL = "mailto:abhavnairofficial@gmail.com";
    const DEFAULT = ["What does Abhav do?", "Show his projects", "Where has he chaired?", "How can I contact him?"];
    const KB = [
      { k: [/\b(hi|hello|hey|hii|namaste|good (morning|afternoon|evening))\b/], t: "Hi! I'm Aura, Abhav's personal AI assistant. Ask me about his projects, experience, skills or how to reach him.", n: DEFAULT },
      { k: [/\b(who (is|are) (abhav|he)|about abhav|about him|introduce|what does (abhav|he) do|what do(es)? abhav do|summary|overview|background)\b/], t: "Abhav Rajit Nair is a strategy and sustainability consultant with a focus on Responsible AI & ESG. He's a final-year Electrical and Computer Engineering student, a United Nations Millennium Fellow and the founder of the International Matrix Foundation.", b: [B("About", "#story"), B("Experience", "#path")], n: ["Show his projects", "Where has he chaired?", "What are his skills?"] },
      { k: [/\b(who are you|your name|what are you|are you (an? )?(ai|bot|robot)|aura)\b/], t: "I'm Aura, Abhav's personal AI assistant. I live inside this page. I know Abhav's work best, and I can handle some general questions too, though I'm not a full AI model so my general knowledge is limited.", n: DEFAULT },
      { k: [/\bprojects?\b/, /\b(built|build|made)\b/], t: "Abhav's projects: Flux Dock (a subsurface wireless charging dock for autonomous vehicles, his final-year project), Wireless Power Transfer using Magnetic Resonance Induction, Nanorobotics in Advancing Biomedicine, EcoCollect (a smart waste management app), Hosp-Ease (a smart hospital automation system) and The Web Scraper. Ask me about any of them.", b: [B("See projects", "#work")], n: ["Tell me about Flux Dock", "What is EcoCollect?", "What are his skills?"] },
      { k: [/\b(flux|dock|subsurface|servo)\b/], t: "Flux Dock is his final-year project (team of 4): a proof-of-concept charging dock where a transmitter coil sits below the surface and is lifted by a servo mechanism when an IR sensor detects a vehicle. An ESP32 generates a 150 kHz switching waveform to drive a MOSFET half-bridge, and the receiver firmware is validated with 193 passing unit tests.", b: [B("See projects", "#work")], n: ["Show his projects", "What are his skills?"] },
      { k: [/\b(wireless power|magnetic resonance|induction|wpt)\b/], t: "His third-year mini project was a resonant inductive coupling-based EV charging system, with AC-DC conversion, boost converters and an H-bridge inverter (ESP32 + TLP250). He evaluated efficiency and resonance tuning.", b: [B("See projects", "#work")], n: ["Tell me about Flux Dock", "Show his projects"] },
      { k: [/\b(nano\w*|biomedicine|seminar)\b/], t: "Nanorobotics in Advancing Biomedicine was a paper presentation seminar. He analysed translational challenges of nanorobotic systems, including biocompatibility, control systems and regulatory constraints, and presented frameworks linking nanotechnology and AI-assisted control.", b: [B("See projects", "#work")], n: ["Show his projects"] },
      { k: [/\b(eco ?collect|waste|recycl\w*)\b/], t: "EcoCollect is a smart waste management app: a three-tier ecosystem linking users, companies and government bodies to support recycling-quota fulfilment and eco-friendly certification, with route optimisation, real-time tracking and gamified rewards. Abhav built the backend data models and REST APIs in Spring, in a 7-member team.", b: [B("See projects", "#work")], n: ["Show his projects"] },
      { k: [/\b(hosp\w*|hospital|smart india|sih)\b/], t: "Hosp-Ease is a smart hospital automation framework applicable to multiple hospital subsystems. It qualified at the college level for Smart India Hackathon 2024.", b: [B("See projects", "#work")], n: ["Show his projects"] },
      { k: [/\b(scrap\w*|beautifulsoup|csv)\b/], t: "The Web Scraper is a Python system that automates page parsing and response validation, then extracts titles, headings and paragraphs into structured CSV output (Python, Requests, BeautifulSoup).", b: [B("See projects", "#work")], n: ["Show his projects"] },
      { k: [/\b(mun|model united nations|chair\w*|committees?|delegates?|iit|nit|iiit|kiit|conferences?)\b/], t: "Abhav has chaired committees at 60+ MUN conferences since 2020, including IIT Bombay, IIT Madras, IIT Kharagpur, IIT Roorkee, NIT Rourkela, NIT Agartala, IIIT Guwahati and KIIT (including KIIT IS MUN 2026). He chaired a record 380 delegates in a single UN committee, and specialises in policy and crisis simulations such as the UN Human Rights Council and Security Council.", b: [B("See the entry", "#g-chair"), B("Open the map", "#gm")], n: ["Tell me about the International Matrix Foundation", "What are his numbers?"] },
      { k: [/\b(matrix|imf|foundation|founder|founded|found)\b/], t: "Abhav founded the International Matrix Foundation (2024 to now), an international academic simulation enterprise in India and globally, with collaborations across the IIT ecosystem and European and Southeast Asian universities. He designed Executive Rules of Procedure (E-ROP) governance frameworks for policy and crisis simulations.", b: [B("See the entry", "#g-imf")], n: ["Where has he chaired?", "Tell me about the Harvard summit"] },
      { k: [/\b(harvard|hpair|youth leadership)\b/], t: "He is a delegate at the Harvard Youth Leadership Summit (Dec 2026), run by the Harvard Project for Asian and International Relations (HPAIR) at Harvard College: workshops, keynote sessions, college panels and the Impact Challenge.", b: [B("See the entry", "#g-harvard")], n: ["Tell me about the Millennium Fellowship", "Show the map"] },
      { k: [/\b(millennium|unai|campus network|fellow\w*|united nations academic)\b/], t: "He is a United Nations Academic Impact Millennium Fellow (Aug to Nov 2026), selected from 76,000+ applicants across 6,000+ universities as one of 5,500+ fellows, for impact in youth leadership and international diplomacy.", b: [B("See the entry", "#g-millennium")], n: ["What are his numbers?", "Tell me about the Harvard summit"] },
      { k: [/\b(ioy|international organization of youth|new york)\b/], t: "Since July 2026 he has been Ambassador for India at the International Organization of Youth (IOY), New York, representing India among youth ambassadors from 135+ countries and contributing to policy recommendations, multilateral youth summits and advocacy campaigns.", b: [B("See the entry", "#g-ioy")], n: ["What about the UAE role?", "Show the map"] },
      { k: [/\b(uae|emirates|international diplomats|dubai)\b/], t: "Since May 2026 he has been Ambassador for India at International Diplomats (United Arab Emirates), supporting international MUN conferences and youth diplomacy initiatives with ambassadors and delegates across several countries.", b: [B("See the entry", "#g-uae")], n: ["Tell me about the IOY role", "Show the map"] },
      { k: [/\bambassador\w*\b/], t: "Abhav is Ambassador for India at the International Organization of Youth (IOY) in New York, and at International Diplomats in the United Arab Emirates.", b: [B("IOY", "#g-ioy"), B("UAE", "#g-uae")], n: ["Show the map", "Where has he chaired?"] },
      { k: [/\b(secretary|rajadhani|kerala'?s first)\b/], t: "In 2025 he was Secretary-General of Rajadhani Model United Nations 2025 (International Edition), Kerala's first international MUN. He led governance, agenda curation and teams across operations, outreach, finance and academic content.", b: [B("See the entry", "#g-sg")], n: ["Where has he chaired?"] },
      { k: [/\b(advis\w+)\b/], t: "He is Chief Advisor to multiple Model United Nations societies, advising on institutional governance, delegate training modules and conference structuring across academic institutions in India and internationally.", b: [B("See the entry", "#g-advisor")], n: ["Where has he chaired?"] },
      { k: [/\b(experience|intern\w*|practicums?|simulation|tcs|siemens|mastercard|deloitte|jp ?morgan|ansys|training|workshops?|jobs?|work history)\b/], t: "Industry practicums: TCS (ESG job simulation), Siemens Mobility (KPIs and rail project dashboards), Mastercard (data-driven marketing plan), Deloitte Australia (real-time manufacturing dashboard) and JPMorgan Chase (probability of default and expected credit loss in Python). Internships and workshops: Ansys Maxwell electrical intern (IEEE PES, MBCET), short-term training programmes on the digital power grid and electric mobility, and a research paper writing workshop.", b: [B("See experience", "#path")], n: ["What are his skills?", "Tell me about his education"] },
      { k: [/\b(education|stud(y|ied|ies|ying)|colleges?|universit(y|ies)|degree|b\.?tech|cgpa|grades?|marks|school|mbcet|baselios|cbse|diploma|informea)\b/], t: "He's studying B.Tech in Electrical and Computer Engineering at Mar Baselios College of Engineering and Technology (Autonomous), Thiruvananthapuram, 2023 to 2027, CGPA 7.74 (S6). He also holds UN InforMEA diplomas in International Environmental Law and Governance and in the International Legal Framework on Biological Diversity (2025). School: Class XII (CBSE) 84.40% and Class X (CBSE) 95.50%.", b: [B("See education", "#path")], n: ["What are his skills?", "Show his projects"] },
      { k: [/\b(skills?|tools|tech stack|good at|python|java|power bi|excel|matlab|figma|canva|c\+\+)\b/], t: "Skills span ESG and sustainability (corporate ESG strategy, carbon-reduction analysis, UN SDGs, AI ethics and governance), analytics and tools (Python, Power BI, advanced Excel, Java, C, MATLAB, Figma, Canva), governance and policy (conference governance, rules of procedure design, public speaking) and domains like power electronics, IIoT and project management.", b: [B("See skills", "#skills")], n: ["Show his projects", "What languages does he speak?"] },
      { k: [/\b(languages?|speak|malayalam|english|german|french|spanish|arabic)\b/], t: "English (fluent), Malayalam (native), plus German, French, Spanish and beginner Arabic.", b: [B("See skills", "#skills")], n: ["What are his skills?"] },
      { k: [/\b(responsible ai|esg|focus|speciali[sz]\w*|sustainab\w*)\b/], t: "His focus is strategy and sustainability, especially Responsible AI & ESG. He writes about AI and ESG on Medium.", b: [U("Medium", "https://medium.com/@abhavnairofficial"), B("See skills", "#skills")], n: ["Show his projects", "What are his skills?"] },
      { k: [/\b(contact|e-?mail|mail|reach|connect|hire|hiring|linkedin|github|medium|instagram|social\w*|get in touch|phone|message)\b/], t: "You can reach Abhav at abhavnairofficial@gmail.com. He's also on LinkedIn, GitHub, Medium (articles on AI and ESG) and Instagram.", b: [U("Email", MAIL), U("LinkedIn", "https://www.linkedin.com/in/abhavnair"), U("GitHub", "https://github.com/abhavnair"), U("Medium", "https://medium.com/@abhavnairofficial"), U("Instagram", "https://instagram.com/abhavnair")], n: ["Show his projects", "What does Abhav do?"] },
      { k: [/\b(location|based in|which city|kerala|thiruvananthapuram|trivandrum)\b/, /\bwhere (does|is) (he|abhav) (live|based|from)\b/], t: "Abhav is based in Thiruvananthapuram, Kerala, India.", b: [B("Open the map", "#gm")], n: ["Show the map", "How can I contact him?"] },
      { k: [/\b(how many|numbers?|stats?|impact\w*|students|applicants|record|380|10,?000|76,?000)\b/], t: "A few numbers: 60+ MUN conferences chaired, a record 380 delegates in a single UN committee, 10,000+ students impacted, and a Millennium Fellowship pool of 76,000+ applicants with under 7.2% accepted.", b: [B("See numbers", "#numbers")], n: ["Where has he chaired?", "Tell me about the Millennium Fellowship"] },
      { k: [/\b(map|places?|countries|travel\w*|been to|global|world)\b/], t: "The map in Global work shows where Abhav has worked and connected: the UAE, New York, Harvard, and partner universities in Europe and Southeast Asia, with an India view for the institutions where he chaired. Click a place to jump to its entry.", b: [B("Open the map", "#gm")], n: ["Where has he chaired?", "Tell me about the IOY role"] },
      { k: [/\b(cv|resume|r\u00e9sum\u00e9)\b/], t: "I don't have a CV to share here. The Experience and Skills sections cover the same ground, or you can email Abhav directly.", b: [B("See experience", "#path"), U("Email", MAIL)], n: ["What are his skills?"] },
      { k: [/\b(thank\w*|thx|great|cool|nice|awesome)\b/], t: "You're welcome! Ask me anything else about Abhav.", n: DEFAULT },
      { k: [/\b(bye|goodbye|see you)\b/], t: "Bye! Come back any time.", n: DEFAULT }
    ];

    // General knowledge she can answer (fixed answers, plus date/time, simple maths, and things a visitor teaches her in this browser)
    const G = (re, t) => ({ k: [re], t, n: DEFAULT });
    KB.push(
      G(/\b(how are you|how r u|how's it going|whats up|what's up)\b/, "Doing great, thanks for asking! Ready to tell you about Abhav's work. What would you like to know?"),
      G(/\b(what can you do|help me|what do you know|your abilities)\b/, "I can tell you about Abhav's projects, experience, skills and global work, jump you to a section, and answer some general questions too, like the date, simple maths, definitions of ESG or Responsible AI, and a few fun things."),
      G(/\b(joke|funny|make me laugh)\b/, "Why did the engineer bring a ladder to the circuit lab? To reach the high voltage. (Abhav's wireless charging dock avoids the ladder altogether.)"),
      G(/\b(what is|what's|define|explain|meaning of)\b.*\b(esg)\b|\besg\b/, "ESG stands for Environmental, Social and Governance. It is a framework used to judge how responsibly an organisation operates beyond its finances: its climate impact, how it treats people, and how well it is run."),
      G(/\b(responsible ai|ethical ai|ai ethics)\b/, "Responsible AI means designing and using AI so it is fair, transparent, accountable, safe and respectful of privacy. It is a core focus of Abhav's work."),
      G(/\b(what is|what's|define|explain)\b.*\b(sustainability|sustainable)\b|\bsustainability\b/, "Sustainability means meeting today's needs without compromising the ability of future generations to meet theirs, balancing environmental, social and economic outcomes."),
      G(/\b(what is|what's|define|explain)\b.*\b(artificial intelligence|ai|machine learning)\b/, "Artificial intelligence is software that performs tasks normally needing human intelligence, such as understanding language, recognising patterns and making predictions. Machine learning is the part of AI where systems learn from data instead of fixed rules."),
      G(/\b(climate change|global warming)\b/, "Climate change is the long-term shift in global temperatures and weather patterns, driven mainly by greenhouse gases from burning fossil fuels. Cutting emissions and adapting infrastructure are the two main responses."),
      G(/\b(what is|what's|define|explain)\b.*\b(mun|model united nations)\b/, "Model United Nations (MUN) is a simulation where students act as delegates of countries in UN committees, debating and drafting resolutions. Abhav has chaired committees at 60+ conferences."),
      G(/\bcapital of india\b/, "The capital of India is New Delhi."),
      G(/\bcapital of kerala\b|\bcapital of the state of kerala\b/, "The capital of Kerala is Thiruvananthapuram, which is also where Abhav is based."),
      G(/\bcapital of (france)\b/, "The capital of France is Paris."),
      G(/\bcapital of (japan)\b/, "The capital of Japan is Tokyo."),
      G(/\bcapital of (usa|united states|america)\b/, "The capital of the United States is Washington, D.C."),
      G(/\bcapital of (uk|united kingdom|britain|england)\b/, "The capital of the United Kingdom is London."),
      G(/\b(motivate|motivation|inspire me|inspiration|advice)\b/, "Start small, stay consistent, and let the work compound. Progress you can repeat beats a burst you can't sustain."),
      G(/\b(meaning of life)\b/, "42, according to a famous novel. My own take: build things that leave people and the planet a little better off.")
    );
    const MATHRE = /^[\d\s+\-*/().x\u00d7\u00f7^%]+$/;
    const dateAns = (q) => {
      const n = new Date();
      if (/\btime\b/.test(q)) return "It's " + n.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + " on your device.";
      if (/\b(date|today|day is it|what day)\b/.test(q)) return "Today is " + n.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + ".";
      return null;
    };
    let learned = []; try { learned = JSON.parse(localStorage.getItem("aura-learned") || "[]"); } catch (e) {}
    const saveLearned = () => { try { localStorage.setItem("aura-learned", JSON.stringify(learned.slice(-30))); } catch (e) {} };
    const GREET = { t: "Hi, I'm Aura, Abhav's personal AI assistant! I can tell you about his projects, experience, skills and how to reach him. What would you like to know?", n: DEFAULT };
    const FALLBACK = { t: "I don't know that one yet. You can teach me on this device by typing: teach: your question = the answer. Or try one of these, or email Abhav directly.", b: [U("Email", MAIL)], n: DEFAULT };

    const norm = (s) => " " + s.toLowerCase().replace(/[^a-z0-9+&.,' \u00e9]/g, " ").replace(/\s+/g, " ").trim() + " ";
    const reply = (raw) => {
      const q = norm(raw); let best = null, bs = 0;
      const tm = raw.trim().match(/^teach( me)?:?\s*(.+?)\s*(=|->|=>)\s*(.+)$/i);
      if (tm) { const key = norm(tm[2]); learned = learned.filter((x) => x.q !== key); learned.push({ q: key, a: tm[4].trim().slice(0, 300) }); saveLearned(); return { t: "Got it, I'll remember that on this device. Ask me \"" + tm[2].trim() + "\" any time.", n: DEFAULT }; }
      const ln = learned.find((x) => x.q === q); if (ln) return { t: ln.a, n: DEFAULT };
      const mt = raw.toLowerCase().replace(/^(what is|what's|whats|calculate|calc|solve)\s*/, "").replace(/[?=]+$/, "").trim();
      if (mt && MATHRE.test(mt) && /\d/.test(mt) && /[+\-*/x\u00d7\u00f7^%]/.test(mt)) { try { const v = Function('"use strict";return (' + mt.replace(/[x\u00d7]/g, "*").replace(/\u00f7/g, "/").replace(/\^/g, "**") + ")")(); if (isFinite(v)) return { t: mt + " = " + (Math.round(v * 1e6) / 1e6), n: DEFAULT }; } catch (e) {} }
      const da = dateAns(q); if (da) return { t: da, n: DEFAULT };
      KB.forEach((it) => { let s = 0; it.k.forEach((re) => { const m = q.match(re); if (m) s += m[0].trim().length + 2; }); if (s > bs) { bs = s; best = it; } });
      return best || FALLBACK;
    };
    const down = () => { msgs.scrollTop = msgs.scrollHeight; };
    const add = (cls, text) => { const d = document.createElement("div"); d.className = cls; if (text) d.textContent = text; msgs.appendChild(d); down(); return d; };
    const setChips = (list) => {
      chipsEl.innerHTML = "";
      list.forEach((t) => { const c = document.createElement("button"); c.type = "button"; c.textContent = t; c.addEventListener("click", () => ask(t)); chipsEl.appendChild(c); });
    };
    const say = (a) => {
      const d = add("fri-b", a.t);
      if (a.b && a.b.length) {
        const r = document.createElement("div"); r.className = "fri-act";
        a.b.forEach((x) => {
          const l = document.createElement("a"); l.textContent = x.t;
          if (x.h) { l.href = x.h; l.addEventListener("click", (e) => { e.preventDefault(); if (matchMedia("(max-width:720px)").matches) toggle(false); goHash(x.h); }); }
          else { l.href = x.u; if (!/^mailto:/.test(x.u)) { l.target = "_blank"; l.rel = "noopener"; } }
          r.appendChild(l);
        });
        d.appendChild(r);
      }
      setChips(a.n || DEFAULT); down();
    };
    function ask(text) {
      text = (text || "").trim().slice(0, 120);
      if (!text || busy) return;
      busy = true; add("fri-u", text); chipsEl.innerHTML = ""; setPose("think");
      const ty = add("fri-b fri-ty"); ty.innerHTML = "<i></i><i></i><i></i>";
      const a = reply(text);
      setTimeout(() => { ty.remove(); setPose("talk", Math.min(2400, 600 + a.t.length * 12)); say(a); busy = false; }, rm ? 100 : 650);
    }
    function toggle(v) {
      open = v === undefined ? !open : v;
      panel.classList.toggle("open", open); panel.setAttribute("aria-hidden", !open); btn.setAttribute("aria-expanded", open);
      nudge.classList.remove("on");
      if (open) {
        if (!greeted) { greeted = true; setPose("wave", 2200); say(GREET); }
        if (!isTouch) setTimeout(() => inp.focus(), 250);
      }
    }
    // Flying: every 10 seconds Aura takes a short trip to a random spot, waves, and flies home
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const svgEl = btn.querySelector("svg");
    let curX = 0, curY = 0, flightId = 0, tripId = 0, tripOn = false, hold = false;
    const away = () => Math.abs(curX) + Math.abs(curY) > 2;
    const flyTo = (tx, ty, ms, arc) => new Promise((res) => {
      const sx = curX, sy = curY, cxp = (sx + tx) / 2, cyp = Math.min(sy, ty) - arc, t0 = performance.now(), id = ++flightId;
      const step = (now) => {
        if (id !== flightId) return res(false);
        const p = Math.min(1, (now - t0) / ms), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, u = 1 - e;
        const nx = u * u * sx + 2 * u * e * cxp + e * e * tx, ny = u * u * sy + 2 * u * e * cyp + e * e * ty;
        svgEl.style.transform = `rotate(${cl((nx - curX) * 1.4, -14, 14).toFixed(1)}deg)`;
        curX = nx; curY = ny; fri.style.transform = `translate(${nx.toFixed(1)}px,${ny.toFixed(1)}px)`;
        if (p < 1) requestAnimationFrame(step); else { svgEl.style.transform = ""; res(true); }
      };
      requestAnimationFrame(step);
    });
    const trip = async () => {
      if (rm || open || busy || tripOn || document.hidden || document.body.classList.contains("loading") || document.body.classList.contains("menu")) return;
      const me = ++tripId; tripOn = true; hold = false; nudge.classList.remove("on");
      const cs = getComputedStyle(fri), baseL = parseFloat(cs.left) || 12, baseB = parseFloat(cs.bottom) || 12, w = btn.offsetWidth, h = btn.offsetHeight, baseT = innerHeight - baseB - h;
      const tl = 24 + Math.random() * Math.max(10, innerWidth - w - 48), tt = 90 + Math.random() * Math.max(10, innerHeight - h - 190);
      fri.classList.add("fri-fly"); setPose("happy");
      const ok = await flyTo(tl - baseL, tt - baseT, 1800 + Math.random() * 700, 90);
      fri.classList.remove("fri-fly");
      if (me !== tripId) return;
      if (ok) { setPose("wave", 2200); await wait(2600); while (hold && me === tripId) await wait(500); }
      if (me !== tripId) return;
      if (away()) { fri.classList.add("fri-fly"); setPose("happy"); await flyTo(0, 0, 1700, 70); fri.classList.remove("fri-fly"); if (me !== tripId) return; setPose("idle"); }
      tripOn = false;
    };
    btn.addEventListener("pointerenter", () => { if (away()) hold = true; });
    btn.addEventListener("pointerleave", () => { hold = false; });
    btn.addEventListener("click", async () => {
      if (away() || tripOn) {
        tripId++; flightId++; tripOn = false; fri.classList.add("fri-fly");
        await flyTo(0, 0, 600, 30); fri.classList.remove("fri-fly"); setPose("idle");
      }
      toggle();
    });
    $(".fri-x").addEventListener("click", () => { toggle(false); btn.focus(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && open) { toggle(false); btn.focus(); } });
    form.addEventListener("submit", (e) => { e.preventDefault(); const v = inp.value; inp.value = ""; ask(v); });

    // Aura looks toward the cursor
    if (!isTouch) addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 300) * 6;
      face.style.transform = `translate(${((dx / d) * k).toFixed(1)}px,${((dy / d) * k).toFixed(1)}px)`;
    });
    // Say hello once the loader is gone
    const hello = () => {
      if (document.body.classList.contains("loading")) { setTimeout(hello, 400); return; }
      setTimeout(() => { if (open || nudged) return; nudged = true; nudge.classList.add("on"); setPose("wave", 2400); setTimeout(() => nudge.classList.remove("on"), 7000); }, 2500);
      setInterval(trip, 10000);
    };
    hello();
  }

  size(); update();
  addEventListener("load", () => { update(); });
  requestAnimationFrame(frame);
})();
