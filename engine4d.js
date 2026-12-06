/**
 * engine4d.js — Cel-Shaded White Cartoon 4D Projection & Animation Engine
 * Projects 4D polytopes (Tesseract, 16-Cell, Clifford Torus) from R^4 -> R^3 -> R^2
 * with crisp cartoon ink outlines, vibrant 4D W-color mapping, orbiting cartoon sparks,
 * Action-Beam comic starbursts, and cursor-tracking cartoon eyes + 4D tilt.
 */

(function () {
  "use strict";

  function buildTesseract() {
    const verts = [];
    for (let i = 0; i < 16; i++) {
      verts.push([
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
    return { verts, edges, label: "4D Tesseract" };
  }

  function build16Cell() {
    const verts = [];
    for (let axis = 0; axis < 4; axis++) {
      for (const s of [-1.45, 1.45]) {
        const v = [0, 0, 0, 0];
        v[axis] = s;
        verts.push(v);
      }
    }
    const edges = [];
    for (let i = 0; i < verts.length; i++) {
      for (let j = i + 1; j < verts.length; j++) {
        if (Math.floor(i / 2) !== Math.floor(j / 2)) edges.push([i, j]);
      }
    }
    return { verts, edges, label: "4D Action Crystal" };
  }

  function buildCliffordTorus() {
    const verts = [];
    const edges = [];
    const uSteps = 10;
    const vSteps = 8;
    const r = 1.15;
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
    return { verts, edges, label: "4D Chocobi Torus" };
  }

  const SHAPES = {
    tesseract: buildTesseract(),
    orthoplex: build16Cell(),
    torus: buildCliffordTorus(),
  };

  function rotate4D(v, angles) {
    let [x, y, z, w] = v;
    if (angles.xy) {
      const c = Math.cos(angles.xy), s = Math.sin(angles.xy);
      [x, y] = [x * c - y * s, x * s + y * c];
    }
    if (angles.xz) {
      const c = Math.cos(angles.xz), s = Math.sin(angles.xz);
      [x, z] = [x * c - z * s, x * s + z * c];
    }
    if (angles.yz) {
      const c = Math.cos(angles.yz), s = Math.sin(angles.yz);
      [y, z] = [y * c - z * s, y * s + z * c];
    }
    if (angles.xw) {
      const c = Math.cos(angles.xw), s = Math.sin(angles.xw);
      [x, w] = [x * c - w * s, x * s + w * c];
    }
    if (angles.yw) {
      const c = Math.cos(angles.yw), s = Math.sin(angles.yw);
      [y, w] = [y * c - w * s, y * s + w * c];
    }
    if (angles.zw) {
      const c = Math.cos(angles.zw), s = Math.sin(angles.zw);
      [z, w] = [z * c - w * s, z * s + w * c];
    }
    return [x, y, z, w];
  }

  // Vibrant cartoon ink palette across 4th dimension W
  function cartoonColor4D(wNorm) {
    const t = Math.max(0, Math.min(1, (wNorm + 1) * 0.5));
    if (t < 0.34) return "#ef3340"; // Shinchan Red
    if (t < 0.67) return "#ff9f1c"; // Sunny Amber
    return "#0096ff"; // Action Mask Blue
  }

  const state = {
    shapeKey: "tesseract",
    wOffset: 0,
    timeSpeed: 1,
    paused: false,
    dragRotX: 0.32,
    dragRotY: 0.48,
    velX: 0,
    velY: 0,
    beamPulse: 0,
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
    const particles = createParticles(36);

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
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      state.velY = dx * 0.009;
      state.velX = dy * 0.009;
      state.dragRotY += state.velY;
      state.dragRotX += state.velX;
    });

    canvas.addEventListener("pointerup", () => {
      dragging = false;
    });

    function drawCartoonStar(cx, cy, r, fillColor, strokeColor, alpha = 1) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fillColor;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a1 = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const a2 = a1 + Math.PI / 5;
        ctx.lineTo(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r);
        ctx.lineTo(cx + Math.cos(a2) * r * 0.46, cy + Math.sin(a2) * r * 0.46);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    let lastTs = performance.now();

    function frame(ts) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      if (!state.paused) {
        const sp = state.timeSpeed;
        state.angles.xw += dt * 0.72 * sp;
        state.angles.yw += dt * 0.46 * sp;
        state.angles.zw += dt * 0.31 * sp;
        state.angles.xy += dt * 0.16 * sp;
      }

      if (!dragging) {
        state.dragRotX += state.velX;
        state.dragRotY += state.velY;
        state.velX *= 0.92;
        state.velY *= 0.92;
      }

      if (state.beamPulse > 0) {
        state.beamPulse = Math.max(0, state.beamPulse - dt * 1.25);
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.56;
      const cy = height * 0.48;
      const baseScale = Math.min(width, height) * 0.31;

      // Cheerful sunny cartoon glow behind the 4D polytope on white
      const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, baseScale * 1.7);
      grad.addColorStop(0, state.beamPulse > 0 ? "rgba(0, 168, 255, 0.22)" : "rgba(255, 212, 38, 0.28)");
      grad.addColorStop(0.6, "rgba(255, 240, 200, 0.16)");
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const activeAngles = {
        xy: state.angles.xy + state.dragRotY * 0.4,
        xz: state.angles.xz + state.dragRotY,
        yz: state.angles.yz + state.dragRotX,
        xw: state.angles.xw,
        yw: state.angles.yw,
        zw: state.angles.zw,
      };

      // Floating cartoon 4D stars & bubbles
      for (const p of particles) {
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
        const alpha = Math.max(0.25, Math.min(0.9, p3 * 0.6));

        if (p.kind === "star") {
          drawCartoonStar(sx, sy, p.size * p3 * 1.1, p.color, "#111827", alpha);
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
          ctx.arc(sx, sy, Math.max(2, p.size * p3 * 0.6), 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      // Main 4D Polytope with Cel-Shaded Cartoon Ink Outlines!
      const shape = SHAPES[state.shapeKey] || SHAPES.tesseract;
      const bounce = Math.sin(ts * 0.004) * 0.05;
      const pulseScale = 1 + state.beamPulse * 0.24 + bounce;

      const projected = shape.verts.map((v) => {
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

      const sortedEdges = shape.edges
        .map(([a, b]) => ({
          a,
          b,
          avgDepth: (projected[a].depth + projected[b].depth) * 0.5,
          avgW: (projected[a].w + projected[b].w) * 0.5,
        }))
        .sort((e1, e2) => e1.avgDepth - e2.avgDepth);

      // Draw crisp cartoon ink under-stroke then vivid color top-stroke
      ctx.lineCap = "round";
      for (const edge of sortedEdges) {
        const p1 = projected[edge.a];
        const p2 = projected[edge.b];
        const col = cartoonColor4D(edge.avgW * 0.75);
        const lw = Math.max(2, Math.min(5.2, edge.avgDepth * 2.1 + state.beamPulse * 2));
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

      // Draw cel-shaded comic vertices
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const col = cartoonColor4D(p.w * 0.85);
        const radius = Math.max(4, Math.min(8.5, p.depth * 3.1));

        ctx.fillStyle = col;
        ctx.strokeStyle = "#111827";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Crisp white cartoon highlight dot
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(p.x - radius * 0.3, p.y - radius * 0.3, Math.max(1.2, radius * 0.28), 0, Math.PI * 2);
        ctx.fill();
      }

      // Action Beam comic shockwave & bursting stars
      if (state.beamPulse > 0) {
        ctx.save();
        ctx.strokeStyle = "#0096ff";
        ctx.lineWidth = 4;
        ctx.setLineDash([12, 8]);
        ctx.globalAlpha = state.beamPulse;
        ctx.beginPath();
        ctx.arc(cx, cy, (1 - state.beamPulse) * baseScale * 2.3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      for (let i = state.burstSparks.length - 1; i >= 0; i--) {
        const sp = state.burstSparks[i];
        sp.x += sp.vx * dt * 60;
        sp.y += sp.vy * dt * 60;
        sp.life -= dt * 1.4;
        if (sp.life <= 0) {
          state.burstSparks.splice(i, 1);
          continue;
        }
        drawCartoonStar(sp.x, sp.y, sp.r * sp.life, sp.color, "#111827", sp.life);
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

  // ── Cursor-tracking Cartoon Eyes ──────────────────────────────────────────
  function initEyeTracking() {
    window.addEventListener("pointermove", (e) => {
      const pupils = document.querySelectorAll(".shinchan-pupil");
      if (!pupils.length) return;
      const nx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight - 0.5) * 2));
      pupils.forEach((p) => {
        p.setAttribute("transform", `translate(${(nx * 2.6).toFixed(2)}, ${(ny * 2.2).toFixed(2)})`);
      });
    });
  }

  // ── 4D Card Spatial Tilt ──────────────────────────────────────────────────
  function init4DTilt() {
    const cards = document.querySelectorAll("[data-tilt-4d]");
    cards.forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = "1";

      card.addEventListener("pointermove", (e) => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - y) * 7;
        const ry = (x - 0.5) * 9;
        card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
        card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
        card.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
      });

      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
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
      initEyeTracking();
      init4DTilt();
      init4DScrollReveal();
    },
    refreshTilt() {
      init4DTilt();
      init4DScrollReveal();
    },
    setShape(key) {
      if (SHAPES[key]) state.shapeKey = key;
    },
    setWOffset(val) {
      state.wOffset = Number(val) || 0;
    },
    setTimeSpeed(val) {
      state.timeSpeed = Number(val);
    },
    togglePause() {
      state.paused = !state.paused;
      return state.paused;
    },
    triggerActionBeam() {
      state.beamPulse = 1;
      state.velY += 0.16;
      state.velX -= 0.09;
      const canvas = document.getElementById("hyper-canvas-4d");
      if (canvas) {
        const w = canvas.clientWidth || 440;
        const h = canvas.clientHeight || 350;
        const cols = ["#ffd426", "#ef3340", "#0096ff", "#10b981", "#ff5ca8"];
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2;
          const spd = 2.6 + Math.random() * 2.8;
          state.burstSparks.push({
            x: w * 0.56,
            y: h * 0.48,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            r: 8 + Math.random() * 6,
            color: cols[i % cols.length],
            life: 1,
          });
        }
      }
    },
  };
})();
