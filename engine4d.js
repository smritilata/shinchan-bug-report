/**
 * engine4d.js — Smart Morphing 4D Engine with Spring Physics & QA Telemetry
 * - Smoothly morphs vertex coordinates in R^4 between Tesseract, 16-Cell, and Torus
 * - Magnetic cursor attraction + interactive 4D vertex hover inspection (Obs 1-7)
 * - Cartoon Action Beam laser arc fired from Shinchan's hand into the 4D polytope
 * - Trial-status coloring synced with the 5-Attempt Retest Simulator
 * - Damped spring-physics 3D/4D card tilt
 */

(function () {
  "use strict";

  const VERT_COUNT = 64; // Unified vertex count so all 4D shapes morph seamlessly!

  function buildTesseractVerts() {
    const base = [];
    for (let i = 0; i < 16; i++) {
      base.push([
        i & 1 ? 1 : -1,
        i & 2 ? 1 : -1,
        i & 4 ? 1 : -1,
        i & 8 ? 1 : -1,
      ]);
    }
    const edges = [];
    for (let i = 0; i < 16; i++) {
      for (let bit = 0; bit < 4; bit++) {
        const j = i ^ (1 << bit);
        if (i < j) edges.push([i, j]);
      }
    }
    // Pad to VERT_COUNT by repeating corners cleanly
    const verts = [];
    for (let k = 0; k < VERT_COUNT; k++) {
      verts.push([...base[k % 16]]);
    }
    return { verts, edges, activeVerts: 16, label: "4D Tesseract" };
  }

  function build16CellVerts() {
    const base = [];
    for (let axis = 0; axis < 4; axis++) {
      for (const s of [-1.48, 1.48]) {
        const v = [0, 0, 0, 0];
        v[axis] = s;
        base.push(v);
      }
    }
    const edges = [];
    for (let i = 0; i < base.length; i++) {
      for (let j = i + 1; j < base.length; j++) {
        if (Math.floor(i / 2) !== Math.floor(j / 2)) edges.push([i, j]);
      }
    }
    const verts = [];
    for (let k = 0; k < VERT_COUNT; k++) {
      verts.push([...base[k % 8]]);
    }
    return { verts, edges, activeVerts: 8, label: "4D Action Crystal" };
  }

  function buildCliffordTorusVerts() {
    const verts = [];
    const edges = [];
    const uSteps = 8;
    const vSteps = 8; // 8 * 8 = 64 exact match!
    const r = 1.18;
    for (let ui = 0; ui < uSteps; ui++) {
      const u = (ui / uSteps) * Math.PI * 2;
      for (let vi = 0; vi < vSteps; vi++) {
        const v = (vi / vSteps) * Math.PI * 2;
        verts.push([
          r * Math.cos(u),
          r * Math.sin(u),
          r * Math.cos(v),
          r * Math.sin(v),
        ]);
        const idx = ui * vSteps + vi;
        const nextU = ((ui + 1) % uSteps) * vSteps + vi;
        const nextV = ui * vSteps + ((vi + 1) % vSteps);
        edges.push([idx, nextU], [idx, nextV]);
      }
    }
    return { verts, edges, activeVerts: 64, label: "4D Chocobi Torus" };
  }

  const SHAPES = {
    tesseract: buildTesseractVerts(),
    orthoplex: build16CellVerts(),
    torus: buildCliffordTorusVerts(),
  };

  const VERTEX_QA_TAGS = [
    "OBS-1: Grounding",
    "OBS-2: Ranking 97 vs 87",
    "OBS-3: 1 vs 13 Msgs",
    "OBS-4: Async Ping",
    "OBS-5: Reminder State",
    "OBS-6: Interruption",
    "OBS-7: Retry Test",
    "TRIAGE FIRST",
  ];

  function rotate4D(v, a) {
    let [x, y, z, w] = v;
    const rot = (p, q, ang) => {
      if (!ang) return [p, q];
      const c = Math.cos(ang), s = Math.sin(ang);
      return [p * c - q * s, p * s + q * c];
    };
    [x, y] = rot(x, y, a.xy);
    [x, z] = rot(x, z, a.xz);
    [y, z] = rot(y, z, a.yz);
    [x, w] = rot(x, w, a.xw);
    [y, w] = rot(y, w, a.yw);
    [z, w] = rot(z, w, a.zw);
    return [x, y, z, w];
  }

  function cartoonColor4D(wNorm, accentMode) {
    if (accentMode === "alert") return wNorm > 0 ? "#ef3340" : "#f59e0b";
    if (accentMode === "repro") return "#10b981";
    const t = Math.max(0, Math.min(1, (wNorm + 1) * 0.5));
    if (t < 0.34) return "#ef3340";
    if (t < 0.67) return "#ff9f1c";
    return "#0096ff";
  }

  // Smooth spring-interpolated 4D state
  const state = {
    targetShape: "tesseract",
    currentVerts: SHAPES.tesseract.verts.map((v) => [...v]),
    wOffset: 0,
    targetWOffset: 0,
    timeSpeed: 1,
    targetSpeed: 1,
    paused: false,
    accentMode: "default", // default | alert | repro
    trialColors: [null, null, null, null, null],
    dragRotX: 0.32,
    dragRotY: 0.48,
    velX: 0,
    velY: 0,
    pointerX: -999,
    pointerY: -999,
    hoveredVertexIdx: -1,
    beamPulse: 0,
    beamOrigin: { x: 85, y: 240 },
    burstSparks: [],
    angles: { xy: 0.2, xz: 0.3, yz: 0.15, xw: 0, yw: 0, zw: 0 },
  };

  function createParticles(count) {
    const list = [];
    const colors = ["#ef3340", "#ffb703", "#0096ff", "#10b981", "#ff5ca8"];
    for (let i = 0; i < count; i++) {
      list.push({
        x: (Math.random() - 0.5) * 3.5,
        y: (Math.random() - 0.5) * 3.5,
        z: (Math.random() - 0.5) * 3.5,
        w: (Math.random() - 0.5) * 3.5,
        size: 3 + Math.random() * 4.5,
        color: colors[i % colors.length],
        kind: i % 3 === 0 ? "star" : i % 3 === 1 ? "ring" : "dot",
      });
    }
    return list;
  }

  function initHero4DCanvas() {
    const canvas = document.getElementById("hyper-canvas-4d");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const particles = createParticles(38);

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = Math.max(300, rect.width);
      height = Math.max(300, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    canvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      state.pointerX = e.clientX - rect.left;
      state.pointerY = e.clientY - rect.top;
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      state.velY = dx * 0.011;
      state.velX = dy * 0.011;
      state.dragRotY += state.velY;
      state.dragRotX += state.velX;
    });

    canvas.addEventListener("pointerleave", () => {
      state.pointerX = -999;
      state.pointerY = -999;
      state.hoveredVertexIdx = -1;
    });

    canvas.addEventListener("pointerup", () => {
      dragging = false;
    });

    function drawCartoonStar(cx, cy, r, fillColor, strokeColor, alpha = 1, rot = 0) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.fillStyle = fillColor;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a1 = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const a2 = a1 + Math.PI / 5;
        ctx.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
        ctx.lineTo(Math.cos(a2) * r * 0.46, Math.sin(a2) * r * 0.46);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    let lastTs = performance.now();

    function frame(ts) {
      const rect = canvas.parentElement.getBoundingClientRect();
      if (rect.width > 10 && Math.abs(rect.width - width) > 2) {
        resize();
      }
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      // Smooth spring interpolation for morphing 4D vertices, W-slice, and speed
      const morphLerp = Math.min(1, dt * 7.5);
      const targetShapeObj = SHAPES[state.targetShape] || SHAPES.tesseract;
      for (let i = 0; i < VERT_COUNT; i++) {
        const tv = targetShapeObj.verts[i];
        const cv = state.currentVerts[i];
        cv[0] += (tv[0] - cv[0]) * morphLerp;
        cv[1] += (tv[1] - cv[1]) * morphLerp;
        cv[2] += (tv[2] - cv[2]) * morphLerp;
        cv[3] += (tv[3] - cv[3]) * morphLerp;
      }

      state.wOffset += (state.targetWOffset - state.wOffset) * Math.min(1, dt * 6);
      state.timeSpeed += (state.targetSpeed - state.timeSpeed) * Math.min(1, dt * 5);

      if (!state.paused) {
        const sp = state.timeSpeed + state.beamPulse * 1.6;
        state.angles.xw += dt * 0.72 * sp;
        state.angles.yw += dt * 0.46 * sp;
        state.angles.zw += dt * 0.31 * sp;
        state.angles.xy += dt * 0.16 * sp;
      }

      if (!dragging) {
        state.dragRotX += state.velX;
        state.dragRotY += state.velY;
        state.velX *= 0.93;
        state.velY *= 0.93;
      }

      if (state.beamPulse > 0) {
        state.beamPulse = Math.max(0, state.beamPulse - dt * 1.15);
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.57;
      const cy = height * 0.48;
      const baseScale = Math.min(width, height) * 0.31;

      // Subtle magnetic tilt toward pointer
      const magX = state.pointerX > 0 ? ((state.pointerX - cx) / width) * 0.25 : 0;
      const magY = state.pointerY > 0 ? ((state.pointerY - cy) / height) * 0.25 : 0;

      const activeAngles = {
        xy: state.angles.xy + state.dragRotY * 0.4,
        xz: state.angles.xz + state.dragRotY + magX,
        yz: state.angles.yz + state.dragRotX - magY,
        xw: state.angles.xw,
        yw: state.angles.yw,
        zw: state.angles.zw,
      };

      // Cheerful sunny cartoon radial aura
      const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, baseScale * 1.75);
      grad.addColorStop(
        0,
        state.beamPulse > 0
          ? "rgba(0, 150, 255, 0.28)"
          : state.accentMode === "alert"
          ? "rgba(239, 51, 64, 0.22)"
          : "rgba(255, 212, 38, 0.3)"
      );
      grad.addColorStop(0.6, "rgba(255, 244, 210, 0.15)");
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Ambient floating 4D cartoon stars & bubbles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const r4 = rotate4D([p.x, p.y, p.z, p.w], activeAngles);
        const wDist = 3.2 - (r4[3] + state.wOffset * 0.6);
        if (wDist <= 0.35) continue;
        const p3 = 2.0 / wDist;
        const x3 = r4[0] * p3;
        const y3 = r4[1] * p3;
        const z3 = r4[2] * p3;
        const zDist = 4.2 - z3;
        if (zDist <= 0.3) continue;
        const p2 = (baseScale * 1.25) / zDist;
        const sx = cx + x3 * p2;
        const sy = cy + y3 * p2;
        const alpha = Math.max(0.22, Math.min(0.85, p3 * 0.56));

        if (p.kind === "star") {
          drawCartoonStar(sx, sy, p.size * p3 * 1.05, p.color, "#111827", alpha, ts * 0.001 + i);
        } else if (p.kind === "ring") {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(2, p.size * p3 * 0.7), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.strokeStyle = "#111827";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(2, p.size * p3 * 0.55), 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      // Project unified morphing 4D vertices
      const bounce = Math.sin(ts * 0.004) * 0.05;
      const pulseScale = 1 + state.beamPulse * 0.25 + bounce;

      const projected = state.currentVerts.map((v) => {
        const scaled = [
          v[0] * pulseScale,
          v[1] * pulseScale,
          v[2] * pulseScale,
          v[3] * pulseScale,
        ];
        const r4 = rotate4D(scaled, activeAngles);
        const wFactor = 2.65 / Math.max(0.65, 3.1 - (r4[3] + state.wOffset));
        const x3 = r4[0] * wFactor;
        const y3 = r4[1] * wFactor;
        const z3 = r4[2] * wFactor;
        const zFactor = 2.9 / Math.max(0.7, 4.1 - z3);
        return {
          x: cx + x3 * baseScale * zFactor * 0.5,
          y: cy + y3 * baseScale * zFactor * 0.5,
          w: r4[3],
          z: z3,
          depth: wFactor * zFactor,
        };
      });

      // Draw edges sorted back-to-front
      const sortedEdges = targetShapeObj.edges
        .map(([a, b]) => ({
          a,
          b,
          avgDepth: (projected[a].depth + projected[b].depth) * 0.5,
          avgW: (projected[a].w + projected[b].w) * 0.5,
        }))
        .sort((e1, e2) => e1.avgDepth - e2.avgDepth);

      ctx.lineCap = "round";
      for (const edge of sortedEdges) {
        const p1 = projected[edge.a];
        const p2 = projected[edge.b];
        const col = cartoonColor4D(edge.avgW * 0.75, state.accentMode);
        const lw = Math.max(2, Math.min(5.4, edge.avgDepth * 2.1 + state.beamPulse * 2.2));
        ctx.globalAlpha = Math.max(0.35, Math.min(1, edge.avgDepth * 0.65));

        ctx.strokeStyle = "#111827";
        ctx.lineWidth = lw + 2.6;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();

        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Nearest vertex detection for smart QA hover inspection
      let closestIdx = -1;
      let closestDist = 24;
      const limit = targetShapeObj.activeVerts;
      for (let i = 0; i < limit; i++) {
        const p = projected[i];
        const d = Math.hypot(p.x - state.pointerX, p.y - state.pointerY);
        if (d < closestDist) {
          closestDist = d;
          closestIdx = i;
        }
      }
      state.hoveredVertexIdx = closestIdx;

      // Draw cel-shaded vertices (synced with Retest trial states if set!)
      for (let i = 0; i < limit; i++) {
        const p = projected[i];
        let col = cartoonColor4D(p.w * 0.85, state.accentMode);
        if (i < 5 && state.trialColors[i] !== null) {
          col = state.trialColors[i] ? "#10b981" : "#ef3340";
        }
        const isHovered = i === closestIdx;
        const radius = (isHovered ? 1.45 : 1) * Math.max(4, Math.min(8.5, p.depth * 3.1));

        ctx.fillStyle = col;
        ctx.strokeStyle = "#111827";
        ctx.lineWidth = isHovered ? 3 : 2.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(p.x - radius * 0.3, p.y - radius * 0.3, Math.max(1.2, radius * 0.28), 0, Math.PI * 2);
        ctx.fill();
      }

      // Smart QA Tooltip bubble on hovered 4D vertex
      if (closestIdx >= 0) {
        const hp = projected[closestIdx];
        const label = VERTEX_QA_TAGS[closestIdx % VERTEX_QA_TAGS.length];
        ctx.font = "700 11px 'JetBrains Mono', monospace";
        const tw = ctx.measureText(label).width + 16;
        const tx = Math.min(width - tw - 8, Math.max(8, hp.x - tw / 2));
        const ty = Math.max(10, hp.y - 34);
        ctx.fillStyle = "#ffd426";
        ctx.strokeStyle = "#111827";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(tx, ty, tw, 22, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#111827";
        ctx.fillText(label, tx + 8, ty + 15);
      }

      // Cartoon Action Beam Laser fired from Shinchan's hand directly into the 4D Core!
      if (state.beamPulse > 0.1) {
        const bx = state.beamOrigin.x;
        const by = state.beamOrigin.y;
        ctx.save();
        ctx.globalAlpha = Math.min(1, state.beamPulse * 1.15);
        // Outer ink border beam
        ctx.strokeStyle = "#111827";
        ctx.lineWidth = 14 * state.beamPulse;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(cx, cy);
        ctx.stroke();

        // Cyan electric core beam
        ctx.strokeStyle = "#00b4ff";
        ctx.lineWidth = 9 * state.beamPulse;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(cx, cy);
        ctx.stroke();

        // White-yellow hot core
        ctx.strokeStyle = "#fff9b0";
        ctx.lineWidth = 3.5 * state.beamPulse;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(cx, cy);
        ctx.stroke();

        // Comic shockwave ring
        ctx.strokeStyle = "#ef3340";
        ctx.lineWidth = 3.5;
        ctx.setLineDash([12, 7]);
        ctx.beginPath();
        ctx.arc(cx, cy, (1 - state.beamPulse) * baseScale * 2.25, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Bursting cartoon stars with gravity
      for (let i = state.burstSparks.length - 1; i >= 0; i--) {
        const sp = state.burstSparks[i];
        sp.x += sp.vx * dt * 60;
        sp.y += sp.vy * dt * 60;
        sp.vy += 0.11 * dt * 60; // cartoon gravity
        sp.rot += 0.14 * dt * 60;
        sp.life -= dt * 1.15;
        if (sp.life <= 0) {
          state.burstSparks.splice(i, 1);
          continue;
        }
        drawCartoonStar(sp.x, sp.y, sp.r * sp.life, sp.color, "#111827", sp.life, sp.rot);
      }

      const hud = document.getElementById("hyper-telemetry");
      if (hud) {
        hud.textContent = `XW:${(activeAngles.xw % 6.28).toFixed(2)} | YW:${(
          activeAngles.yw % 6.28
        ).toFixed(2)} | W:${state.wOffset >= 0 ? "+" : ""}${state.wOffset.toFixed(2)}`;
      }

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  // ── Spring-Physics 4D Card Spatial Tilt ───────────────────────────────────
  const tiltedCards = new WeakMap();

  function init4DTilt() {
    const cards = document.querySelectorAll("[data-tilt-4d]");
    cards.forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = "1";

      const spring = { rx: 0, ry: 0, trx: 0, try: 0, raf: 0 };
      tiltedCards.set(card, spring);

      function step() {
        spring.rx += (spring.trx - spring.rx) * 0.18;
        spring.ry += (spring.try - spring.ry) * 0.18;
        card.style.setProperty("--rx", `${spring.rx.toFixed(2)}deg`);
        card.style.setProperty("--ry", `${spring.ry.toFixed(2)}deg`);
        if (Math.abs(spring.trx - spring.rx) > 0.03 || Math.abs(spring.try - spring.ry) > 0.03) {
          spring.raf = requestAnimationFrame(step);
        } else {
          spring.raf = 0;
        }
      }

      card.addEventListener("pointermove", (e) => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        spring.trx = (0.5 - y) * 6.5;
        spring.try = (x - 0.5) * 8.5;
        card.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
        if (!spring.raf) spring.raf = requestAnimationFrame(step);
      });

      card.addEventListener("pointerleave", () => {
        spring.trx = 0;
        spring.try = 0;
        if (!spring.raf) spring.raf = requestAnimationFrame(step);
      });
    });
  }

  function init4DScrollReveal() {
    const els = document.querySelectorAll(".reveal-4d:not(.in-4d)");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in-4d"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-4d");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "120px 0px 120px 0px" }
    );
    els.forEach((el) => io.observe(el));
  }

  window.Shinchan4D = {
    init() {
      initHero4DCanvas();
      init4DTilt();
      init4DScrollReveal();
    },
    resize() {
      const canvas = document.getElementById("hyper-canvas-4d");
      if (canvas) window.dispatchEvent(new Event("resize"));
    },
    refreshTilt() {
      init4DTilt();
      init4DScrollReveal();
    },
    setShape(key) {
      if (SHAPES[key]) state.targetShape = key;
    },
    setWOffset(val) {
      state.targetWOffset = Number(val) || 0;
    },
    setTimeSpeed(val) {
      state.targetSpeed = Number(val);
    },
    setAccentMode(mode) {
      state.accentMode = mode || "default";
    },
    setTrialColors(arr) {
      state.trialColors = arr;
    },
    togglePause() {
      state.paused = !state.paused;
      return state.paused;
    },
    triggerActionBeam() {
      state.beamPulse = 1;
      state.velY += 0.22;
      state.velX -= 0.11;
      const canvas = document.getElementById("hyper-canvas-4d");
      if (canvas) {
        const w = canvas.clientWidth || 440;
        const h = canvas.clientHeight || 350;
        state.beamOrigin = { x: 112, y: h - 78 };
        const cols = ["#ffd426", "#ef3340", "#0096ff", "#10b981", "#ff5ca8"];
        for (let i = 0; i < 20; i++) {
          const ang = (i / 20) * Math.PI * 2;
          const spd = 2.8 + Math.random() * 3.4;
          state.burstSparks.push({
            x: w * 0.57,
            y: h * 0.48,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 1.5,
            r: 8 + Math.random() * 6,
            rot: Math.random() * Math.PI,
            color: cols[i % cols.length],
            life: 1,
          });
        }
      }
    },
  };
})();
