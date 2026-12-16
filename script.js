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
      ctx.fillStyle = k > 0 ? `rgba(31,111,197,${0.25 + k * 0.75})` : "rgba(0,0,0,.14)";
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

  const bar = $("#bar"), scene = $("#scene"), secs = $$("main > section"), tls = $$(".tl li"), story = $("#story");
  function update() {
    bar.style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - vh)})`;
    rib.style.transform = `translate3d(${rbox.getBoundingClientRect().top * 0.6 - vh * 0.6}px,0,0)`;
    hero.style.setProperty("--hp", cl(scrollY / vh, 0, 1).toFixed(3));
    if (ft) { const fr = ft.getBoundingClientRect(); ft.style.setProperty("--fp", cl((vh - fr.top) / (fr.height * 0.9), 0, 1).toFixed(3)); }
        tls.forEach((li) => {
      const r = li.getBoundingClientRect();
      li.style.setProperty("--o", cl(1.2 - Math.abs(r.top + r.height / 2 - vh / 2) / (vh / 2), 0.18, 1).toFixed(2));
    });
    const cur = secs.find((s) => { const r = s.getBoundingClientRect(); return r.top <= vh / 2 && r.bottom > vh / 2; });
    if (cur) scene.textContent = cur.dataset.name;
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
    new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const p = hv.play(); if (p) p.catch(() => {}); } else hv.pause(); }), { threshold: 0.05 }).observe(hero);
    hv.addEventListener("playing", () => hv.classList.add("on"));
  } else if (hv) hv.closest(".hv").remove();

  size(); update();
  addEventListener("load", () => { update(); });
  requestAnimationFrame(frame);
})();
