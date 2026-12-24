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
    const playIf = () => { if (heroVis && !(document.documentElement.classList.contains("d3") && (innerWidth <= 900 || matchMedia("(pointer:coarse)").matches))) { const p = hv.play(); if (p) p.catch(() => {}); } else hv.pause(); };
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
    const flatTop = (el) => { let t = 0; for (let n = el; n; n = n.offsetParent) t += n.offsetTop; return t; };
    const base = document.documentElement.classList.contains("d3") ? flatTop(tgt) : tgt.getBoundingClientRect().top + scrollY;
    const top = Math.max(0, base - (tgt.matches("li") ? vh * 0.3 : 0));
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


  // ===== 3D fly-through mode: the whole page becomes a tilted floor you fly along as you scroll (optional, off by default) =====
  let set3d = () => {};
  const d3b = $("#d3");
  if (d3b && !rm) {
    const main = $("main"), root = document.documentElement, names = $$("main > section[data-name]");
    const grid = document.createElement("div"); grid.id = "d3grid"; grid.setAttribute("aria-hidden", "true"); document.body.appendChild(grid);
    const fog = document.createElement("div"); fog.id = "d3fog"; fog.setAttribute("aria-hidden", "true"); document.body.appendChild(fog);
    const hud = document.createElement("nav"); hud.id = "d3nav"; hud.setAttribute("aria-label", "3D section list");
    hud.innerHTML = names.map((s) => '<a href="#' + s.id + '"><i></i>' + s.dataset.name + "</a>").join("");
    document.body.appendChild(hud);
    const ruler = document.createElement("div"); ruler.id = "d3ruler"; ruler.setAttribute("aria-hidden", "true"); document.body.appendChild(ruler);
    const hint = document.createElement("div"); hint.id = "d3hint"; hint.setAttribute("role", "status"); document.body.appendChild(hint);
    const links = [...hud.children];
    links.forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); goHash(a.getAttribute("href")); }));
    let on = false, rafId = 0, mainTop = 0, hintT = 0, lastY = 0, vel = 0, sway = 0, prevDark = false, forcedDark = false, tops = [];
    const flat = (el) => { let t = 0; for (let n = el; n; n = n.offsetParent) t += n.offsetTop; return t; };
    const measure = () => { mainTop = flat(main); tops = names.map((s) => flat(s)); };
    const paint = () => {
      const y = scrollY, ph = innerWidth <= 900 || matchMedia("(pointer:coarse)").matches, anchor = innerHeight * (ph ? 0.56 : 0.5);
      vel += ((y - lastY) - vel) * 0.12; const moved = Math.abs(y - lastY) > 0.3; lastY = y; const tgt = Math.sin(y / 1400) * (ph ? 0.8 : 3);
      sway += (tgt - sway) * 0.06;
      if (!moved && Math.abs(vel) < 0.05 && Math.abs(tgt - sway) < 0.01 && paint.did) return; paint.did = 1;
      const tilt = (ph ? 26 : 55) + Math.max(-4, Math.min(4, vel * 0.08));
      main.style.transformOrigin = "50% " + (y + anchor - mainTop).toFixed(0) + "px";
      main.style.transform = "perspective(" + (ph ? 1700 : 1100) + "px) rotateX(" + tilt.toFixed(2) + "deg) rotateZ(" + (sway * 0.5).toFixed(2) + "deg)";
      grid.style.backgroundPosition = (sway * 6).toFixed(1) + "px " + ((y * 0.4) % 80).toFixed(1) + "px";
      let cur = 0; tops.forEach((t, i) => { if (y + anchor >= t - 40) cur = i; });
      links.forEach((a, i) => a.classList.toggle("on", i === cur));
      ruler.textContent = "DEPTH " + String(Math.round(y)).padStart(5, "0");
    };
    const loop = () => { paint(); rafId = requestAnimationFrame(loop); };
    set3d = (v) => {
      if (v === on) return; on = v;
      const ratio = scrollY / Math.max(1, root.scrollHeight - innerHeight);
      d3b.setAttribute("aria-pressed", on); d3b.title = "3D mode (" + (on ? "on" : "off") + ")";
      clearTimeout(hintT);
      if (on) {
        prevDark = dark; forcedDark = !dark;
        if (forcedDark) { dark = true; root.dataset.th = "dark"; paintTheme(); }
        root.classList.add("d3"); paint.did = 0; { const hv0 = document.getElementById("hv"); if (hv0 && (innerWidth <= 900 || matchMedia("(pointer:coarse)").matches)) hv0.pause(); }
        $$(".rv").forEach((e) => e.classList.add("on")); $$(".chips").forEach((el) => [...el.children].forEach((c) => c.classList.replace("pre", "pop")));
      } else {
        cancelAnimationFrame(rafId); hint.classList.remove("on");
        root.classList.remove("d3"); { const h = document.getElementById("hv"); if (h && h.getAttribute("src")) { const p = h.play(); if (p) p.catch(() => {}); } } main.style.transform = ""; main.style.transformOrigin = "";
        if (forcedDark) { dark = false; delete root.dataset.th; paintTheme(); forcedDark = false; }
      }
      dispatchEvent(new Event("resize"));
      requestAnimationFrame(() => {
        jump(Math.round(ratio * Math.max(1, root.scrollHeight - innerHeight)));
        if (on) {
          measure(); lastY = scrollY; vel = 0; cancelAnimationFrame(rafId); rafId = requestAnimationFrame(loop);
          hint.textContent = "3D mode on. Scroll to fly along the page."; hint.classList.add("on"); hintT = setTimeout(() => hint.classList.remove("on"), 3400);
        }
      });
    };
    d3b.addEventListener("click", () => set3d(!on));
    const re = () => { if (on) measure(); };
    addEventListener("resize", re); addEventListener("load", re);
    if (window.ResizeObserver) new ResizeObserver(re).observe(main);
  } else if (d3b) d3b.style.display = "none";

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
      { k: [/\b(who are you|your name|what are you|are you (an? )?(ai|bot|robot)|aura)\b/], t: "I'm Aura, Abhav's hybrid AI assistant. I search this portfolio by meaning on your device, and for anything it can't answer I use Gemini 3.5 Flash Lite through a secure server. Maths, games and site controls run instantly.", n: DEFAULT },
      { k: [/\b(who (are|is) your parents?|who (made|created|built|developed) you|who do you belong to|who owns you|who is your owner|your owner|owner|parents?|where do you come from|where were you (made|created)|who is your creator|your creator)\b/], t: "I was created by Abhav to make a difference and I belong to him and his special person.", n: DEFAULT },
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
      { k: [/\b(his|abhav'?s?) (numbers|stats|impact)\b|\bhow many (mun|conferences|committees|delegates|students)\b|\b(380|76,?000|10,?000)\b/], t: "A few numbers: 60+ MUN conferences chaired, a record 380 delegates in a single UN committee, 10,000+ students impacted, and a Millennium Fellowship pool of 76,000+ applicants with under 7.2% accepted.", b: [B("See numbers", "#numbers")], n: ["Where has he chaired?", "Tell me about the Millennium Fellowship"] },
      { k: [/\b(map|places?|countries|travel\w*|been to|global|world)\b/], t: "The map in Global work shows where Abhav has worked and connected: the UAE, New York, Harvard, and partner universities in Europe and Southeast Asia, with an India view for the institutions where he chaired. Click a place to jump to its entry.", b: [B("Open the map", "#gm")], n: ["Where has he chaired?", "Tell me about the IOY role"] },
      { k: [/\b(research|paper|publications?|published|zenodo|doi|orcid|working paper|journal|medium articles?|articles?|blog)\b/], t: "Abhav wrote a research working paper, \"When Rules Answer Too Soon: Evaluating Retrieval and Cloud Escalation in a Browser-Based Assistant\", published on Zenodo (DOI 10.5281/zenodo.25568098). His ORCID is 0009-0006-5794-1145, and his Medium articles on AI and ESG are in the Research and Publications section.", b: [B("See research", "#research"), U("Zenodo paper", "https://zenodo.org/records/25568098"), U("ORCID", "https://orcid.org/0009-0006-5794-1145"), U("Medium", "https://medium.com/@abhavnairofficial")], n: ["Show his projects", "How can I contact him?"] },
      { k: [/\b(cv|resume|r\u00e9sum\u00e9)\b/], t: "I don't have a CV to share here. The Experience and Skills sections cover the same ground, or you can email Abhav directly.", b: [B("See experience", "#path"), U("Email", MAIL)], n: ["What are his skills?"] },
      { k: [/\b(thank\w*|thx|great|cool|nice|awesome)\b/], t: "You're welcome! Ask me anything else about Abhav.", n: DEFAULT },
      { k: [/\b(bye|goodbye|see you)\b/], t: "Bye! Come back any time.", n: DEFAULT }
    ];
    const PERSONAL = KB.length;
    const TOPIC = /\b(abhav|abhav's|he|his|him|you|your|aura|flux|dock|anchor|eco ?collect|hosp\w*|scrap\w*|nano\w*|wireless power|harvard|hpair|millennium|unai|ioy|uae|rajadhani|imf|matrix|mbcet|portfolio|website|site|page|contact|e-?mail|linkedin|github|instagram|medium|resume|cv|skills?|projects?|experience|education|mun|chair\w*|ambassador\w*|the map|show the map)\b/;
    const gate = (q, ix) => { const n = q.trim().split(/\s+/).length; return (ix === 0 || ix >= PERSONAL - 2) ? n <= 4 : TOPIC.test(q); };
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
    // ===== Aura v2: bigger knowledge base, jokes, maths, games, quiz, timers and site controls =====
    const pickR = (a) => a[Math.floor(Math.random() * a.length)];
    const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const JOKES = [
      "Why do programmers prefer dark mode? Because light attracts bugs.",
      "Why did the AI go to school? To improve its learning rate.",
      "I told my computer I needed a break. Now it won't stop sending me Kit-Kat ads.",
      "Why was the neural network bad at parties? It kept overfitting to the guest list.",
      "There are 10 kinds of people: those who understand binary and those who don't.",
      "Why did the engineer bring a ladder to the circuit lab? To reach the high voltage.",
      "What do you call a fake noodle? An impasta.",
      "Why don't scientists trust atoms? Because they make up everything.",
      "I would tell you a UDP joke, but you might not get it.",
      "Why did the MOSFET break up with the resistor? It felt too much resistance.",
      "What did the ocean say to the beach? Nothing, it just waved.",
      "Why was the math book sad? It had too many problems.",
      "How do trees access the internet? They log in.",
      "Why did the delegate bring a pencil to the MUN? To draw up a resolution.",
      "What's a computer's favourite snack? Microchips.",
      "Why did the solar panel get promoted? It always brought the sunshine.",
      "My Wi-Fi and I have a lot in common. We both lose connection when things get serious.",
      "Why did the developer go broke? He used up all his cache.",
      "What do you call a sleeping dinosaur? A dino-snore.",
      "Why can't you trust stairs? They're always up to something.",
      "How does an ESG consultant say goodbye? Stay sustainable.",
      "Why did the robot get bad grades? It kept running out of memory.",
      "What did zero say to eight? Nice belt.",
      "Why did the scarecrow win an award? He was outstanding in his field.",
      "Why do bees have sticky hair? Because they use honeycombs.",
      "I asked the AI to write a joke about recursion. It asked me to see the joke about recursion.",
      "Why did the carbon atom go to the party? It wanted to bond.",
      "What do you call a bear with no teeth? A gummy bear.",
      "Why did the Wi-Fi router go to therapy? Too many unresolved connections.",
      "Why did the chair join the committee? It wanted a seat at the table."
    ];
    let jOrder = shuffle(JOKES.map((_, i) => i)), jPos = 0;
    const nextJoke = () => { if (jPos >= jOrder.length) { jOrder = shuffle(jOrder); jPos = 0; } return JOKES[jOrder[jPos++]]; };
    const FACTS = [
      "Honey never spoils. Edible honey has been found in ancient Egyptian tombs.",
      "Octopuses have three hearts and blue blood.",
      "A day on Venus is longer than its year.",
      "Bananas are slightly radioactive because of their potassium.",
      "The first computer bug was a real moth found in a Harvard Mark II relay in 1947.",
      "Light from the Sun takes about 8 minutes and 20 seconds to reach Earth.",
      "India has the world's largest postal network.",
      "There are more possible chess games than atoms in the observable universe.",
      "Wireless power transfer was first demonstrated by Nikola Tesla in the 1890s.",
      "The human brain runs on roughly 20 watts, about the power of a dim light bulb.",
      "Sharks existed before trees did.",
      "A group of flamingos is called a flamboyance.",
      "The first email was sent in 1971 by Ray Tomlinson.",
      "Kerala was the first Indian state to achieve 100 percent literacy in a formal declaration (1991).",
      "Trees in a forest share nutrients and signals through underground fungal networks."
    ];
    const QUOTES = [
      "\"The best way to predict the future is to create it.\" (often attributed to Peter Drucker)",
      "\"What gets measured gets managed.\" (Peter Drucker)",
      "\"We do not inherit the earth from our ancestors, we borrow it from our children.\" (proverb)",
      "\"Well done is better than well said.\" (Benjamin Franklin)",
      "\"It always seems impossible until it's done.\" (Nelson Mandela)",
      "\"Stay hungry, stay foolish.\" (Steve Jobs, quoting the Whole Earth Catalog)",
      "\"The only way to do great work is to love what you do.\" (Steve Jobs)",
      "\"If you want to go fast, go alone. If you want to go far, go together.\" (African proverb)"
    ];
    const RIDDLES = [
      ["What has keys but can't open locks?", "keyboard", "A piano or a keyboard."],
      ["What gets wetter the more it dries?", "towel", "A towel."],
      ["I speak without a mouth and hear without ears. What am I?", "echo", "An echo."],
      ["What has hands but can't clap?", "clock", "A clock."],
      ["The more you take, the more you leave behind. What am I?", "footstep", "Footsteps."],
      ["What can travel around the world while staying in a corner?", "stamp", "A stamp."],
      ["What has a head and a tail but no body?", "coin", "A coin."],
      ["What goes up but never comes down?", "age", "Your age."]
    ];
    const QUIZ = [
      ["Which planet is known as the Red Planet?", ["Venus", "Mars", "Jupiter", "Mercury"], 1],
      ["What does AI stand for?", ["Automated Input", "Artificial Intelligence", "Applied Internet", "Advanced Ignition"], 1],
      ["Which gas do plants absorb for photosynthesis?", ["Oxygen", "Nitrogen", "Carbon dioxide", "Helium"], 2],
      ["What does ESG stand for?", ["Energy, Safety, Growth", "Environmental, Social, Governance", "Economy, Society, Government", "Ethics, Strategy, Goals"], 1],
      ["How many UN Sustainable Development Goals are there?", ["10", "12", "17", "25"], 2],
      ["Which company's chip family does the ESP32 belong to?", ["Espressif", "Intel", "Nvidia", "Qualcomm"], 0],
      ["What is the capital of Japan?", ["Osaka", "Kyoto", "Tokyo", "Nagoya"], 2],
      ["What is the square root of 144?", ["10", "11", "12", "14"], 2],
      ["Which ocean is the largest?", ["Atlantic", "Indian", "Arctic", "Pacific"], 3],
      ["Who chairs a committee at a MUN?", ["The delegate", "The chair", "The secretary-general only", "The observer"], 1],
      ["Which language is mainly used to style web pages?", ["CSS", "SQL", "C", "Java"], 0],
      ["What is the chemical symbol for water?", ["O2", "H2O", "CO2", "HO"], 1]
    ];
    const CAP = { india: "New Delhi", france: "Paris", japan: "Tokyo", germany: "Berlin", italy: "Rome", spain: "Madrid", "united kingdom": "London", uk: "London", england: "London", usa: "Washington, D.C.", "united states": "Washington, D.C.", america: "Washington, D.C.", canada: "Ottawa", australia: "Canberra", china: "Beijing", russia: "Moscow", brazil: "Brasilia", "south korea": "Seoul", korea: "Seoul", singapore: "Singapore", uae: "Abu Dhabi", "united arab emirates": "Abu Dhabi", "saudi arabia": "Riyadh", egypt: "Cairo", turkey: "Ankara", indonesia: "Jakarta", thailand: "Bangkok", malaysia: "Kuala Lumpur", nepal: "Kathmandu", "sri lanka": "Sri Jayawardenepura Kotte", bangladesh: "Dhaka", pakistan: "Islamabad", "south africa": "Pretoria (executive), Cape Town (legislative), Bloemfontein (judicial)", nigeria: "Abuja", kenya: "Nairobi", mexico: "Mexico City", argentina: "Buenos Aires", switzerland: "Bern", netherlands: "Amsterdam", sweden: "Stockholm", norway: "Oslo", denmark: "Copenhagen", finland: "Helsinki", ireland: "Dublin", portugal: "Lisbon", greece: "Athens", "new zealand": "Wellington", kerala: "Thiruvananthapuram", maharashtra: "Mumbai", "tamil nadu": "Chennai", karnataka: "Bengaluru", delhi: "New Delhi" };
    const DICT = [
      [["large language model", "llm", "chatgpt", "gpt"], "A large language model (LLM) is an AI trained on huge amounts of text to predict the next word, which lets it write, summarise, translate and answer questions."],
      [["neural network", "neural networks"], "A neural network is a model made of layers of connected nodes that learn patterns from data by adjusting numeric weights, loosely inspired by the brain."],
      [["deep learning"], "Deep learning is machine learning with many-layered neural networks. It powers image recognition, speech recognition and modern language models."],
      [["generative ai", "gen ai", "genai"], "Generative AI creates new content such as text, images, audio, code or video, learned from patterns in its training data."],
      [["prompt engineering", "prompting", "what is a prompt"], "A prompt is the instruction you give an AI. Prompt engineering is writing clear, specific prompts with context, examples and the format you want."],
      [["hallucination", "hallucinate"], "An AI hallucination is when a model states something false in a confident way. It is why important AI answers should be checked against reliable sources."],
      [["agi", "artificial general intelligence"], "AGI, artificial general intelligence, is a hypothetical AI that can learn and perform any intellectual task a human can. Today's AI is narrow: very good at specific tasks."],
      [["transformer", "transformers"], "A transformer is the neural network design behind most modern language models. It uses attention to weigh which words in a sentence matter most to each other."],
      [["nlp", "natural language processing"], "Natural language processing (NLP) is the part of AI that lets computers understand, generate and translate human language."],
      [["computer vision"], "Computer vision teaches machines to interpret images and video, for example detecting objects, reading text or recognising faces."],
      [["bias in ai", "algorithmic bias", "ai bias", "fairness in ai"], "Algorithmic bias happens when an AI gives systematically unfair results, usually because its training data or design reflects existing inequalities. Audits and diverse data help reduce it."],
      [["reinforcement learning"], "Reinforcement learning trains an agent by trial and error: it takes actions, gets rewards or penalties, and learns the strategy that earns the most reward."],
      [["machine learning"], "Machine learning is a branch of AI where systems learn patterns from data instead of following hand-written rules."],
      [["chatbot", "chat bot"], "A chatbot is a program that converses with people through text or voice. I'm a hybrid one: local semantic search plus Gemini for the questions the page can't answer."],
      [["data science", "data scientist"], "Data science combines statistics, programming and domain knowledge to find insights and make predictions from data."],
      [["big data"], "Big data means datasets so large or fast-moving that they need special tools to store and analyse. It is often described by volume, velocity and variety."],
      [["cloud computing", "the cloud"], "Cloud computing means renting computing power, storage and software over the internet instead of owning servers. AWS, Azure and Google Cloud are the big providers."],
      [["iot", "internet of things"], "The Internet of Things connects everyday devices such as sensors, meters and appliances to the internet so they can share data. IIoT is the industrial version."],
      [["iiot", "industrial iot"], "IIoT, the Industrial Internet of Things, uses connected sensors and machines in factories, energy and transport to monitor and optimise operations. It is one of Abhav's listed domains."],
      [["blockchain"], "A blockchain is a shared ledger where records are grouped in blocks linked by cryptography, making past entries very hard to change. Cryptocurrencies use it."],
      [["cybersecurity", "cyber security"], "Cybersecurity is protecting systems and data from attacks. The basics: strong unique passwords, two-factor authentication, software updates and caution with links."],
      [["what is an api", "api"], "An API, application programming interface, is a defined way for one piece of software to talk to another, like a waiter carrying orders between you and the kitchen."],
      [["python"], "Python is a readable general-purpose programming language popular for data science, automation and AI. Abhav lists it among his tools."],
      [["javascript"], "JavaScript is the programming language of the web. It runs in the browser to make pages interactive, and this whole site's behaviour is written in it."],
      [["html"], "HTML is the markup language that gives a web page its structure: headings, paragraphs, links, images."],
      [["css"], "CSS styles web pages: colours, layout, fonts and animation."],
      [["github", "git"], "Git tracks changes to code over time, and GitHub hosts Git projects online so people can collaborate. This site is hosted with GitHub Pages."],
      [["esp32"], "The ESP32 is a low-cost microcontroller with Wi-Fi and Bluetooth made by Espressif. Abhav used it in Flux Dock and his wireless power projects."],
      [["mosfet"], "A MOSFET is a transistor used as an electronic switch or amplifier. In Abhav's projects, MOSFETs form the half-bridge that drives the charging coil."],
      [["power electronics"], "Power electronics is the use of electronics to convert and control electrical power, such as AC to DC, boosting voltage or inverting back to AC."],
      [["wireless charging", "wireless power transfer"], "Wireless power transfer sends energy without wires, usually through coupled coils. Resonant inductive coupling works best when both coils are tuned to the same frequency."],
      [["electric vehicle", "ev charging", "evs"], "An electric vehicle runs on a battery and electric motor instead of a combustion engine. Charging can be wired or wireless, which is what Abhav's EV projects explore."],
      [["solar energy", "solar power", "solar panel"], "Solar panels turn sunlight into electricity using photovoltaic cells. It is one of the fastest-growing and cheapest sources of renewable power."],
      [["renewable energy", "renewables"], "Renewable energy comes from sources that replenish naturally, such as sun, wind, water and geothermal heat."],
      [["circular economy"], "A circular economy keeps products and materials in use through reuse, repair and recycling, instead of the take-make-dispose model."],
      [["carbon footprint"], "A carbon footprint is the total greenhouse gas emissions caused by a person, product or organisation, usually measured in tonnes of CO2 equivalent."],
      [["net zero", "net-zero"], "Net zero means cutting greenhouse gas emissions as far as possible and balancing any remainder by removing the same amount from the atmosphere."],
      [["sdg", "sdgs", "sustainable development goals"], "The UN Sustainable Development Goals are 17 global goals adopted in 2015, covering poverty, health, education, clean energy, climate action and more, targeted for 2030."],
      [["csr", "corporate social responsibility"], "Corporate social responsibility (CSR) is a company's commitment to act ethically and contribute to society. In India, larger companies must spend a share of profits on CSR."],
      [["stakeholder engagement", "stakeholder"], "Stakeholder engagement means involving the people affected by or able to influence a decision, such as customers, staff, regulators and communities."],
      [["kpi", "kpis"], "A KPI, key performance indicator, is a measurable value showing how well you are reaching an objective."],
      [["gdp"], "GDP, gross domestic product, is the total value of goods and services a country produces in a period. It is the most common measure of economic size."],
      [["inflation"], "Inflation is the general rise in prices over time, which reduces what each unit of money can buy."],
      [["democracy"], "Democracy is a system of government where power rests with the people, who choose leaders through free and fair elections."],
      [["united nations", "what is the un"], "The United Nations is an international organisation founded in 1945 to maintain peace, protect human rights and promote cooperation. MUN simulates its committees."],
      [["photosynthesis"], "Photosynthesis is how plants use sunlight, water and carbon dioxide to make sugar and release oxygen."],
      [["gravity"], "Gravity is the force that attracts objects with mass toward each other. On Earth it accelerates things at about 9.8 metres per second squared."],
      [["speed of light"], "The speed of light in a vacuum is about 299,792 kilometres per second."],
      [["black hole"], "A black hole is a region of space where gravity is so strong that nothing, not even light, can escape once it crosses the event horizon."],
      [["big bang"], "The Big Bang is the leading scientific theory that the universe began about 13.8 billion years ago from an extremely hot, dense state and has been expanding since."],
      [["dna"], "DNA is the molecule that carries genetic instructions in living things, shaped like a double helix and written in four bases: A, T, C and G."],
      [["how many planets", "planets in the solar system"], "There are eight planets: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune."],
      [["boiling point of water"], "Water boils at 100 degrees Celsius (212 Fahrenheit) at sea level."],
      [["largest ocean"], "The Pacific Ocean is the largest, covering about a third of the planet's surface."],
      [["tallest mountain", "highest mountain", "mount everest"], "Mount Everest is the highest mountain above sea level at about 8,849 metres."],
      [["longest river"], "The Nile and the Amazon are the two contenders for longest river, at roughly 6,400 to 6,650 kilometres, and sources differ on which is longer."],
      [["how many continents"], "There are seven continents: Asia, Africa, North America, South America, Antarctica, Europe and Australia/Oceania."],
      [["national animal of india"], "The national animal of India is the Bengal tiger."],
      [["currency of india", "indian currency"], "India's currency is the Indian rupee (INR)."],
      [["independence day"], "India celebrates Independence Day on 15 August, marking independence from British rule in 1947."],
      [["republic day"], "India celebrates Republic Day on 26 January, marking the day the Constitution came into effect in 1950."],
      [["onam"], "Onam is Kerala's harvest festival, celebrated with flower carpets (pookalam), the Onasadya feast, boat races and Kathakali."],
      [["kerala"], "Kerala is a state on India's south-west coast, known for backwaters, high literacy and Malayalam culture. Abhav is from Thiruvananthapuram, its capital."],
      [["time management", "productivity"], "Simple productivity basics: pick the top three tasks for the day, block focused time, switch off notifications, and review at the end of the day."],
      [["public speaking"], "Public speaking tips: know your first and last lines, speak slower than feels natural, pause, and focus on one clear message."],
      [["study tips", "how to study"], "Study tips: short focused sessions with breaks, practise recalling instead of rereading, space your revision over days, and sleep well."],
      [["healthy habits", "stay healthy"], "Healthy basics: sleep 7 to 8 hours, move daily, drink water, eat mostly whole foods and take screen breaks."],
      [["meditation", "mindfulness"], "A simple start to mindfulness: sit comfortably, breathe slowly for two minutes and gently bring your attention back each time it wanders."]
    ];
    DICT.forEach(([ks, t]) => KB.push({ k: [new RegExp("\\b(" + ks.map((s) => s.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")).join("|") + ")\\b")], t, n: DEFAULT }));

    // ---- Maths ----
    const FN = { sqrt: Math.sqrt, cbrt: Math.cbrt, sin: (a) => Math.sin(a * Math.PI / 180), cos: (a) => Math.cos(a * Math.PI / 180), tan: (a) => Math.tan(a * Math.PI / 180), log: Math.log10, ln: Math.log, abs: Math.abs, round: Math.round, floor: Math.floor, ceil: Math.ceil, exp: Math.exp };
    const CONST = { pi: Math.PI, e: Math.E };
    const fmt = (v) => (Number.isInteger(v) ? String(v) : String(Math.round(v * 1e8) / 1e8));
    // Safe expression evaluator (recursive descent). Supports + - * / ^ % ( ) functions, constants and variable x.
    const evalExpr = (src, xv) => {
      let s = src.toLowerCase().replace(/\u00d7/g, "*").replace(/\u00f7/g, "/").replace(/\*\*/g, "^").replace(/(\d),(?=\d{3}\b)/g, "$1").replace(/(\d)\s*x\s*(?=[\d(])/g, "$1*").replace(/(\d|\))\s*(?=x\b|[a-z(])/g, (m, a, off, str) => (/^[a-z]/.test(str.slice(off + m.length)) && !/^(x|pi|e|sqrt|cbrt|sin|cos|tan|log|ln|abs|round|floor|ceil|exp)/.test(str.slice(off + m.length)) ? m : a + "*")).replace(/(\d+(?:\.\d+)?)\s*%/g, "($1/100)");
      let i = 0;
      const ws = () => { while (s[i] === " ") i++; };
      const num = () => { ws(); const m = s.slice(i).match(/^\d*\.?\d+/); if (!m) throw 0; i += m[0].length; return parseFloat(m[0]); };
      const prim = () => {
        ws();
        if (s[i] === "(") { i++; const v = add(); ws(); if (s[i] !== ")") throw 0; i++; return v; }
        if (s[i] === "-") { i++; return -pow(); }
        if (s[i] === "+") { i++; return pow(); }
        const id = s.slice(i).match(/^[a-z]+/);
        if (id) {
          const n = id[0]; i += n.length;
          if (n === "x") { if (xv === undefined) throw 0; return xv; }
          if (n in CONST) return CONST[n];
          if (n in FN) { ws(); if (s[i] !== "(") throw 0; i++; const v = add(); ws(); if (s[i] !== ")") throw 0; i++; return FN[n](v); }
          throw 0;
        }
        return num();
      };
      const fact = () => { let v = prim(); ws(); while (s[i] === "!") { i++; if (v < 0 || v > 170 || v !== Math.floor(v)) throw 0; let r = 1; for (let k = 2; k <= v; k++) r *= k; v = r; ws(); } return v; };
      const pow = () => { const b = fact(); ws(); if (s[i] === "^") { i++; return Math.pow(b, pow()); } return b; };
      const mul = () => { let v = pow(); for (;;) { ws(); if (s[i] === "*") { i++; v *= pow(); } else if (s[i] === "/") { i++; v /= pow(); } else if (s[i] === "%") { i++; v %= pow(); } else return v; } };
      const add = () => { let v = mul(); for (;;) { ws(); if (s[i] === "+") { i++; v += mul(); } else if (s[i] === "-") { i++; v -= mul(); } else return v; } };
      const r = add(); ws(); if (i < s.length) throw 0; return r;
    };
    const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
    const isPrime = (n) => { if (n < 2 || n !== Math.floor(n)) return false; for (let k = 2; k * k <= n; k++) if (n % k === 0) return false; return true; };
    const numsIn = (q) => (q.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
    const solveEq = (q) => {
      const m = q.replace(/^(solve|find x|find the value of x|what is x)( for)?[: ]*/, "").match(/^(.+?)=(.+)$/); if (!m || !/x/.test(m[0])) return null;
      const f = (x) => evalExpr(m[1], x) - evalExpr(m[2], x);
      const f0 = f(0), f1 = f(1), f2 = f(2), f3 = f(3), c = f0, a = (f2 - 2 * f1 + f0) / 2, b = f1 - f0 - a;
      if (Math.abs(f3 - (a * 9 + b * 3 + c)) > 1e-6) return "That's beyond what I can solve here. I handle equations up to x squared.";
      if (Math.abs(a) < 1e-9) { if (Math.abs(b) < 1e-9) return Math.abs(c) < 1e-9 ? "Every value of x works." : "No solution."; return "x = " + fmt(-c / b); }
      const d = b * b - 4 * a * c;
      if (d < 0) return "No real solutions (the discriminant is " + fmt(d) + ").";
      if (Math.abs(d) < 1e-9) return "x = " + fmt(-b / (2 * a)) + " (a repeated root)";
      return "x = " + fmt((-b + Math.sqrt(d)) / (2 * a)) + " or x = " + fmt((-b - Math.sqrt(d)) / (2 * a));
    };
    const UNITS = [[/(km|kilometres?|kilometers?)/, /(mi|miles?)/, 0.621371], [/(kg|kilograms?)/, /(lbs?|pounds?)/, 2.20462], [/(m|metres?|meters?)/, /(ft|feet|foot)/, 3.28084], [/(cm|centimet\w+)/, /(in|inch|inches)/, 0.393701], [/(l|litres?|liters?)/, /(gal|gallons?)/, 0.264172], [/(g|grams?)/, /(oz|ounces?)/, 0.035274]];
    const convert = (q) => {
      const m = q.match(/(-?\d+(?:\.\d+)?)\s*(?:degrees?\s*)?([a-z]+)\s*(?:to|in|into)\s*([a-z]+)/); if (!m) return null;
      const v = parseFloat(m[1]), a = m[2], b = m[3];
      if (/^(c|celsius|centigrade)$/.test(a) && /^(f|fahrenheit)$/.test(b)) return fmt(v) + " C = " + fmt(v * 9 / 5 + 32) + " F";
      if (/^(f|fahrenheit)$/.test(a) && /^(c|celsius|centigrade)$/.test(b)) return fmt(v) + " F = " + fmt((v - 32) * 5 / 9) + " C";
      if (/^(c|celsius)$/.test(a) && /^(k|kelvin)$/.test(b)) return fmt(v) + " C = " + fmt(v + 273.15) + " K";
      for (const [u1, u2, f] of UNITS) {
        if (u1.test(a) && new RegExp("^" + u2.source + "$").test(b) && new RegExp("^" + u1.source + "$").test(a)) return fmt(v) + " " + a + " = " + fmt(v * f) + " " + b;
        if (u2.test(a) && new RegExp("^" + u2.source + "$").test(a) && new RegExp("^" + u1.source + "$").test(b)) return fmt(v) + " " + a + " = " + fmt(v / f) + " " + b;
      }
      return null;
    };
    const maths = (raw, q) => {
      const t = raw.toLowerCase().trim().replace(/[?]+$/, "");
      let m;
      if ((m = t.match(/^(?:what(?:'s| is)\s+)?(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)$/)) || (m = t.match(/(\d+(?:\.\d+)?)\s*(?:percent|per cent)\s*of\s*(\d+(?:\.\d+)?)/))) return m[1] + "% of " + m[2] + " = " + fmt(m[1] * m[2] / 100);
      if ((m = t.match(/what (?:percent|percentage|%) (?:is|of)\s*(\d+(?:\.\d+)?)\s*(?:of|in|out of)\s*(\d+(?:\.\d+)?)/))) return m[1] + " is " + fmt(m[1] / m[2] * 100) + "% of " + m[2];
      if ((m = t.match(/(?:percent|percentage)\w*\s*(?:change|increase|decrease)\s*(?:from)?\s*(-?\d+(?:\.\d+)?)\s*to\s*(-?\d+(?:\.\d+)?)/))) return "That is a " + fmt((m[2] - m[1]) / Math.abs(m[1]) * 100) + "% change.";
      if ((m = t.match(/(?:square root|sqrt|root)\s*(?:of)?\s*(\d+(?:\.\d+)?)/))) return "The square root of " + m[1] + " is " + fmt(Math.sqrt(+m[1])) + ".";
      if ((m = t.match(/cube root\s*(?:of)?\s*(-?\d+(?:\.\d+)?)/))) return "The cube root of " + m[1] + " is " + fmt(Math.cbrt(+m[1])) + ".";
      if ((m = t.match(/(-?\d+(?:\.\d+)?)\s*(squared|cubed)/))) return m[1] + " " + m[2] + " = " + fmt(Math.pow(+m[1], m[2] === "squared" ? 2 : 3));
      if ((m = t.match(/(-?\d+(?:\.\d+)?)\s*(?:to the power(?: of)?|raised to)\s*(-?\d+(?:\.\d+)?)/))) return m[1] + "^" + m[2] + " = " + fmt(Math.pow(+m[1], +m[2]));
      if ((m = t.match(/factorial\s*(?:of)?\s*(\d+)/))) { const n = +m[1]; if (n > 170) return "That's too large for me."; let r = 1; for (let k = 2; k <= n; k++) r *= k; return n + "! = " + fmt(r); }
      if ((m = t.match(/(?:is|check)\s*(\d+)\s*(?:a\s*)?prime/))) return m[1] + (isPrime(+m[1]) ? " is a prime number." : " is not a prime number.");
      if ((m = t.match(/(even|odd)\s*or\s*(even|odd)\s*(?:is\s*)?(\d+)|is\s*(\d+)\s*(even|odd)/))) { const n = +(m[3] || m[4]); return n + " is " + (n % 2 ? "odd" : "even") + "."; }
      if ((m = t.match(/(gcd|hcf|lcm)\s*(?:of)?\s*(\d+)\s*(?:and|,)\s*(\d+)/))) { const a = +m[2], b = +m[3], g = gcd(a, b); return m[1].toUpperCase() + " of " + a + " and " + b + " = " + (m[1] === "lcm" ? fmt(a / g * b) : g); }
      if ((m = t.match(/(average|mean|sum|total|median)\s*(?:of)?\s*([\d.,\s\-and]+)$/))) { const n = numsIn(m[2]); if (n.length) { const sum = n.reduce((a, b) => a + b, 0); if (m[1] === "median") { const s = n.slice().sort((a, b) => a - b), h = s.length >> 1; return "Median = " + fmt(s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2); } return (/average|mean/.test(m[1]) ? "Average = " + fmt(sum / n.length) : "Sum = " + fmt(sum)); } }
      if ((m = t.match(/fibonacci\s*(?:number|of|sequence)?\s*(?:up to|of|for)?\s*(\d+)/))) { const n = Math.min(40, +m[1]); const a = [0, 1]; while (a.length < n) a.push(a[a.length - 1] + a[a.length - 2]); return "The first " + n + " Fibonacci numbers: " + a.slice(0, n).join(", "); }
      if ((m = t.match(/(?:binary|base 2)\s*(?:of|for)?\s*(\d+)/))) return m[1] + " in binary is " + (+m[1]).toString(2);
      if ((m = t.match(/(?:hex|hexadecimal)\s*(?:of|for)?\s*(\d+)/))) return m[1] + " in hexadecimal is " + (+m[1]).toString(16).toUpperCase();
      if ((m = t.match(/(?:decimal of|convert)\s*([01]{2,})\s*(?:binary|from binary|to decimal)/)) || (m = t.match(/binary\s*([01]{2,})\s*to decimal/))) return m[1] + " in decimal is " + parseInt(m[1], 2);
      if ((m = t.match(/(\d+(?:\.\d+)?)\s*(?:tip|gst|tax|vat)\s*(?:on)?\s*(\d+(?:\.\d+)?)/))) return m[1] + "% on " + m[2] + " is " + fmt(m[1] * m[2] / 100) + ", total " + fmt(+m[2] * (1 + m[1] / 100));
      if ((m = t.match(/simple interest.*?(\d+(?:\.\d+)?).*?(\d+(?:\.\d+)?)\s*%?.*?(\d+(?:\.\d+)?)/))) return "Simple interest = P x R x T / 100 = " + fmt(m[1] * m[2] * m[3] / 100) + " (principal " + m[1] + ", rate " + m[2] + "%, time " + m[3] + " years).";
      if ((m = t.match(/(?:area of (?:a )?circle|circle area).*?(\d+(?:\.\d+)?)/))) return "Area of a circle with radius " + m[1] + " = " + fmt(Math.PI * m[1] * m[1]);
      if ((m = t.match(/(?:area of (?:a )?(?:rectangle)).*?(\d+(?:\.\d+)?).*?(\d+(?:\.\d+)?)/))) return "Area = " + fmt(m[1] * m[2]);
      if ((m = t.match(/(?:area of (?:a )?triangle).*?(\d+(?:\.\d+)?).*?(\d+(?:\.\d+)?)/))) return "Area = 1/2 x base x height = " + fmt(m[1] * m[2] / 2);
      const cv = convert(t); if (cv) return cv;
      if (/^(solve|find x)|x.*=|=.*x/.test(t) && /=/.test(t)) { try { const r = solveEq(t); if (r) return r; } catch (e) {} }
      const ex = t.replace(/^(what(?:'s| is)|calculate|calc|compute|evaluate|solve|find|simplify|how much is|whats)\s*/, "").replace(/\s*(=|equals)\s*\??$/, "").trim();
      if (ex && /\d/.test(ex) && /[+\-*/^%!\u00d7\u00f7]|\bx\b|sqrt|sin|cos|tan|log|ln\b|\bpi\b|abs|round|floor|ceil|exp/.test(ex) && /^[\d\s+\-*/^%!().,\u00d7\u00f7a-z]+$/.test(ex)) { try { const v = evalExpr(ex); if (isFinite(v)) return ex + " = " + fmt(v); } catch (e) {} }
      return null;
    };

    // ---- State: name, quiz, riddle, game ----
    let userName = ""; try { userName = localStorage.getItem("aura-name") || ""; } catch (e) {}
    let quiz = null, riddle = null, lastJoke = false;
    const MORE = ["Another joke", "Fun fact", "Quiz me", "Riddle"];
    const quizAsk = () => { const q = quiz.qs[quiz.i]; return { t: "Question " + (quiz.i + 1) + " of " + quiz.qs.length + ": " + q[0] + "\n" + q[1].map((o, k) => "ABCD"[k] + ") " + o).join("\n"), n: ["A", "B", "C", "D", "Stop quiz"] }; };
    const SECT = { projects: "#work", project: "#work", work: "#work", "global work": "#global", global: "#global", map: "#global", experience: "#path", path: "#path", skills: "#skills", contact: "#contact", about: "#story", story: "#story", aura: "#aura", research: "#research", publications: "#research", paper: "#research", articles: "#research", home: "#hero", top: "#hero", hero: "#hero" };
    const BTN = (id) => { const b = document.getElementById(id); if (b) b.click(); return b; };
    const ext = (raw, q) => {
      const t = raw.toLowerCase().trim();
      let m;
      // quiz in progress
      if (quiz) {
        if (/^(stop|quit|exit|end)( quiz)?$/.test(t) || /stop quiz/.test(t)) { const s = quiz.s, n = quiz.i; quiz = null; return { t: "Quiz stopped. You scored " + s + " out of " + n + " so far. Come back any time.", n: MORE }; }
        const cur = quiz.qs[quiz.i]; let pick = -1;
        const lm = t.match(/^(?:option\s*)?([a-d])\)?\.?$/); if (lm) pick = "abcd".indexOf(lm[1]); else cur[1].forEach((o, k) => { if (t === o.toLowerCase()) pick = k; });
        if (pick < 0) return { t: "Please answer with A, B, C or D (or type stop quiz).", n: ["A", "B", "C", "D", "Stop quiz"] };
        const ok = pick === cur[2]; if (ok) quiz.s++; const pre = ok ? "Correct! " : "Not quite. The answer is " + "ABCD"[cur[2]] + ") " + cur[1][cur[2]] + ". "; quiz.i++;
        if (quiz.i >= quiz.qs.length) { const s = quiz.s, n = quiz.qs.length; quiz = null; return { t: pre + "\nQuiz complete! You scored " + s + " out of " + n + ". " + (s === n ? "Perfect score!" : s >= n / 2 ? "Nicely done." : "Keep practising, then try again."), n: ["Quiz me", "Another joke", "Fun fact"] }; }
        const a = quizAsk(); a.t = pre + "\n" + a.t; return a;
      }
      // riddle answer
      if (riddle) {
        if (/^(i give up|give up|answer|reveal|show answer|tell me)$/.test(t)) { const a = riddle[2]; riddle = null; return { t: "The answer: " + a, n: ["Another riddle", "Another joke", "Fun fact"] }; }
        if (t.indexOf(riddle[1]) >= 0) { riddle = null; return { t: "Correct! Nicely solved.", n: ["Another riddle", "Another joke", "Quiz me"] }; }
        if (!/riddle|joke|quiz|fun fact|math|\d/.test(t) && t.split(" ").length < 5) return { t: "Not quite. Try again, or type \"give up\" to see the answer.", n: ["Give up"] };
        riddle = null;
      }
      if ((m = t.match(/\bmy name is ([a-z][a-z' -]{0,20})$/)) || (m = t.match(/^(?:i am|i'm|call me)\s+([a-z][a-z' -]{0,20})$/))) { userName = m[1].trim().replace(/\b\w/g, (c) => c.toUpperCase()); try { localStorage.setItem("aura-name", userName); } catch (e) {} return { t: "Nice to meet you, " + userName + "! I'll remember your name on this device.", n: DEFAULT }; }
      if (/\b(what('s| is) my name|do you know my name|who am i)\b/.test(t)) return { t: userName ? "Your name is " + userName + "." : "I don't know yet. Tell me with: my name is ...", n: DEFAULT };
      if (/\b(forget (my name|me)|reset memory|forget everything)\b/.test(t)) { userName = ""; learned = []; try { localStorage.removeItem("aura-name"); localStorage.removeItem("aura-learned"); } catch (e) {} return { t: "Done. I've cleared everything I remembered on this device.", n: DEFAULT }; }
      // jokes, facts, quotes, riddles, quiz
      if (/\b(joke|jokes|make me laugh|funny|another one|one more|next one|haha|lol)\b/.test(t) && !/\b(riddle|fact|quote)\b/.test(t)) { if (/\b(another one|one more|next one)\b/.test(t) && !lastJoke) { /* fall through to generic */ } else { lastJoke = true; return { t: nextJoke(), n: ["Another joke", "Fun fact", "Riddle", "Quiz me"] }; } }
      lastJoke = false;
      if (/\bfun fact|random fact|tell me a fact|did you know|interesting fact|another fact\b/.test(t)) return { t: pickR(FACTS), n: ["Another fun fact", "Another joke", "Quiz me"] };
      if (/\bquote|inspire me|inspiration|motivat/.test(t)) return { t: pickR(QUOTES), n: ["Another quote", "Another joke", "Fun fact"] };
      if (/\briddle/.test(t)) { riddle = pickR(RIDDLES); return { t: riddle[0], n: ["Give up"] }; }
      if (/\b(quiz|trivia|test me)\b/.test(t)) { quiz = { qs: shuffle(QUIZ).slice(0, 5), i: 0, s: 0 }; const a = quizAsk(); a.t = "Let's play! Five questions.\n" + a.t; return a; }
      // games and randomness
      if (/\b(flip|toss)\b.*\bcoin\b|\bcoin (flip|toss)\b|\bheads or tails\b/.test(t)) return { t: "I flipped a coin: " + (Math.random() < 0.5 ? "Heads." : "Tails."), n: ["Flip again", "Roll a dice", "Another joke"] };
      if ((m = t.match(/\b(?:roll|throw)\b.*\b(?:a |an )?(?:dice|die)\b(?:.*?(\d+) sided)?/)) || /\bdice roll\b/.test(t)) { const s = m && m[1] ? +m[1] : 6; return { t: "I rolled a " + s + "-sided dice: " + (1 + Math.floor(Math.random() * s)) + ".", n: ["Roll again", "Flip a coin", "Another joke"] }; }
      if ((m = t.match(/random number(?:.*?(?:between|from)\s*(-?\d+)\s*(?:and|to|-)\s*(-?\d+))?/)) || (m = t.match(/pick a number(?:.*?(?:between|from)\s*(-?\d+)\s*(?:and|to|-)\s*(-?\d+))?/))) { let a = m[1] !== undefined ? +m[1] : 1, b = m[2] !== undefined ? +m[2] : 100; if (a > b) [a, b] = [b, a]; return { t: "Your random number between " + a + " and " + b + " is " + (a + Math.floor(Math.random() * (b - a + 1))) + ".", n: ["Another number", "Roll a dice", "Flip a coin"] }; }
      if (/\b(magic 8|8 ball|eight ball|should i|will i|am i going to)\b/.test(t)) return { t: pickR(["It is certain.", "Without a doubt.", "Yes, definitely.", "Most likely.", "Ask again later.", "Cannot predict now.", "Don't count on it.", "My sources say no.", "Very doubtful.", "Signs point to yes."]), n: ["Ask again", "Another joke", "Fun fact"] };
      if (/\b(rock paper scissors|rps)\b/.test(t) && !/^(rock|paper|scissors)$/.test(t)) return { t: "Let's play! Type rock, paper or scissors.", n: ["Rock", "Paper", "Scissors"] };
      if (/^(rock|paper|scissors)$/.test(t)) { const mine = pickR(["rock", "paper", "scissors"]), beats = { rock: "scissors", paper: "rock", scissors: "paper" }; return { t: "I chose " + mine + ". " + (mine === t ? "It's a draw!" : beats[t] === mine ? "You win!" : "I win!"), n: ["Rock", "Paper", "Scissors"] }; }
      // text tools
      if ((m = raw.match(/^(?:reverse|backwards)\s*(?:the (?:word|text|string))?[: ]+(.+)$/i))) return { t: m[1].split("").reverse().join(""), n: DEFAULT };
      if ((m = raw.match(/^(uppercase|upper case|lowercase|lower case|capitalise|capitalize)[: ]+(.+)$/i))) { const k = m[1].toLowerCase(), s = m[2]; return { t: /^upper/.test(k) ? s.toUpperCase() : /^lower/.test(k) ? s.toLowerCase() : s.replace(/\b\w/g, (c) => c.toUpperCase()), n: DEFAULT }; }
      if ((m = raw.match(/^(?:is\s+)?(.+?)\s+(?:a )?palindrome\??$/i))) { const s = m[1].toLowerCase().replace(/[^a-z0-9]/g, ""); if (s) return { t: "\"" + m[1] + "\" " + (s === s.split("").reverse().join("") ? "is" : "is not") + " a palindrome.", n: DEFAULT }; }
      if ((m = raw.match(/^count (words|letters|characters|vowels)(?: in)?[: ]+(.+)$/i))) { const s = m[2], k = m[1].toLowerCase(); return { t: k === "words" ? s.trim().split(/\s+/).length + " words." : k === "vowels" ? (s.match(/[aeiou]/gi) || []).length + " vowels." : k === "letters" ? (s.match(/[a-z]/gi) || []).length + " letters." : s.length + " characters.", n: DEFAULT }; }
      // dates and time
      if (/\b(days? (until|till|to|left)|countdown)\b/.test(t)) {
        const now = new Date(), y = now.getFullYear(), D = (mo, d) => { let x = new Date(y, mo, d); if (x < new Date(y, now.getMonth(), now.getDate())) x = new Date(y + 1, mo, d); return x; };
        const ev = /christmas/.test(t) ? ["Christmas", D(11, 25)] : /new year/.test(t) ? ["New Year", new Date(y + 1, 0, 1)] : /independence/.test(t) ? ["Independence Day", D(7, 15)] : /republic/.test(t) ? ["Republic Day", D(0, 26)] : /valentine/.test(t) ? ["Valentine's Day", D(1, 14)] : /gandhi|2 october/.test(t) ? ["Gandhi Jayanti", D(9, 2)] : null;
        if (ev) { const d = Math.ceil((ev[1] - new Date(y, now.getMonth(), now.getDate())) / 864e5); return { t: d === 0 ? "It's " + ev[0] + " today!" : d + " day" + (d === 1 ? "" : "s") + " until " + ev[0] + ".", n: DEFAULT }; }
      }
      if ((m = t.match(/what day (?:is|was|will be)\s*(?:it on)?\s*(.+)$/)) && !/today|tomorrow/.test(m[1])) { const d = new Date(m[1].replace(/(\d+)(st|nd|rd|th)/, "$1")); if (!isNaN(d)) return { t: d.toLocaleDateString([], { day: "numeric", month: "long", year: "numeric" }) + " is a " + d.toLocaleDateString([], { weekday: "long" }) + ".", n: DEFAULT }; }
      if (/\btomorrow\b/.test(t) && /\b(date|day|what)\b/.test(t)) { const d = new Date(Date.now() + 864e5); return { t: "Tomorrow is " + d.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + ".", n: DEFAULT }; }
      if (/\b(what('s| is) the (day|month|year)|which (day|month|year)|current (day|month|year))\b/.test(t)) { const d = new Date(); return { t: "It's " + (/year/.test(t) ? d.getFullYear() : /month/.test(t) ? d.toLocaleDateString([], { month: "long" }) : d.toLocaleDateString([], { weekday: "long" })) + ".", n: DEFAULT }; }
      if (/\b(good )?(morning|afternoon|evening|night)\b/.test(t) && t.split(" ").length < 4 && /^(good|gm|gn)/.test(t)) { const h = new Date().getHours(); return { t: (h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening") + (userName ? ", " + userName : "") + "! How can I help?", n: DEFAULT }; }
      // timers
      if ((m = t.match(/(?:set|start)?\s*(?:a )?(?:timer|reminder|alarm)\s*(?:for|in)?\s*(\d+(?:\.\d+)?)\s*(second|sec|s|minute|min|m|hour|hr|h)/)) || (m = t.match(/remind me in\s*(\d+(?:\.\d+)?)\s*(second|sec|s|minute|min|m|hour|hr|h)/))) {
        const v = +m[1], u = m[2][0], ms = v * (u === "h" ? 3600 : u === "m" ? 60 : 1) * 1000;
        if (ms > 3600e3 * 2) return { t: "I can only keep timers up to 2 hours, and only while this page stays open.", n: DEFAULT };
        const nm = m[2][0] === "h" ? "hour" : m[2][0] === "m" ? "minute" : "second";
        return { t: "Timer set for " + v + " " + nm + (v === 1 ? "" : "s") + ". I'll tell you when it's done, as long as this page stays open.", n: DEFAULT, run: () => setTimeout(() => { add("fri-b", "Time's up! Your " + v + " " + nm + (v === 1 ? "" : "s") + " timer has finished."); setPose("wave", 2400); if (!open) { nudge.textContent = "Your timer is done!"; nudge.classList.add("on"); setTimeout(() => { nudge.classList.remove("on"); nudge.textContent = "Hi, I'm Aura, Abhav's personal AI assistant!"; }, 6000); } down(); }, ms) };
      }
      // site controls
      if (/\b(3 ?d|fly ?through|tunnel)\b/.test(t)) { const b3 = document.getElementById("d3"); if (!b3 || b3.style.display === "none") return { t: "3D mode isn't available here (it is turned off when reduced motion is on).", n: DEFAULT }; const want = /\b(off|disable|exit|stop|normal)\b/.test(t) ? false : true; set3d(want); return { t: want ? "3D mode is on. Scroll to fly through the page." : "3D mode is off.", n: DEFAULT }; }
      if (/\b(dark mode|go dark|night mode|light mode|go light|day mode|switch theme|toggle theme|change theme)\b/.test(t)) { const dk = document.documentElement.getAttribute("data-th") === "dark", want = /dark|night/.test(t) ? true : /light|day/.test(t) ? false : !dk; if (want !== dk) BTN("thm"); return { t: want ? "Dark mode is on." : "Light mode is on.", n: DEFAULT }; }
      if (/\b(sound|music|audio)\b/.test(t) && /\b(on|off|toggle|play|stop|mute|unmute|enable|disable)\b/.test(t)) { const s = document.getElementById("snd"), on = s && s.getAttribute("aria-pressed") === "true", want = /\b(off|stop|mute|disable)\b/.test(t) && !/unmute/.test(t) ? false : /\b(on|play|unmute|enable)\b/.test(t) ? true : !on; if (s && want !== on) s.click(); return { t: want ? "Sound is on." : "Sound is off.", n: DEFAULT }; }
      if (/\b(scroll (to )?(the )?top|back to top|go to top|take me (to the )?top)\b/.test(t)) { goHash("#hero") || scrollTo({ top: 0, behavior: "smooth" }); return { t: "Taking you back to the top.", n: DEFAULT }; }
      if ((m = t.match(/\b(?:go to|take me to|show me|open|jump to|scroll to|navigate to)\s+(?:the\s+)?(?:abhav'?s?\s+)?([a-z ]+?)(?: section| page)?$/)) && SECT[m[1].trim()]) { const id = SECT[m[1].trim()]; return { t: "Taking you to " + m[1].trim() + ".", b: [B("Go there", id)], n: DEFAULT, run: () => setTimeout(() => { if (matchMedia("(max-width:720px)").matches) toggle(false); goHash(id); }, 500) }; }
      if ((m = t.match(/\b(?:open|show|link to|take me to)\s+(?:his |abhav'?s? )?(linkedin|github|instagram|medium|whatsapp|email)\b/))) { const L = { linkedin: "https://www.linkedin.com/in/abhavnair", github: "https://github.com/abhavnair", instagram: "https://instagram.com/abhavnair", medium: "https://medium.com/@abhavnairofficial", whatsapp: "https://api.whatsapp.com/send/?phone=919074044693&text=Hi+Abhav%2C+Let%E2%80%99s+Connect%21&type=phone_number&app_absent=0", email: MAIL }; return { t: "Here's the " + m[1] + " link.", b: [U("Open " + m[1], L[m[1]])], n: DEFAULT }; }
      if (/\b(whatsapp|message abhav|dm abhav|talk to abhav|chat with abhav|connect with abhav)\b/.test(t)) return { t: "You can message Abhav directly on WhatsApp.", b: [U("Open WhatsApp", "https://api.whatsapp.com/send/?phone=919074044693&text=Hi+Abhav%2C+Let%E2%80%99s+Connect%21&type=phone_number&app_absent=0")], n: DEFAULT };
      if (/\b(project )?anchor\b|\bimpact challenge\b|\bconnected\b/.test(t) && /anchor|connected|impact/.test(t)) return { t: "Project ANCHOR is a volunteer-retention strategy built for ConnectEd at the HPAIR Harvard Youth Leadership Summit 2026. Its core idea, the Anchor Fellowship, turns a pause into a role change instead of an exit, with Anchor Pairs, trigger-based interventions, an Impact Passport, Anchor Buddy and a Co-Pilot Track, all within a $0 budget.", b: [B("See project", "#work"), U("View strategy", "Project-ANCHOR.pdf")], n: DEFAULT };
      // help, small talk, utilities
      if (/^(help|commands|menu|what can i ask|features|abilities|capabilities)\??$/.test(t) || /\b(what (all )?(can|could|do) you (do|know|offer|help)|what are you (capable|able)|your (features|commands|abilities|capabilities|skills|powers)|list (all )?(your |the )?(features|commands|abilities|capabilities)|everything you can do|how can you help|what (can|should) i (ask|say|type))\b/.test(t)) return { t: "Here is everything I can do:\n\nABOUT ABHAV\n- His projects (Project ANCHOR, Flux Dock, Wireless Power Transfer, Nanorobotics, EcoCollect, Hosp-Ease, The Web Scraper)\n- Experience, MUN chairing, global work, skills, education and Harvard\n- How to contact him, and open his LinkedIn, GitHub, Instagram, Medium, email or WhatsApp\n\nMATHS\n- Arithmetic with brackets, powers, percentages, roots, factorials and trig\n- Percent of, percent change, GCD, LCM, primes, average, median, Fibonacci\n- Equations: solve x + 5 = 12, solve x^2 - 5x + 6 = 0\n- Binary and hex, tips and GST, simple interest, areas\n- Unit conversions: km, miles, kg, lb, metres, feet, litres, gallons, Celsius, Fahrenheit\n\nFUN\n- 30 jokes, riddles, fun facts and quotes\n- A 5-question quiz with scoring\n- Rock paper scissors, coin flip, dice, random numbers, magic 8-ball\n\nKNOWLEDGE\n- AI, LLMs, machine learning, neural networks, cloud, IoT, blockchain, cybersecurity\n- Coding: Python, JavaScript, HTML, CSS, Git, APIs\n- Electronics: ESP32, MOSFETs, power electronics, wireless charging, EVs, solar\n- ESG, sustainability, SDGs, net zero, CSR, climate and the circular economy\n- Science, geography, about 50 capitals, India, Kerala and Onam\n- Study tips, productivity, public speaking and healthy habits\n\nTOOLS\n- Timers (set a timer for 30 seconds)\n- Today's date and time, countdowns (days until Christmas), what day any date falls on\n- Text tools: reverse, uppercase, lowercase, palindromes, word and letter counts\n\nCONTROL THE SITE\n- Dark or light mode, sound on or off, 3D mode on or off\n- Jump to any section (go to projects), or scroll to the top\n\nMEMORY\n- Remember your name, learn answers you teach her (teach: question = answer), or forget it all\n\nOTHER\n- Small talk, greetings by time of day, up-arrow to bring back earlier questions\n- I fly around the page every 10 seconds and wave. Click me to chat.\n\nI answer from this portfolio first and use Gemini when needed. Teach me anything I'm missing.", b: [B("Meet Aura", "#aura")], n: ["Tell me a joke", "Quiz me", "Solve x + 5 = 12", "Set a timer for 30 seconds"] };
      if (/\b(i'?m bored|im bored|bored)\b/.test(t)) return { t: "Let's fix that! I can tell you a joke, quiz you, play rock-paper-scissors or share a riddle. What sounds good?", n: ["Tell me a joke", "Quiz me", "Riddle", "Rock paper scissors"] };
      if (/\b(clear|reset) (the )?chat\b|\bclear screen\b/.test(t)) return { clearChat: true };
      if (/\b(who (made|built|created|designed) you|your (creator|developer|maker))\b/.test(t)) return { t: "Abhav Rajit Nair built me and this website. I'm his personal AI assistant, written in plain JavaScript and living in your browser.", n: DEFAULT };
      if (/\b(i love you|love you|you'?re (great|amazing|awesome|cute|smart)|good bot|well done)\b/.test(t)) return { t: "Aww, thank you! That made my antenna glow.", n: DEFAULT };
      if (/\b(are you (real|alive|human|sentient)|do you (have )?feelings)\b/.test(t)) return { t: "I'm an AI assistant, so I don't have feelings, but I do try my best to be helpful.", n: DEFAULT };
      if (/\b(how old are you|your age|when were you (made|born|created))\b/.test(t)) return { t: "I was born the day Abhav published this site, so I'm quite new.", n: DEFAULT };
      if (/\b(where do you live|where are you from)\b/.test(t)) return { t: "I live in the bottom-left corner of this website, and I fly around now and then.", n: DEFAULT };
      if (/\bsing\b/.test(t)) return { t: "La la la, beep boop bop. I'm better at facts than music.", n: DEFAULT };
      if (/\b(language|languages) (do you|can you)\b/.test(t)) return { t: "I answer in English. Abhav speaks English, Malayalam, German, French, Spanish and some Arabic.", n: DEFAULT };
      if (/\b(translate|how do you say)\b.*\b(hello|hi)\b/.test(t)) return { t: "Hello in other languages: Hola (Spanish), Bonjour (French), Hallo (German), Namaste (Hindi), Namaskaram (Malayalam), Marhaba (Arabic).", n: DEFAULT };
      if (/\b(thank you|thanks|thx)\b/.test(t)) return { t: pickR(["You're welcome!", "Happy to help!", "Anytime!"]) + (userName ? " " + userName + "," : "") + " ask me anything else.", n: DEFAULT };
      if ((m = t.match(/capital (?:city )?of (?:the )?([a-z ]+?)\??$/))) { const c = CAP[m[1].trim()]; return c ? { t: "The capital of " + m[1].trim().replace(/\b\w/g, (x) => x.toUpperCase()) + " is " + c + ".", n: DEFAULT } : { t: "I don't have that capital yet. You can teach me: teach: capital of " + m[1].trim() + " = ...", n: DEFAULT }; }
      if (/\/\s*0(?![.\d])/.test(t) && /\d/.test(t) && !/[a-wyz]{3,}/.test(t.replace(/what|is/g,""))) return { t: "That would be dividing by zero, which is undefined.", n: DEFAULT };
      const mr = maths(raw, q); if (mr) return { t: mr, n: ["Solve x^2 - 5x + 6 = 0", "15% of 240", "10 km to miles", "Tell me a joke"] };
      return null;
    };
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
      const ex2 = ext(raw, q); if (ex2) return ex2;
      const da = dateAns(q); if (da) return { t: da, n: DEFAULT };
      KB.forEach((it, ix) => { if (ix < PERSONAL && !gate(q, ix)) return; let s = 0; it.k.forEach((re) => { const m = q.match(re); if (m) s += m[0].trim().length + 2; }); if (s > bs) { bs = s; best = it; } });
      return best || FALLBACK;
    };
    const down = () => { msgs.scrollTop = msgs.scrollHeight; };
    const add = (cls, text) => { const d = document.createElement("div"); d.className = cls; if (text) d.textContent = text; msgs.appendChild(d); down(); return d; };
    const setChips = (list) => {
      chipsEl.innerHTML = "";
      list.forEach((t) => { const c = document.createElement("button"); c.type = "button"; c.textContent = t; c.addEventListener("click", () => ask(t)); chipsEl.appendChild(c); });
    };
    const safeWebLink = (value) => {
      if (typeof value !== "string" || !/^https?:\/\//i.test(value) || /[\s\\\u0000-\u001f\u007f]/.test(value)) return null;
      try {
        const url = new URL(value);
        return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password ? url.href : null;
      } catch { return null; }
    };
    const say = (a) => {
      const d = add("fri-b", a.t);
      if (a.b && a.b.length) {
        const r = document.createElement("div"); r.className = "fri-act";
        a.b.forEach((x) => {
          const l = document.createElement("a"); l.textContent = x.t;
          if (x.h) { if (typeof x.h !== "string" || !x.h.startsWith("#")) return; l.href = x.h; l.addEventListener("click", (e) => { e.preventDefault(); if (matchMedia("(max-width:720px)").matches) toggle(false); goHash(x.h); }); }
          else if (x.u === MAIL) l.href = MAIL;
          else if (x.u === "Project-ANCHOR.pdf") l.href = "Project-ANCHOR.pdf";
          else {
            const url = safeWebLink(x.u);
            if (!url) return;
            l.href = url; l.target = "_blank"; l.rel = "noopener";
          }
          r.appendChild(l);
        });
        d.appendChild(r);
      }
      setChips(a.n || DEFAULT); down();
      if (d.offsetHeight > msgs.clientHeight - 20) msgs.scrollTop = Math.max(0, d.offsetTop - msgs.offsetTop - 8);
    };
    // Replacing the history invalidates pending replies without resetting the request limit.
    function clearChat() {
      aiHist.length = 0;
      aiHist = [];
      cloudApproved = false;
      hist.length = 0; hp = 0; inp.value = "";
      activeRequest?.abort();
      busy = false;
      msgs.querySelectorAll(".fri-u,.fri-b").forEach(node => node.remove());
      form.dispatchEvent(new Event("aura:cleared"));
      say({ t: "Chat cleared.", n: DEFAULT });
    }
    function ask(text) {
      text = (text || "").trim().slice(0, 120);
      if (/^(?:(?:clear|reset) (?:the )?chat|clear screen)[.!?]*$/i.test(text)) return clearChat();
      if (!text || busy) return;
      const session = aiHist;
      busy = true; add("fri-u", text); chipsEl.innerHTML = ""; setPose("think");
      const ty = add("fri-b fri-ty"); ty.innerHTML = "<i></i><i></i><i></i>";
      const a = reply(text);
      if (a.clearChat) return clearChat();
      const go = (r, ms) => setTimeout(() => { if (session !== aiHist) return; ty.remove(); setPose("talk", Math.min(2400, 600 + r.t.length * 12)); say(r); busy = false; if (r.run) r.run(); }, ms);
      if ((a === FALLBACK || /^I don't know that one yet/.test(a.t)) && window.__auraSmart) window.__auraSmart(text).then((r) => go(r || a, 60), () => go(a, 60));
      else go(a, rm ? 100 : 650);
    }
    function toggle(v) {
      open = v === undefined ? !open : v;
      panel.classList.toggle("open", open); back.classList.toggle("on", open); if (open && window.__auraWarm) window.__auraWarm(); panel.setAttribute("aria-hidden", !open); btn.setAttribute("aria-expanded", open);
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
      if (rm || open || busy || tripOn || document.hidden || document.body.classList.contains("ap-tour") || document.body.classList.contains("ap-game") || document.body.classList.contains("loading") || document.body.classList.contains("menu")) return;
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
    // Spotlight-style: the panel lives on <body> (so flying never moves it), with a soft backdrop and an "esc" button inside the input bar
    const back = document.createElement("div"); back.id = "fribackdrop"; document.body.appendChild(back); document.body.appendChild(panel);
    back.addEventListener("pointerdown", () => { toggle(false); });
    const xb = $(".fri-x"); xb.textContent = "esc"; xb.setAttribute("aria-label", "Close chat"); form.appendChild(xb);
    xb.addEventListener("click", () => { toggle(false); btn.focus(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && open) { toggle(false); btn.focus(); } });
    const hist = []; let hp = 0;
    form.addEventListener("submit", (e) => { e.preventDefault(); const v = inp.value; inp.value = ""; if (v.trim()) { hist.push(v); hp = hist.length; } ask(v); });
    inp.addEventListener("keydown", (e) => { if (e.key === "ArrowUp" && hist.length) { e.preventDefault(); hp = Math.max(0, hp - 1); inp.value = hist[hp]; } else if (e.key === "ArrowDown" && hist.length) { e.preventDefault(); hp = Math.min(hist.length, hp + 1); inp.value = hist[hp] || ""; } });

    // ===== Aura smart brain: stage 1 = in-browser semantic search of this page, stage 2 = Gemini through your free Cloudflare Worker =====
    const AI_URL = window.AURA_AI_URL || "https://aura-ai.abhavnairofficial.workers.dev";
    const AI_ON = /^https:\/\//.test(AI_URL);
    const EMB_LIB = "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2", EMB_MODEL = "Xenova/all-MiniLM-L6-v2";
    const DIRECT = 0.7, MINSIM = 0.42; // similarity: answer straight from the page above DIRECT, use AI between MINSIM and DIRECT
    let chunks = null, vecs = null, embedder = null, embState = "idle", loadP = null, aiCalls = 0; let aiHist = [], activeRequest = null, cloudApproved = false;
    const cln = (s) => (s || "").replace(/\s+/g, " ").trim();
    const buildChunks = () => {
      const out = [], push = (id, title, text) => { text = cln(text); if (text.length > 25) out.push({ id, title: cln(title), text: text.slice(0, 520) }); };
      const w = document.getElementById("words"); if (w) push("story", "About Abhav", w.textContent);
      const sub = document.querySelector("#hero .sub"); if (sub) push("hero", "Abhav's role", sub.textContent);
      document.querySelectorAll("#numbers .stats li").forEach((li) => { const n = li.querySelector(".n"); push("numbers", "Abhav in numbers", (n ? Number(n.dataset.to).toLocaleString("en-US") + (n.dataset.s || "") + " " : "") + cln(li.querySelector(".l")?.textContent || li.textContent)); });
      document.querySelectorAll("#work .pc").forEach((pc) => { const t = cln(pc.querySelector("h3")?.textContent), sm = cln(pc.querySelector("small")?.textContent); pc.querySelectorAll("p,li").forEach((n) => { if (!n.closest(".pbtns")) push("work", t, t + (sm ? " (" + sm + ")" : "") + ": " + n.textContent); }); });
      document.querySelectorAll("#global .tl li").forEach((li) => { const t = cln(li.querySelector("h3")?.textContent); push(li.id || "global", t, cln(li.querySelector(".yr")?.textContent) + ": " + t + ". " + cln(li.querySelector("p")?.textContent)); });
      document.querySelectorAll("#path .plain li").forEach((li) => push("path", li.closest(".rv")?.querySelector("h3")?.textContent || "Experience", li.textContent));
      document.querySelectorAll("#skills .cols > div").forEach((d) => { const t = cln(d.querySelector("h3")?.textContent); push("skills", t, t + ": " + [...d.querySelectorAll(".chip")].map((c) => c.textContent).join(", ")); });
      push("research", "Research working paper", "Research working paper by Abhav, When Rules Answer Too Soon: Evaluating Retrieval and Cloud Escalation in a Browser-Based Assistant, about Aura, his hybrid AI portfolio assistant. Published on Zenodo with DOI 10.5281/zenodo.25568098. ORCID 0009-0006-5794-1145. He also writes articles on AI and ESG on Medium.");
      push("contact", "Contact", "Email abhavnairofficial@gmail.com. LinkedIn linkedin.com/in/abhavnair, GitHub github.com/abhavnair, Instagram @abhavnair, Medium @abhavnairofficial, ORCID 0009-0006-5794-1145. Based in Thiruvananthapuram, Kerala, India.");
      return out;
    };
    const STOPW = new Set("a an the is are was were of to in on at for and or with about what who how when where why does do did his he abhav me tell can you your it this that".split(" "));
    const toks = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOPW.has(w));
    const kwRank = (q, k) => { const qt = new Set(toks(q)); if (!qt.size) return []; return chunks.map((c) => { const ct = toks(c.title + " " + c.text); let s = 0; ct.forEach((w) => { if (qt.has(w)) s++; }); return { c, s: s / Math.sqrt(ct.length + 4) }; }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, k); };
    const embedOne = async (t) => { const o = await embedder(t, { pooling: "mean", normalize: true }); return Array.from(o.data); };
    const loadEmb = () => {
      if (embState === "ready") return Promise.resolve(true); if (loadP) return loadP; embState = "loading";
      loadP = (async () => {
        try {
          if (!chunks) chunks = buildChunks();
          if (window.__AURA_EMBED) embedder = window.__AURA_EMBED;
          else { const T = await import(EMB_LIB); if (T.env) T.env.allowLocalModels = false; embedder = await T.pipeline("feature-extraction", EMB_MODEL); }
          vecs = []; for (const c of chunks) vecs.push(await embedOne(c.title + ". " + c.text));
          embState = "ready"; return true;
        } catch (e) { embState = "failed"; return false; }
      })();
      return loadP;
    };
    const semRank = async (q, k) => { const qv = await embedOne(q); return vecs.map((v, i) => { let s = 0; for (let j = 0; j < v.length; j++) s += v[j] * qv[j]; return { c: chunks[i], s }; }).sort((a, b) => b.s - a.s).slice(0, k); };
    const askAI = async (q, ctx) => {
      if (aiCalls >= 25) return { limited: true }; aiCalls++;
      const ac = activeRequest = new AbortController(), to = setTimeout(() => ac.abort(), 14000);
      try {
        const r = await fetch(AI_URL, { method: "POST", headers: { "Content-Type": "application/json" }, signal: ac.signal, body: JSON.stringify({ question: q, context: ctx.map((c) => ({ t: c.title, x: c.text })), history: aiHist.slice(-3) }) });
        if (r.status === 429) return { limited: true }; if (!r.ok) return null;
        const j = await r.json(); return j && j.answer ? { text: String(j.answer), searched: !!j.searched, sources: Array.isArray(j.sources) ? j.sources.filter(x => x && typeof x.title === "string" && safeWebLink(x.url)).slice(0, 3) : [] } : null;
      } catch (e) { return null; } finally { clearTimeout(to); if (activeRequest === ac) activeRequest = null; }
    };
    const direct = (h) => ({ t: h.c.text, b: [B("See " + (h.c.title.length > 26 ? h.c.title.slice(0, 24) + "..." : h.c.title), "#" + h.c.id)], n: DEFAULT });
    window.__auraSmart = async (q) => {
      const session = aiHist;
      if (!chunks) chunks = buildChunks();
      const slow = setTimeout(() => { if (session === aiHist && embState === "loading") add("fri-b ap-sys", "Warming up my smarter brain. This only happens once."); }, 3500);
      const ok = await Promise.race([loadEmb(), new Promise((r) => setTimeout(() => r(false), 14000))]); clearTimeout(slow);
      const sem = ok && embState === "ready", hits = sem ? await semRank(q, 4) : kwRank(q, 4), top = hits[0], s = top ? top.s : 0;
      const strong = sem ? s >= DIRECT : false, usable = sem ? s >= MINSIM : s >= 0.25;
      if (session !== aiHist) return null;
      if (AI_ON && !strong) {
        // A previous notice or microphone permission is not consent for cloud processing.
        if (!cloudApproved) {
          let approved = false;
          try {
            approved = window.confirm(
              "Allow cloud assistance for this chat?\n\n" +
              "When needed, Aura sends your question, up to four portfolio excerpts and up to three recent AI exchanges to Google Gemini through Cloudflare. " +
              "Web searches may send your question to Tavily. Avoid sensitive information.\n\n" +
              "OK allows cloud requests until you clear chat or reload. Cancel skips this request."
            ) === true;
          } catch { /* Keep cloud requests disabled when the prompt is unavailable. */ }
          if (session !== aiHist) return null;
          if (!approved) {
            return usable ? direct(top) : { t: "I skipped the cloud request. I couldn't find a local answer.", n: DEFAULT };
          }
          cloudApproved = true;
        }
        const r = await askAI(q, s >= MINSIM ? hits.map((h) => h.c) : []);
        if (session !== aiHist) return null;
        if (r && r.text) { aiHist.push({ q, a: r.text.slice(0, 200) }); const src = (r.sources || []).map((x) => U(x.title.length > 28 ? x.title.slice(0, 26) + "..." : x.title, x.url)); const pg = top && s >= MINSIM ? [B("See " + (top.c.title.length > 26 ? top.c.title.slice(0, 24) + "..." : top.c.title), "#" + top.c.id)] : []; return { t: r.text + "\n\n(" + (r.searched ? "Answered with AI and a web search" : "Answered with AI") + ". Double-check anything important.)", b: [...src, ...pg].length ? [...src, ...pg] : undefined, n: DEFAULT }; }
        if (r && r.limited) return { t: "I'm getting a lot of questions right now. Please try again in a minute.", n: DEFAULT };
      }
      return usable ? direct(top) : null;
    };
    window.__auraWarm = () => { const c = navigator.connection; if (embState !== "idle" || (c && (c.saveData || /(^|-)2g|3g/.test(c.effectiveType || "")))) return; if (window.requestIdleCallback) requestIdleCallback(() => loadEmb(), { timeout: 1200 }); else setTimeout(loadEmb, 1200); };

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

    // Aura section: poster art (a copy of her), buttons and sample questions
    const art = $("#auart");
    if (art) {
      const c = btn.querySelector("svg").cloneNode(true);
      c.querySelectorAll("[id]").forEach((n) => { if (!/^fr(bd|sc|gl)$/.test(n.id)) n.removeAttribute("id"); });
      art.appendChild(c);
      const faceCopy = art.querySelector("svg .fri-float > g:last-child"); if (faceCopy) faceCopy.innerHTML = FACES.idle || "";
    }
    const openAsk = (q) => { if (away() || tripOn) { tripId++; flightId++; tripOn = false; fri.style.transform = "translate(0,0)"; curX = 0; curY = 0; } if (!open) toggle(true); if (q) setTimeout(() => ask(q), 450); };
    const ao = $("#auopen"); if (ao) ao.addEventListener("click", () => openAsk());
    const af = $("#aufly"); if (af) af.addEventListener("click", (e) => { e.preventDefault(); trip(); });
    $$("#auchips button").forEach((b) => b.addEventListener("click", () => openAsk(b.textContent)));
  }

  size(); update();
  addEventListener("load", () => { update(); });
  requestAnimationFrame(frame);
})();

/* Aura add-on. Load after script.js. Uses the existing page elements only. */
(() => {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const fri = $("#fri"); if (!fri) return;
  const btn = $("#fribtn"), panel = $("#fripanel"), msgs = $("#frimsgs"), chips = $("#frichips"), form = $("#friform"), inp = $("#friin"), face = $("#frface");
  const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const isOpen = () => panel.classList.contains("open");
  const openPanel = () => { if (!isOpen()) btn.click(); };
  const closePanel = () => { if (isOpen()) $(".fri-x").click(); };
  const send = (t) => { inp.value = t; form.requestSubmit(); };

  /* ---------- Beeps (follow the existing sound button) ---------- */
  let ac;
  const beep = (...notes) => {
    if ($("#snd")?.getAttribute("aria-pressed") !== "true") return;
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    notes.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.09;
      o.frequency.value = f; g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.13);
    });
  };
  let flying = false;
  new MutationObserver(() => { const f = fri.classList.contains("fri-fly"); if (flying && !f) beep(440, 330); flying = f; }).observe(fri, { attributes: true, attributeFilter: ["class"] });

  /* ---------- Emotions (drawn over her face, original untouched) ---------- */
  const NS = "http://www.w3.org/2000/svg", layer = () => document.createElementNS(NS, "g");
  const fx = layer(), hat = layer(); face.parentNode.append(fx, hat);
  const line = (d, w = 5) => `<path d="${d}" stroke="#8fc0ff" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const txt = (s) => `<text x="160" y="40" font-size="30" font-weight="700" fill="#8fc0ff">${s}</text>`;
  const FACE = {
    laugh: line("M72 86l18-6-18-8M128 86l-18-6 18-8") + '<path d="M84 96q16 26 32 0z" fill="#8fc0ff"/>',
    confused: '<circle cx="82" cy="82" r="11" fill="#8fc0ff"/><circle cx="118" cy="86" r="6" fill="#8fc0ff"/>' + line("M90 106q6-7 11 0t11 0", 3.5) + txt("?"),
    party: line("M72 86q10-14 20 0M108 86q10-14 20 0") + '<path d="M84 96q16 22 32 0z" fill="#8fc0ff"/>' + txt("★"),
    yawn: line("M72 82h20M108 82h20") + '<ellipse cx="100" cy="104" rx="10" ry="13" fill="#8fc0ff"/>',
    sleep: line("M72 86q10 8 20 0M108 86q10 8 20 0M94 105h12", 4) + txt("z"),
    wink: '<circle cx="82" cy="82" r="11" fill="#8fc0ff"/>' + line("M108 84q10-10 20 0") + line("M84 100q16 16 32 0", 4),
    wow: '<circle cx="82" cy="80" r="14" fill="none" stroke="#8fc0ff" stroke-width="4"/><circle cx="82" cy="80" r="6" fill="#8fc0ff"/><circle cx="118" cy="80" r="14" fill="none" stroke="#8fc0ff" stroke-width="4"/><circle cx="118" cy="80" r="6" fill="#8fc0ff"/><ellipse cx="100" cy="106" rx="8" ry="11" fill="#8fc0ff"/>' + txt("!"),
    love: ['82', '118'].map((x) => `<path d="M${x} 94C${+x - 20} 78 ${+x - 8} 66 ${x} 78 ${+x + 8} 66 ${+x + 20} 78 ${x} 94z" fill="#ff7aa8"/>`).join("") + line("M86 104q14 14 28 0", 4),
    cool: '<rect x="62" y="70" width="34" height="20" rx="7" fill="#8fc0ff"/><rect x="104" y="70" width="34" height="20" rx="7" fill="#8fc0ff"/><path d="M96 78h8" stroke="#8fc0ff" stroke-width="4"/>' + line("M86 106q14 8 30-4", 4),
    dizzy: [82, 118].map((x) => `<circle cx="${x}" cy="82" r="12" fill="none" stroke="#8fc0ff" stroke-width="3"/><circle cx="${x}" cy="82" r="5" fill="none" stroke="#8fc0ff" stroke-width="3"/>`).join("") + line("M82 106q6-8 12 0t12 0t12 0", 3.5) + txt("~"),
    shy: line("M72 86q10-9 20 0M108 86q10-9 20 0") + '<ellipse cx="70" cy="100" rx="9" ry="5" fill="#ff7aa8" opacity=".75"/><ellipse cx="130" cy="100" rx="9" ry="5" fill="#ff7aa8" opacity=".75"/>' + line("M94 106q6 4 12 0", 3.5),
    nervous: '<circle cx="82" cy="82" r="7" fill="#8fc0ff"/><circle cx="118" cy="82" r="7" fill="#8fc0ff"/>' + line("M84 106q8-6 16 0t16 0", 3.5) + '<path d="M146 62q6 10 0 14q-6-4 0-14z" fill="#8fc0ff"/>',
    happy: line("M72 86q10-12 20 0M108 86q10-12 20 0") + line("M82 100q18 20 36 0", 4)
  };
  let emoT;
  const emote = (n, ms = 2600) => {
    clearTimeout(emoT); fx.innerHTML = FACE[n] || ""; face.style.display = FACE[n] ? "none" : "";
    if (FACE[n] && ms) emoT = setTimeout(() => emote(), ms);
  };

  /* ---------- Outfits ---------- */
  const OUTFIT = {
    christmas: '<path d="M58 46Q92-12 152 30L142 50Z" fill="#d42a2a"/><rect x="52" y="40" width="96" height="14" rx="7" fill="#fff"/><circle cx="153" cy="32" r="10" fill="#fff"/>',
    diwali: [46, 73, 100, 127, 154].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 34 : 42}" r="6" fill="${i % 2 ? "#ff7a1a" : "#ffd23f"}"/>`).join("") + '<path d="M46 42L73 34 100 42 127 34 154 42" stroke="#ffd23f" fill="none"/>',
    onam: [52, 68, 84, 100, 116, 132, 148].map((x, i) => `<circle cx="${x}" cy="${44 - (i < 4 ? i : 6 - i) * 3}" r="9" fill="${["#ffb000", "#fff", "#ff6a00"][i % 3]}"/>`).join(""),
    none: ""
  };
  const season = () => { const d = new Date(), n = (d.getMonth() + 1) * 100 + d.getDate(); return n >= 1201 ? "christmas" : n >= 1020 && n <= 1115 ? "diwali" : n >= 815 && n <= 915 ? "onam" : "none"; };
  hat.innerHTML = OUTFIT[season()];

  /* ---------- Voice and microphone ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, synth = window.speechSynthesis || null;
  let voice = !!store("aura-voice"), spoken = false, rec = null, autoListen = true, misses = 0, heard = false;
  const lc = (s) => (s || "").toLowerCase().replace("_", "-");
  // Rank the voices this device offers and pick the most natural American woman. Never goes silent: falls back to any English voice, then to the browser default.
  const FEM = /(aria|jenny|michelle|ava|emma|samantha|allison|susan|victoria|zoe|joanna|salli|kendra|kimberly|ivy|nicole|zira|google us english|female|woman)/i;
  const MALE = /(guy|davis|tony|jason|brandon|eric|christopher|roger|steffan|david|mark|james|daniel|fred|alex|tom|aaron|male(?!\w)|man\b)/i;
  const score = (v) => {
    const n = v.name || "", l = lc(v.lang); let s = 0;
    if (l === "en-us") s += 60; else if (l.startsWith("en-")) s += 15; else if (l === "en") s += 10; else return -999;
    if (/natural|neural|online|premium|enhanced|siri/i.test(n)) s += 70;
    if (FEM.test(n)) s += 40; if (MALE.test(n) && !FEM.test(n)) s -= 80;
    if (/google us english/i.test(n)) s += 25;
    if (/^en-us-x-(sfg|iob|iog|tpc|tpf)/i.test(n) || /en-us-x-.*-network/i.test(n)) s += 20;
    if (/compact|eloquence|novelty|whisper|bad |good |bells|boing|bubbles|cellos|deranged|hysterical|organ|trinoids|zarvox|albert|junior|kathy|ralph|fred|superstar/i.test(n)) s -= 120;
    if (v.localService === false) s += 10;
    return s;
  };
  let voices = [];
  const loadVoices = () => { try { voices = synth ? synth.getVoices() : []; } catch (e) { voices = []; } };
  if (synth) { loadVoices(); synth.addEventListener?.("voiceschanged", loadVoices); }
  const bestVoice = () => { if (!voices.length) loadVoices(); return voices.map((v) => [score(v), v]).filter((x) => x[0] > 0).sort((a, b) => b[0] - a[0]).map((x) => x[1])[0] || null; };
  // Phones only allow speech after a tap: unlock once on the first touch or click so later replies can speak.
  let unlocked = false;
  const unlock = () => { if (unlocked || !synth) return; unlocked = true; try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; synth.speak(u); } catch (e) {} };
  ["pointerdown", "touchend", "click", "keydown"].forEach((ev) => addEventListener(ev, unlock, { once: false, passive: true, capture: true }));
  let spkId = 0;
  const speak = (t, done) => {
    const id = ++spkId; let finished = false; const fin = () => { if (finished) return; finished = true; if (id === spkId && done) done(); };
    if (!voice || !synth) return fin();
    try { synth.cancel(); } catch (e) {}
    const clean = t.replace(/\p{Extended_Pictographic}/gu, "").replace(/[*_`#>]/g, "").replace(/\s*\n+\s*/g, ". ").replace(/\s+/g, " ").replace(/\.\s*\./g, ".").trim();
    const parts = (clean.match(/[^.!?]+[.!?]*/g) || [clean]).map((s) => s.trim()).filter(Boolean);
    const chunks = []; let cur = "";
    parts.forEach((p) => { if ((cur + " " + p).length > 170 && cur) { chunks.push(cur); cur = p; } else cur = cur ? cur + " " + p : p; }); if (cur) chunks.push(cur);
    if (!chunks.length) return fin();
    const v = bestVoice(); let i = 0, guard;
    const next = () => {
      if (id !== spkId) return;
      if (i >= chunks.length) { clearTimeout(guard); return fin(); }
      const u = new SpeechSynthesisUtterance(chunks[i++]);
      if (v) u.voice = v; u.lang = v ? v.lang : "en-US"; u.rate = 0.97; u.pitch = 1.04; u.volume = 1;
      u.onend = next; u.onerror = next;
      clearTimeout(guard); guard = setTimeout(next, 9000 + chunks[i - 1].length * 90);
      try { synth.speak(u); } catch (e) { next(); }
    };
    beep(880, 1175); next();
    // some browsers stay paused after cancel(); make sure speech actually runs
    setTimeout(() => { try { if (synth.paused) synth.resume(); } catch (e) {} }, 200);
  };
  const stopAll = () => { spkId++; try { synth?.cancel(); } catch (e) {} };
  const endSpoken = (why) => { spoken = false; autoListen = true; misses = 0; try { sm.setAttribute("aria-pressed", false); } catch (e) {} if (why) post(why, [], true); };
  const voiceNotice = "Your browser may process audio online. Aura may send your transcript and recent chat context to Gemini and use web search. Avoid personal details. ";
  let micApproved = false;
  const cancelCapture = () => {
    const current = rec; rec = null;
    try { current?.abort(); } catch {}
    mic.setAttribute("aria-pressed", false);
  };
  form.addEventListener("aura:cleared", () => { cancelCapture(); stopAll(); });
  const listen = (auto) => {
    if (auto && (!spoken || !autoListen || !isOpen() || rec)) return;
    if (!SR) { if (auto) { autoListen = false; return; } return post("Your browser doesn't support voice input. Try Chrome, Edge or Safari. You can still type, and I can read replies aloud.", [], true); }
    if (rec) { try { rec.stop(); } catch (e) {} return; }
    if (!spoken && !micApproved) {
      if (!window.confirm(voiceNotice + "Enable the mic for this page? Review each transcript before sending.")) return;
      micApproved = true;
    }
    stopAll(); heard = false;
    let r; try { r = new SR(); } catch (e) { return; }
    rec = r; r.lang = /^en/i.test(navigator.language || "") ? navigator.language : "en-US"; r.interimResults = false; r.maxAlternatives = 1; r.continuous = false;
    const handsFree = spoken;
    r.onresult = (e) => {
      if (rec !== r || !isOpen()) return;
      heard = true; misses = 0;
      const transcript = e.results[0][0].transcript.trim();
      if (!transcript) return;
      if (handsFree && spoken && autoListen) send(transcript);
      else if (!handsFree) {
        const reviewed = window.prompt("Review or edit your message. OK sends it to Aura. Cancel discards it.", transcript);
        if (reviewed?.trim() && rec === r && isOpen()) send(reviewed.trim());
      }
    };
    r.onerror = (e) => {
      if (rec !== r) return;
      const code = e.error || "";
      if (code === "not-allowed" || code === "service-not-allowed" || code === "audio-capture") {
        autoListen = false; heard = true; // fatal: stop the loop
        post(code === "audio-capture" ? "I can't find a microphone. Check that one is connected, then tap Mic." : "Microphone access is blocked. Allow the microphone for this site in your browser settings, then tap Mic.", [], true);
        if (auto || spoken) endSpoken();
      } else if (code === "network") { autoListen = false; heard = true; post("Voice input needs an internet connection. You can type instead.", [], true); if (spoken) endSpoken(); }
    };
    r.onend = () => {
      if (rec !== r) return;
      rec = null; try { mic.setAttribute("aria-pressed", false); } catch (e) {}
      if (!heard && spoken) { misses++; if (misses >= 2) endSpoken("I didn't hear anything, so I turned spoken mode off. Tap Spoken mode to start again."); else if (autoListen && isOpen()) setTimeout(() => { if (spoken && !rec && isOpen()) listen(true); }, 600); }
    };
    try { mic.setAttribute("aria-pressed", true); r.start(); } catch (e) { rec = null; try { mic.setAttribute("aria-pressed", false); } catch (x) {} }
  };

  /* ---------- Chat helpers and toolbar ---------- */
  const bubble = (cls, t) => { const d = document.createElement("div"); d.className = cls; d.textContent = t; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; };
  const post = (t, opts = [], sys = false) => {
    bubble(sys ? "fri-b ap-sys" : "fri-b", t); chips.innerHTML = "";
    opts.forEach((o) => { const c = document.createElement("button"); c.type = "button"; c.textContent = o; c.onclick = () => send(o); chips.appendChild(c); });
  };
  const bar = document.createElement("div"); bar.className = "ap-bar"; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "Aura options"); panel.appendChild(bar);
  const tool = (label, fn, pressed) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; if (pressed !== undefined) b.setAttribute("aria-pressed", pressed); b.onclick = () => fn(b); bar.appendChild(b); return b; };
  const setVoice = (v) => { voice = v; store("aura-voice", v); vb.setAttribute("aria-pressed", v); if (!v) stopAll(); };
  const vb = tool("Voice", () => setVoice(!voice), voice);
  const mic = tool("Mic", () => { if (rec) { try { rec.stop(); } catch (e) {} } else { autoListen = true; listen(false); } }, false);
  const sm = tool("Spoken mode", (b) => {
    unlock();
    if (spoken) { endSpoken(); setVoice(false); cancelCapture(); stopAll(); return; }
    if (!window.confirm(voiceNotice + "Start hands-free mode? Aura will automatically listen after replies and send each transcript until you turn Spoken mode off.")) return;
    if (rec) cancelCapture();
    spoken = true; autoListen = true; misses = 0; b.setAttribute("aria-pressed", true); setVoice(true);
    if (!synth) { post("This browser can't speak replies, but you can still use the mic.", [], true); }
    speak("Spoken mode is on. Go ahead and ask me something.", () => { if (spoken && isOpen() && !rec) setTimeout(() => listen(true), 350); });
  }, false);
  const setBig = (v) => { panel.classList.toggle("ap-big", v); lt.setAttribute("aria-pressed", v); store("aura-big", v); };
  const lt = tool("Larger text", () => setBig(!panel.classList.contains("ap-big")), false);
  setBig(!!store("aura-big"));
  tool("Show me around", () => tour());
  tool("Games", () => send("games"));

  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => {
    if (!n.classList?.contains("fri-b") || n.classList.contains("fri-ty") || n.classList.contains("ap-sys")) return;
    const c = n.cloneNode(true); c.querySelector(".fri-act")?.remove(); const t = c.textContent;
    const asked = [...msgs.querySelectorAll(".fri-u")].pop()?.textContent || "";
    if (/Perfect score|You win|You got it/.test(t)) { emote("party", 4000); confetti(); }
    else if (/don't know that one/.test(t)) emote("confused");
    else if (/joke|funny|haha|lol/i.test(asked)) emote("laugh");
    speak(t, () => { if (spoken && autoListen && isOpen() && !rec) setTimeout(() => { if (spoken && autoListen && isOpen() && !rec) listen(true); }, 450); });
  }))).observe(msgs, { childList: true });

  /* ---------- Speech bubble beside her ---------- */
  const sayEl = document.createElement("div"); sayEl.className = "ap-say"; sayEl.setAttribute("role", "status"); sayEl.hidden = true; fri.appendChild(sayEl);
  let sayT;
  const say = (t, acts = [], ms = 7000) => {
    clearTimeout(sayT); sayEl.textContent = t; sayEl.hidden = false;
    acts.forEach(([l, fn]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = l; b.onclick = () => { sayEl.hidden = true; fn(); }; sayEl.appendChild(b); });
    if (ms) sayT = setTimeout(() => (sayEl.hidden = true), ms);
  };
  const flyTo = (x, y) => { fri.style.translate = `${x}px ${y}px`; sayEl.classList.toggle("flip", x > innerWidth / 2); };

  /* ---------- Guided tour: the full Aura experience ---------- */
  // Each stop: section id, how she flies in (mv), and what she says (text, emotion). Edit freely.
  const TOUR = [
    { id: "hero", mv: "zoomies", shout: "ZOOM ZOOM ZOOM!", lines: [["Ahem. Welcome aboard Flight Aura. Please keep your arms, legs and scroll wheel inside the page at all times.", "party"], ["I run on electricity and questionable confidence. Let's go!", "wink"]] },
    { id: "story", mv: "loop", shout: "Wheeeee!", lines: [["This is Abhav: engineering student, strategist and founder. Yes, all at once. I'm tired just reading it.", "wow"], ["He also designed a wireless charging dock. I still need a cable. We don't talk about it.", "cool"]] },
    { id: "numbers", mv: "dive", shout: "INCOMING!", lines: [["60+ Model UN conferences chaired. A record 380 delegates in a single UN committee. I get nervous when two people talk to me at once.", "nervous"], ["Over 10,000 students impacted. Honestly, I'm just here for the sparkles.", "love"]] },
    { id: "logos", mv: "backflip", shout: "Check this out!", lines: [["Associated with the UN, ISRO, UNESCO, the WHO and more. The name-dropping level here is expert.", "cool"]] },
    { id: "work", mv: "peek", shout: "Peekaboo!", lines: [["Projects! The first one is me. Yes, I'm a project. I'm trying not to make it weird.", "shy"], ["Then there's Project ANCHOR from the Harvard Youth Leadership Summit, and Flux Dock: a charging pad hidden under the surface that lifts up when a vehicle arrives. Peak engineering.", "wow"]] },
    { id: "global", mv: "orbit", shout: "Around the world!", lines: [["Global work: a Harvard summit delegate, a UN Millennium Fellow, ambassador roles and a Secretary-General job.", "wow"], ["There's a clickable map right here. Go on, click it. Nobody ever clicks the map.", "wink"]] },
    { id: "path", mv: "wobble", shout: "Whoa, so heavy!", lines: [["Practicums with TCS, Siemens Mobility, Mastercard, Deloitte and JPMorgan. This resume is heavy. I can barely fly straight.", "dizzy"], ["And an Electrical and Computer Engineering degree on top. Brains and wires.", "happy"]] },
    { id: "skills", mv: "upside", shout: "Upside down!", lines: [["Python, Power BI, Excel, ESG strategy, Responsible AI and Model UN procedure. Also Malayalam, German, French and Spanish.", "cool"], ["I speak fluent beep. It's less marketable.", "laugh"]] },
    { id: "aura", mv: "bounce", shout: "Boing boing!", lines: [["And this is my section. I'm not nervous. You're nervous.", "shy"], ["Read my case study. It has my best angles.", "love"]] },
    { id: "research", mv: "spin", shout: "Science!", lines: [["Abhav wrote a research paper about me. I'm basically famous. It's on Zenodo with a DOI and everything.", "wow"], ["And his Medium articles are in the 3D carousel. Swipe it. It's fun.", "party"]] },
    { id: "contact", mv: "finale", shout: "Grand finale!", lines: [["That's the tour! Email, LinkedIn, WhatsApp and more are right here. Say hi to Abhav.", "party"], ["Aura out. *drops mic*", "cool"]] }
  ];
  const tourBtn = document.getElementById("tourbtn");
  let run = 0, step = 0, anims = [], pos = [0, 0];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const maxX = () => Math.max(0, innerWidth - 96), maxY = () => Math.max(0, innerHeight - 150);
  const bx = (x) => Math.max(0, Math.min(maxX(), x)), by = (y) => Math.min(0, Math.max(-maxY(), y));
  const anim = (el, frames, opts) => { const a = el.animate(frames, opts); anims.push(a); return a.finished.catch(() => {}).then(() => { anims = anims.filter((x) => x !== a); }); };
  const T = (x, y) => `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  const flip = (x) => sayEl.classList.toggle("flip", x > innerWidth / 2);
  // glide the whole Aura (not the speech bubble's tilt) to a spot
  const glide = (x, y, ms = 1100, ease = "cubic-bezier(.5,0,.2,1)") => {
    const [px, py] = pos; fri.style.transition = "opacity .5s"; fri.style.translate = T(x, y); pos = [x, y]; flip(x);
    return rm ? Promise.resolve() : anim(fri, [{ translate: T(px, py) }, { translate: T(x, y) }], { duration: ms, easing: ease });
  };
  // a path made of waypoints, with a body tilt per waypoint
  const path = (pts, ms, ease = "ease-in-out") => {
    const [px, py] = pos, last = pts[pts.length - 1]; fri.style.transition = "opacity .5s"; fri.style.translate = T(last[0], last[1]); pos = [last[0], last[1]]; flip(last[0]);
    if (rm) return Promise.resolve();
    const fr = [{ translate: T(px, py) }, ...pts.map((p) => ({ translate: T(p[0], p[1]) }))];
    return anim(fri, fr.map((f, i) => ({ ...f, offset: i / (fr.length - 1) })), { duration: ms, easing: ease });
  };
  const body = () => document.getElementById("fribtn");
  const tilt = (frames, ms, ease = "ease-in-out") => rm ? Promise.resolve() : anim(body(), frames, { duration: ms, easing: ease });
  const circle = (cx, cy, r, from, to, n) => Array.from({ length: n + 1 }, (_, k) => { const a = (from + (to - from) * k / n) * Math.PI / 180; return [cx + r * Math.sin(a), cy - r * (1 - Math.cos(a))]; });
  const woosh = (a, b) => beep(a, b, a + 120);
  const MOVES = {
    // shoots off one edge, reappears from the other
    async zoomies(x, y) {
      woosh(300, 900);
      const [px, py] = pos; await path([[maxX() + 220, py - 40]], 520, "cubic-bezier(.6,0,1,.6)");
      fri.style.translate = T(-220, y); pos = [-220, y];
      await Promise.all([path([[x, y]], 900, "cubic-bezier(.1,.8,.2,1)"), tilt([{ rotate: "0deg" }, { rotate: "-20deg" }, { rotate: "0deg" }], 900)]);
    },
    // loop-the-loop
    async loop(x, y) {
      await glide(x, y, 900); const r = Math.min(110, maxY() / 3), up = y - 2 * r >= -maxY() ? 1 : -1;
      const pts = circle(x, y, r * up, 0, 360, 16).map(([a, b]) => [bx(a), by(up > 0 ? b : 2 * y - b)]); woosh(500, 1000);
      await Promise.all([path(pts, 1400, "ease-in-out"), tilt([{ rotate: "0deg" }, { rotate: `${360 * up}deg` }], 1400)]);
    },
    // swoops up, then falls like a brick and squashes on landing
    async dive(x, y) {
      const [px, py] = pos; woosh(900, 200);
      await path([[bx((px + x) / 2), by(py - 120)], [x, by(y + 40)], [x, y]], 1500, "cubic-bezier(.5,0,.5,1)");
      await tilt([{ scale: "1 1" }, { scale: "1.3 .7" }, { scale: "0.9 1.15" }, { scale: "1 1" }], 600, "ease-out");
    },
    async backflip(x, y) {
      await glide(x, y, 900);
      await Promise.all([path([[x, by(y - 90)], [x, y]], 900, "cubic-bezier(.3,0,.3,1)"), tilt([{ rotate: "0deg" }, { rotate: "-360deg" }], 900)]);
      await tilt([{ scale: "1 1" }, { scale: "1.2 .8" }, { scale: "1 1" }], 300);
    },
    // hides behind the edge of the screen, then pops back out
    async peek(x, y) {
      const edge = maxX() + 60; await glide(edge, y, 800);
      await tilt([{ rotate: "0deg" }, { rotate: "-18deg" }], 300); await wait(700);
      await Promise.all([glide(x, y, 700, "cubic-bezier(.2,1.4,.4,1)"), tilt([{ rotate: "-18deg" }, { rotate: "0deg" }], 700)]);
    },
    // circles the screen like a satellite
    async orbit(x, y) {
      const cx = innerWidth / 2 - 48, cy = -maxY() / 2, rx = Math.max(80, maxX() / 2 - 20), ry = Math.max(60, maxY() / 2 - 20);
      const pts = Array.from({ length: 21 }, (_, k) => { const a = (k / 20) * 2 * Math.PI - Math.PI / 2; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
      await glide(pts[0][0], pts[0][1], 700); woosh(400, 700);
      await Promise.all([path(pts.concat([[x, y]]), 2600, "linear"), tilt([{ rotate: "0deg" }, { rotate: "720deg" }], 2600, "linear")]);
    },
    // tipsy zigzag across the screen
    async wobble(x, y) {
      const [px, py] = pos; const pts = Array.from({ length: 9 }, (_, k) => { const t = (k + 1) / 9; return [bx(px + (x - px) * t + Math.sin(k * 1.7) * 90), by(py + (y - py) * t + Math.cos(k * 2.1) * 60)]; }); pts[8] = [x, y];
      await Promise.all([path(pts, 2800, "ease-in-out"), tilt([{ rotate: "0deg" }, { rotate: "-24deg" }, { rotate: "22deg" }, { rotate: "-20deg" }, { rotate: "18deg" }, { rotate: "-12deg" }, { rotate: "0deg" }], 2800, "linear")]);
    },
    // flies there upside down, then flips the right way up
    async upside(x, y) {
      await Promise.all([glide(x, y, 1500), tilt([{ rotate: "0deg" }, { rotate: "180deg", offset: .15 }, { rotate: "180deg", offset: .8 }, { rotate: "360deg" }], 1500, "ease-in-out")]);
    },
    async bounce(x, y) {
      const [px, py] = pos;
      await path([[bx(px + (x - px) * .25), by(py - 90)], [bx(px + (x - px) * .4), py], [bx(px + (x - px) * .6), by(py - 60)], [bx(px + (x - px) * .75), py], [bx(px + (x - px) * .9), by(py - 30)], [x, y]].map(([a, b], k) => k % 2 === 1 ? [a, by(Math.max(py, y))] : [a, b]), 1700, "ease-in-out");
      await tilt([{ scale: "1 1" }, { scale: "1.25 .75" }, { scale: "1 1" }], 350);
    },
    async spin(x, y) {
      await glide(x, y, 900); woosh(600, 1200);
      await Promise.all([tilt([{ rotate: "0deg", scale: "1" }, { rotate: "720deg", scale: "1.35" }, { rotate: "1080deg", scale: "1" }], 1500, "cubic-bezier(.4,0,.2,1)")]);
    },
    async finale(x, y) {
      await glide(bx(innerWidth / 2 - 48), by(-maxY() * .55), 1000); confetti(); woosh(500, 1100);
      const cx = bx(innerWidth / 2 - 48), cy = by(-maxY() * .55);
      await Promise.all([path(circle(cx, cy, 90, 0, 360, 16).map(([a, b]) => [bx(a), by(b)]), 1300), tilt([{ rotate: "0deg" }, { rotate: "360deg" }], 1300)]);
      await glide(x, y, 800);
    }
  };
  const endTour = () => {
    run++; step++; anims.forEach((a) => { try { a.cancel(); } catch (e) {} }); anims = [];
    document.body.classList.remove("ap-tour"); tourBtn?.classList.remove("on"); tourBtn?.setAttribute("aria-pressed", "false");
    fri.style.transition = ""; pos = [0, 0]; fri.style.translate = "0px 0px"; sayEl.hidden = true; sayEl.classList.remove("flip"); stopAll(); emote();
  };
  const tour = async (i = 0, id) => {
    if (id === undefined) { id = ++run; step++; if (i === 0) { closePanel(); document.body.classList.add("ap-tour"); tourBtn?.classList.add("on"); tourBtn?.setAttribute("aria-pressed", "true"); } }
    if (id !== run) return;
    if (i >= TOUR.length) {
      sayEl.hidden = false; endTour(); fri.style.translate = "0px 0px";
      say("Tour complete! Ask me anything, or send me flying again.", [["Chat with me", openPanel], ["Tour again", () => tour()]], 9000); emote("happy"); return;
    }
    const S = TOUR[i], here = ++step, alive = () => here === step && id === run;
    const x = bx(i % 2 ? maxX() : 10), y = by(-Math.round(maxY() * 0.3));
    document.getElementById(S.id)?.scrollIntoView({ behavior: rm ? "auto" : "smooth" });
    const skip = () => { if (alive()) tour(i + 1, id); };
    const acts = [["Next", skip], ["Stop", endTour]];
    emote(S.lines[0][1], 0); beep(660, 880);
    if (!rm) say(S.shout, [], 0);
    await MOVES[S.mv](x, y); if (!alive()) return;
    for (const [text, emo] of S.lines) {
      emote(emo, 0); say(text, acts, 0);
      if (voice) await new Promise((r) => { speak(text, r); setTimeout(r, 3500 + text.length * 90); });
      else await wait(Math.min(8000, Math.max(2800, 1500 + text.length * 48)));
      if (!alive()) return; if (voice) await wait(250); if (!alive()) return;
    }
    skip();
  };

  tourBtn?.addEventListener("click", () => { if (document.body.classList.contains("ap-tour")) endTour(); else tour(); });

  /* ---------- Page awareness ---------- */
  const seen = new Set(); let lastNote = Date.now(), pend;
  const NOTES = { global: "Want to know about his global work?", path: "Curious about his experience?", skills: "Shall I sum up his skills?", contact: "Want to get in touch?" };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    clearTimeout(pend);
    pend = setTimeout(() => {
      const el = e.target, name = el.querySelector("h3")?.textContent, key = el.matches(".pc") ? name : el.id;
      if (seen.has(key) || isOpen() || document.body.matches(".loading,.menu,.ap-tour,.ap-game") || Date.now() - lastNote < 15000) return;
      seen.add(key); lastNote = Date.now();
      const q = el.matches(".pc") ? "Tell me about " + name : { global: "Show the map", path: "Tell me about his experience", skills: "What are his skills?", contact: "How can I contact him?" }[el.id];
      say(el.matches(".pc") ? `That's ${name.split(" using ")[0]}. Want the story?` : NOTES[el.id], [["Yes", () => { openPanel(); setTimeout(() => send(q), 500); }], ["No thanks", () => {}]]);
    }, 1500);
  }), { rootMargin: "-45% 0px -45% 0px" });
  $$("#work .pc,#global,#path,#skills,#contact").forEach((el) => io.observe(el));

  /* ---------- Idle: look around, yawn, nap ---------- */
  let last = Date.now(), stage = 0;
  const wake = () => { last = Date.now(); if (stage) { stage = 0; document.body.classList.remove("ap-nap"); emote(); } };
  ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"].forEach((ev) => addEventListener(ev, wake, { passive: true }));
  setInterval(() => {
    const s = (Date.now() - last) / 1000;
    if (document.hidden || isOpen() || document.body.matches(".loading,.ap-tour,.ap-game")) return;
    if (s > 70) { if (stage < 3) { stage = 3; document.body.classList.add("ap-nap"); emote("sleep", 0); } }
    else if (s > 40) { if (stage < 2) { stage = 2; emote("yawn"); } }
    else if (s > 20) { stage = 1; face.style.transform = `translate(${pick([-6, 0, 6])}px,${pick([-3, 0, 3])}px)`; }
  }, 1500);

  /* ---------- Fun: confetti, party, catch-me ---------- */
  function confetti() {
    for (let i = 0; i < 60; i++) { const b = document.createElement("i"); b.className = "ap-bit"; b.style.cssText = `left:${Math.random() * 100}vw;background:hsl(${Math.random() * 360} 85% 60%);animation-delay:${Math.random()}s`; document.body.appendChild(b); setTimeout(() => b.remove(), 3800); }
  }
  const party = () => { confetti(); emote("party", 4000); fri.classList.add("ap-spin"); setTimeout(() => fri.classList.remove("ap-spin"), 2100); beep(523, 659, 784, 1047); say("Secret unlocked! Party mode!"); };
  let catches = -1, hop, over;
  const jump = () => flyTo(Math.random() * Math.max(0, innerWidth - 110), -Math.random() * Math.max(0, innerHeight - 220));
  const endCatch = () => { clearInterval(hop); clearTimeout(over); document.body.classList.remove("ap-game"); flyTo(0, 0); say(catches >= 5 ? "You caught me five times. You win!" : `Time's up! You caught me ${catches} times.`); if (catches >= 5) confetti(); catches = -1; };
  const catchMe = () => { closePanel(); document.body.classList.add("ap-game"); catches = 0; say("Catch me 5 times in 20 seconds!", [], 3000); jump(); hop = setInterval(jump, 1300); over = setTimeout(endCatch, 20000); };
  document.addEventListener("click", (e) => {
    if (catches < 0 || !btn.contains(e.target)) return;
    e.stopPropagation(); e.preventDefault(); catches++; beep(990); if (catches >= 5) endCatch(); else jump();
  }, true);

  /* ---------- Word games, trivia, daily challenge ---------- */
  const WORDS = ["sustainability", "governance", "resolution", "delegate", "committee", "wireless", "resonance", "inverter", "biodiversity", "diplomacy", "strategy", "nanorobotics"];
  const TRIVIA = {
    abhav: [["How many delegates were in his record UN committee?", "380"], ["Which city is Abhav based in?", "thiruvananthapuram"], ["What is the name of his charging dock?", "flux dock"]],
    science: [["Which planet is closest to the Sun?", "mercury"], ["What gas do humans need to breathe?", "oxygen"], ["What is the chemical symbol for gold?", "au"]],
    tech: [["What does CPU stand for?", "central processing unit"], ["Which language styles web pages?", "css"], ["How many bits are in a byte?", "8"]],
    india: [["What is the capital of India?", "new delhi"], ["Which state is famous for Onam?", "kerala"], ["In which year did India gain independence?", "1947"]]
  };
  let game = null;
  const mask = () => [...game.w].map((c) => (game.got.has(c) ? c : "_")).join(" ");
  const startGame = (t) => {
    const w = pick(WORDS);
    if (t === "hangman") { game = { type: t, w, got: new Set(), lives: 6 }; return post(`Hangman! ${mask()}\nType one letter. 6 lives.`, ["e", "a", "r", "Stop game"]); }
    if (t === "scramble") { let s = w; while (s === w) s = [...w].sort(() => Math.random() - 0.5).join(""); game = { type: t, a: w }; return post("Unscramble this word: " + s.toUpperCase(), ["Stop game"]); }
    if (t === "daily") {
      const day = new Date().toDateString(), all = Object.values(TRIVIA).flat(), [q, a] = all[Math.floor(Date.now() / 864e5) % all.length];
      if (store("aura-daily")?.day === day) return post("You've solved today's challenge. Come back tomorrow!", ["Games"]);
      game = { type: t, a, day }; return post("Daily challenge: " + q, ["Stop game"]);
    }
    const cat = t.split(" ")[1];
    if (!TRIVIA[cat]) return post("Pick a trivia category.", Object.keys(TRIVIA).map((k) => "trivia " + k));
    const [q, a] = pick(TRIVIA[cat]); game = { type: t, a }; post(q, ["Stop game"]);
  };
  const playGame = (t) => {
    if (/^(stop|quit)( game)?$/.test(t)) { game = null; return post("Game over. Want another?", ["Games"]); }
    if (game.type === "hangman") {
      if (t === game.w) [...t].forEach((c) => game.got.add(c));
      else if (/^[a-z]$/.test(t)) { if (!game.got.has(t)) { game.got.add(t); if (!game.w.includes(t)) game.lives--; } }
      else return post("Type one letter, or the whole word.", ["Stop game"]);
      if ([...game.w].every((c) => game.got.has(c))) { const w = game.w; game = null; return post(`You got it! The word was ${w}.`, ["Hangman", "Games"]); }
      if (game.lives < 1) { const w = game.w; game = null; emote("confused"); return post(`Out of lives. It was ${w}.`, ["Hangman", "Games"]); }
      return post(`${mask()}\nLives left: ${game.lives}`, ["Stop game"]);
    }
    if (t !== game.a) return post("Not quite, try again.", ["Stop game"]);
    let extra = "";
    if (game.type === "daily") { const old = store("aura-daily"), yes = new Date(Date.now() - 864e5).toDateString(), n = old?.day === yes ? old.streak + 1 : 1; store("aura-daily", { day: game.day, streak: n }); extra = ` Streak: ${n}.`; }
    game = null; post("You got it!" + extra, ["Games"]);
  };

  /* ---------- Typo tolerance ---------- */
  const SHORT = { wat: "what", wht: "what", r: "are", u: "you", ur: "your", pls: "please", plz: "please", abt: "about", hw: "how", cn: "can" };
  const VOCAB = "what about projects project skills experience education contact abhav tell show where chaired committee conferences languages harvard millennium foundation ambassador internship joke quiz riddle hangman scramble trivia summary email linkedin github instagram resume location numbers global".split(" ");
  const dist = (a, b) => {
    const d = [...Array(a.length + 1)].map((_, i) => [i, ...Array(b.length).fill(0)]); d[0] = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  };
  const fix = (s) => /^(teach|my name|i am|i'm|call me|reverse|upper|lower|capital|count|is )|@|=|\d/i.test(s) ? s : s.replace(/[a-z]+/gi, (w) => {
    const l = w.toLowerCase(); if (SHORT[l]) return SHORT[l];
    if (l.length < 5 || VOCAB.includes(l)) return w;
    return VOCAB.find((v) => v[0] === l[0] && dist(l, v) <= (l.length > 6 ? 2 : 1)) || w;
  });

  /* ---------- Commands (runs before the original handler) ---------- */
  const command = (t) => {
    if (game) return () => playGame(t);
    if (/^(show me around|tour|give me a tour|start tour)$/.test(t)) return () => tour();
    if (/^(games|play a game)$/.test(t)) return () => post("Pick a game.", ["Hangman", "Scramble", "Trivia", "Daily challenge", "Catch me"]);
    if (/^(hangman|scramble|word scramble|daily|daily challenge|trivia( \w+)?)$/.test(t)) return () => startGame(t.replace("word ", "").replace(" challenge", ""));
    if (t === "catch me") return catchMe;
    const o = t.match(/^(?:wear|outfit)\s+(?:a |the )?(christmas|diwali|onam|none)(?: hat| lights| flowers)?$|^(no|remove) outfit$/);
    if (o) return () => { hat.innerHTML = OUTFIT[o[1] || "none"]; post(o[1] && o[1] !== "none" ? "How do I look?" : "Back to my usual look."); };
    if (/^(open sesame|coke zero|do a barrel roll|party mode)$/.test(t)) return () => { party(); post("Secret unlocked! Party mode!"); };
  };
  document.addEventListener("submit", (e) => {
    if (e.target !== form) return;
    const raw = inp.value.trim(); if (!raw) return;
    if (/^(?:(?:clear|reset) (?:the )?chat|clear screen)[.!?]*$/i.test(raw)) return;
    const t = raw.toLowerCase().replace(/[.?!]+$/, ""), fn = command(t) || command(fix(t));
    if (!fn) { inp.value = fix(raw); return; }
    e.preventDefault(); e.stopPropagation(); inp.value = ""; bubble("fri-u", raw); fn();
  }, true);

  /* ---------- Keyboard ---------- */
  const KONAMI = "arrowup arrowup arrowdown arrowdown arrowleft arrowright arrowleft arrowright b a"; let keys = [];
  btn.setAttribute("aria-keyshortcuts", "Alt+A"); mic.setAttribute("aria-keyshortcuts", "Alt+M");
  addEventListener("keydown", (e) => {
    keys = [...keys, e.key.toLowerCase()].slice(-10); if (keys.join(" ") === KONAMI) party();
    if (e.altKey && e.code === "KeyA") { e.preventDefault(); btn.click(); }
    if (e.altKey && e.code === "KeyM") { e.preventDefault(); openPanel(); listen(); }
    if (e.key === "Escape") { if (document.body.classList.contains("ap-tour")) endTour(); stopAll(); cancelCapture(); }
    if (e.key === "Tab" && isOpen()) {
      const f = [...panel.querySelectorAll("button,input,a[href]")].filter((x) => x.offsetParent !== null || x.getClientRects().length);
      const i = f.indexOf(document.activeElement), n = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i + 1) % f.length;
      e.preventDefault(); f[n]?.focus();
    }
  });
})();

/* ===== Medium articles: 3D carousel (native scroll-snap for the swipe, transforms follow the scroll position) ===== */
(() => {
  // Medium articles, newest first. Fields: t = title, u = link, i = cover image (optional), d = date (optional), s = summary (optional).
  const MEDIUM = [
    { t: "The Camera Was Never Supposed to Know Your Password. Until Now.", u: "https://medium.com/@abhavnairofficial/the-camera-was-never-supposed-to-know-your-password-until-now-2fe4e85703a4", i: "medium-covers/cover-1.jpg" },
    { t: "The AI Productivity Illusion: Are We Actually Getting More Done?", u: "https://medium.com/@abhavnairofficial/the-ai-productivity-illusion-are-we-actually-getting-more-done-bad22c8c1523", i: "medium-covers/cover-2.jpg" },
    { t: "The Last Generation That Knows What Is Real", u: "https://medium.com/@abhavnairofficial/the-last-generation-that-knows-what-is-real-9b3784f9b959", i: "medium-covers/cover-3.jpg" },
    { t: "The Nvidia Question: When a Technology Company Becomes a National Security Interest", u: "https://medium.com/@abhavnairofficial/the-nvidia-question-when-a-technology-company-becomes-a-national-security-interest-ef695839f70e", i: "medium-covers/cover-4.jpg" },
    { t: "The Carbon Footprint of Intelligence: Is the AI Revolution Compatible with Net Zero?", u: "https://medium.com/@abhavnairofficial/the-carbon-footprint-of-intelligence-is-the-ai-revolution-compatible-with-net-zero-26bb3f0c2e9c", i: "medium-covers/cover-5.jpg" },
    { t: "The AI Race Has a Geography Problem: How America’s Political Shift Could Reshape the World’s Technological Future", u: "https://medium.com/@abhavnairofficial/the-ai-race-has-a-geography-problem-how-americas-political-shift-could-reshape-the-world-s-81c28240656b", i: "medium-covers/cover-6.jpg" },
    { t: "The AI Accountability Deficit: Who Takes Responsibility When Machines Make Decisions?", u: "https://medium.com/@abhavnairofficial/the-ai-accountability-deficit-who-takes-responsibility-when-machines-make-decisions-89564000393e" },
  ];
  const track = document.getElementById("m3t"); if (!track) return;
  const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const all = track.querySelector(".m3-all");
  MEDIUM.forEach((a) => {
    const c = document.createElement("a"); c.className = "m3-card"; c.href = a.u; c.target = "_blank"; c.rel = "noopener"; c.draggable = false;
    const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = txt; return e; };
    if (a.i) { const f = document.createElement("img"); f.className = "m3-img"; f.src = a.i; f.alt = ""; f.loading = "lazy"; f.draggable = false; c.append(f); } else c.classList.add("noimg");
    c.append(mk("span", "m3-src", "Medium"), mk("h4", "", a.t));
    if (a.d) c.append(mk("span", "m3-date", a.d));
    if (a.s) c.append(mk("p", "", a.s));
    c.append(mk("span", "m3-go", "Read article \u2197"));
    track.insertBefore(c, all);
  });
  const cards = [...track.children];
  let ticking = false, centers = [], cw = 1;
  const measure = () => { cw = cards[0].offsetWidth + 18; centers = cards.map((c) => c.offsetLeft + c.offsetWidth / 2); };
  const idx = () => { const mid = track.scrollLeft + track.clientWidth / 2; let b = 0, bd = 1e9; centers.forEach((c, i) => { const d = Math.abs(c - mid); if (d < bd) { bd = d; b = i; } }); return b; };
  const paint = () => {
    ticking = false; const mid = track.scrollLeft + track.clientWidth / 2;
    cards.forEach((c, i) => {
      const d = Math.max(-2.2, Math.min(2.2, (centers[i] - mid) / cw)), a = Math.abs(d);
      c.style.transform = "perspective(900px) translateZ(" + (-a * 70).toFixed(1) + "px) rotateY(" + (-d * 34).toFixed(2) + "deg) scale(" + (1 - Math.min(a, 1.6) * 0.07).toFixed(3) + ")";
      c.style.opacity = (1 - Math.min(a, 2) * 0.26).toFixed(2);
      c.style.zIndex = String(10 - Math.round(a * 2));
      c.classList.toggle("on", a < 0.5);
    });
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } };
  const go = (i) => { i = Math.max(0, Math.min(cards.length - 1, i)); track.scrollTo({ left: centers[i] - track.clientWidth / 2, behavior: rm ? "auto" : "smooth" }); };
  track.addEventListener("scroll", req, { passive: true });
  addEventListener("resize", () => { measure(); req(); });
  addEventListener("load", () => { measure(); req(); });
  if (window.ResizeObserver) new ResizeObserver(() => { measure(); req(); }).observe(track);
  document.querySelector(".m3-pv")?.addEventListener("click", () => go(idx() - 1));
  document.querySelector(".m3-nx")?.addEventListener("click", () => go(idx() + 1));
  track.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(idx() + 1); } else if (e.key === "ArrowLeft") { e.preventDefault(); go(idx() - 1); } });
  // mouse drag (touch and trackpads already scroll natively)
  let down = false, sx = 0, sl = 0, moved = 0;
  track.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button !== 0) return; down = true; moved = 0; sx = e.clientX; sl = track.scrollLeft; });
  addEventListener("pointermove", (e) => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); if (moved > 5) track.classList.add("drag"); track.scrollLeft = sl - dx; });
  addEventListener("pointerup", () => { if (!down) return; down = false; if (track.classList.contains("drag")) { track.classList.remove("drag"); go(idx()); } });
  // a side card moves to the centre first; only the centred card opens its link
  track.addEventListener("click", (e) => {
    if (moved > 5) { e.preventDefault(); moved = 0; return; }
    const c = e.target.closest(".m3-card"); if (!c) return; const i = cards.indexOf(c);
    if (i !== idx()) { e.preventDefault(); go(i); }
  });
  measure(); paint();
  requestAnimationFrame(() => { measure(); go(0); paint(); });
})();
