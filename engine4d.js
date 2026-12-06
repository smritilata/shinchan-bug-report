/**
 * engine4d.js — True 4D Mathematical Projection & Spatial-Temporal Animation Engine
 * Projects 4D polytopes (Tesseract, 16-Cell, Clifford Torus) from R^4 -> R^3 -> R^2
 * using 6-plane rotation matrices (XY, XZ, YZ, XW, YW, ZW) plus interactive W-slicing,
 * 4D particle hyperfield, Action-Beam shockwaves, and spring-damped 3D/4D card tilt.
 */

(function () {
  "use strict";

  // ── 4D Geometry Builders ──────────────────────────────────────────────────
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
    return { verts, edges, label: "4D Tesseract (Hypercube)" };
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
        // Connect all pairs except opposite vertices on same axis
        if (Math.floor(i / 2) !== Math.floor(j / 2)) {
          edges.push([i, j]);
        }
      }
    }
    return { verts, edges, label: "4D 16-Cell (Action Crystal)" };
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
    return { verts, edges, label: "4D Clifford Torus (Chocobi Ring)" };
  }

  const SHAPES = {
    tesseract: buildTesseract(),
    orthoplex: build16Cell(),
    torus: buildCliffordTorus(),
  };

  // ── 4D Rotation Helper ────────────────────────────────────────────────────
  function rotate4D(v, angles) {
    let [x, y, z, w] = v;

    // XY
    if (angles.xy) {
      const c = Math.cos(angles.xy), s = Math.sin(angles.xy);
      [x, y] = [x * c - y * s, x * s + y * c];
    }
    // XZ
    if (angles.xz) {
      const c = Math.cos(angles.xz), s = Math.sin(angles.xz);
      [x, z] = [x * c - z * s, x * s + z * c];
    }
    // YZ
    if (angles.yz) {
      const c = Math.cos(angles.yz), s = Math.sin(angles.yz);
      [y, z] = [y * c - z * s, y * s + z * c];
    }
    // XW (True 4th-dimension rotation!)
    if (angles.xw) {
      const c = Math.cos(angles.xw), s = Math.sin(angles.xw);
      [x, w] = [x * c - w * s, x * s + w * c];
    }
    // YW (True 4th-dimension rotation!)
    if (angles.yw) {
      const c = Math.cos(angles.yw), s = Math.sin(angles.yw);
      [y, w] = [y * c - w * s, y * s + w * c];
    }
    // ZW (True 4th-dimension rotation!)
    if (angles.zw) {
      const c = Math.cos(angles.zw), s = Math.sin(angles.zw);
      [z, w] = [z * c - w * s, z * s + w * c];
    }

    return [x, y, z, w];
  }

  function lerpColor(wNorm) {
    // Map wNorm in [-1, 1] across Shinchan Crimson -> Golden Chocobi -> Action Cyan
    const t = Math.max(0, Math.min(1, (wNorm + 1) * 0.5));
    if (t < 0.5) {
      const k = t * 2;
      const r = Math.round(239 + (255 - 239) * k);
      const g = Math.round(51 + (212 - 51) * k);
      const b = Math.round(64 + (38 - 64) * k);
      return `rgb(${r},${g},${b})`;
    }
    const k = (t - 0.5) * 2;
    const r = Math.round(255 + (0 - 255) * k);
    const g = Math.round(212 + (229 - 212) * k);
    const b = Math.round(38 + (255 - 38) * k);
    return `rgb(${r},${g},${b})`;
  }

  // ── Ambient + Hero 4D Canvas Controller ───────────────────────────────────
  const state = {
    shapeKey: "tesseract",
    wOffset: 0,
    timeSpeed: 1,
    paused: false,
    dragRotX: 0.35,
    dragRotY: 0.45,
    velX: 0,
    velY: 0,
    beamPulse: 0,
    angles: { xy: 0.2, xz: 0.3, yz: 0.15, xw: 0, yw: 0, zw: 0 },
  };

  function createParticles(count) {
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push({
        x: (Math.random() - 0.5) * 3.4,
        y: (Math.random() - 0.5) * 3.4,
        z: (Math.random() - 0.5) * 3.4,
        w: (Math.random() - 0.5) * 3.4,
        size: 1.5 + Math.random() * 2.4,
        kind: i % 5 === 0 ? "star" : "dot",
      });
    }
    return list;
  }

  function initHero4DCanvas() {
    const canvas = document.getElementById("hyper-canvas-4d");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const particles = createParticles(56);

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = Math.max(300, rect.width);
      height = Math.max(280, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    // Interactive pointer dragging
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
      state.velY = dx * 0.008;
      state.velX = dy * 0.008;
      state.dragRotY += state.velY;
      state.dragRotX += state.velX;
    });

    canvas.addEventListener("pointerup", () => {
      dragging = false;
    });

    function drawStar(cx, cy, r, color, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a1 = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const a2 = a1 + Math.PI / 5;
        ctx.lineTo(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r);
        ctx.lineTo(cx + Math.cos(a2) * r * 0.45, cy + Math.sin(a2) * r * 0.45);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    let lastTs = performance.now();

    function frame(ts) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      if (!state.paused) {
        const sp = state.timeSpeed;
        state.angles.xw += dt * 0.68 * sp;
        state.angles.yw += dt * 0.43 * sp;
        state.angles.zw += dt * 0.29 * sp;
        state.angles.xy += dt * 0.14 * sp;
      }

      if (!dragging) {
        state.dragRotX += state.velX;
        state.dragRotY += state.velY;
        state.velX *= 0.92;
        state.velY *= 0.92;
      }

      if (state.beamPulse > 0) {
        state.beamPulse = Math.max(0, state.beamPulse - dt * 1.4);
      }

      ctx.clearRect(0, 0, width, height);

      // Subtle radial 4D aura
      const cx = width * 0.5;
      const cy = height * 0.5;
      const baseScale = Math.min(width, height) * 0.31;

      const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, baseScale * 1.85);
      grad.addColorStop(0, state.beamPulse > 0 ? "rgba(0, 229, 255, 0.28)" : "rgba(239, 51, 64, 0.16)");
      grad.addColorStop(0.55, "rgba(255, 212, 38, 0.08)");
      grad.addColorStop(1, "rgba(13, 15, 30, 0)");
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

      // Ambient 4D hyper-particles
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
        const p2 = (baseScale * 1.2) / zDist;
        const sx = cx + x3 * p2;
        const sy = cy + y3 * p2;
        const col = lerpColor(r4[3] * 0.65);
        const alpha = Math.max(0.15, Math.min(0.85, p3 * 0.55));
        if (p.kind === "star") {
          drawStar(sx, sy, p.size * p3 * 1.4, col, alpha);
        } else {
          ctx.fillStyle = col;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(1, p.size * p3 * 0.7), 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      // Main 4D Polytope projection
      const shape = SHAPES[state.shapeKey] || SHAPES.tesseract;
      const projected = shape.verts.map((v) => {
        const pulseScale = 1 + state.beamPulse * 0.24;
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
          x: cx + x3 * baseScale * zFactor * 0.52,
          y: cy + y3 * baseScale * zFactor * 0.52,
          w: r4[3],
          z: z3,
          depth: wFactor * zFactor,
        };
      });

      // Draw edges sorted back-to-front by average depth
      const sortedEdges = shape.edges
        .map(([a, b]) => ({
          a,
          b,
          avgDepth: (projected[a].depth + projected[b].depth) * 0.5,
          avgW: (projected[a].w + projected[b].w) * 0.5,
        }))
        .sort((e1, e2) => e1.avgDepth - e2.avgDepth);

      for (const edge of sortedEdges) {
        const p1 = projected[edge.a];
        const p2 = projected[edge.b];
        const col = lerpColor(edge.avgW * 0.75);
        ctx.strokeStyle = col;
        ctx.globalAlpha = Math.max(0.22, Math.min(0.95, edge.avgDepth * 0.55));
        ctx.lineWidth = Math.max(1.1, Math.min(3.4, edge.avgDepth * 1.45 + state.beamPulse * 1.8));
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Draw vertices with 4D glow halos
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const col = lerpColor(p.w * 0.8);
        const radius = Math.max(2.6, Math.min(6.8, p.depth * 2.5));
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();

        if (shape === SHAPES.tesseract && i % 2 === 0) {
          ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius + 3.2 + state.beamPulse * 6, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Action Beam shockwave ring
      if (state.beamPulse > 0) {
        ctx.strokeStyle = `rgba(0, 229, 255, ${state.beamPulse * 0.85})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, (1 - state.beamPulse) * baseScale * 2.2, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Telemetry readout hook
      const hud = document.getElementById("hyper-telemetry");
      if (hud) {
        hud.textContent = `XW:${(activeAngles.xw % 6.28).toFixed(2)} | YW:${(
          activeAngles.yw % 6.28
        ).toFixed(2)} | W-Slice:${state.wOffset >= 0 ? "+" : ""}${state.wOffset.toFixed(2)}`;
      }

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  // ── 4D Card Spatial Tilt + Specular Sheen ─────────────────────────────────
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
        const rx = (0.5 - y) * 9;
        const ry = (x - 0.5) * 11;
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

  // ── 4D Scroll-Temporal Entrance Observer ──────────────────────────────────
  function init4DScrollReveal() {
    const els = document.querySelectorAll(".reveal-4d");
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
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    els.forEach((el) => io.observe(el));
  }

  // ── Public API ────────────────────────────────────────────────────────────
  window.Shinchan4D = {
    init() {
      initHero4DCanvas();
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
      state.velY += 0.14;
      state.velX -= 0.08;
    },
    getShapeLabel(key) {
      return (SHAPES[key] || SHAPES.tesseract).label;
    },
  };
})();
