/**
 * engine2d.js — Pure 2D Cartoon Animation Engine for Shinchan QA Portfolio
 * Renders a vibrant flat 2D cel-shaded Kasukabe QA scene on <canvas>:
 * - Floating 2D Chocobi stars, Action Mask rings, and QA Bug targets (Obs 1-7)
 * - Cartoon 2D Action Beam wave fired from Shinchan's hand
 * - Interactive hover tooltips & click-to-squash cartoon targets
 * - Smooth 2D scroll-reveal observer (no 3D perspective transforms)
 */

(function () {
  "use strict";

  const QA_BADGES = [
    { label: "OBS-1: Grounding", color: "#ff4d9d" },
    { label: "OBS-2: 97 vs 87", color: "#a855f7" },
    { label: "OBS-3: 1 vs 13", color: "#38bdf8" },
    { label: "OBS-4: Async Ping", color: "#0ea5e9" },
    { label: "OBS-5: Reminder", color: "#ec4899" },
    { label: "OBS-6: Interrupt", color: "#6366f1" },
    { label: "OBS-7: Retry", color: "#60a5fa" },
  ];

  const state = {
    sceneMode: "chocobi", // chocobi | action | bugs
    speed: 1,
    paused: false,
    beamPulse: 0,
    pointerX: -999,
    pointerY: -999,
    trialStates: [null, null, null, null, null],
    sparks: [],
    nodes: [],
  };

  function initNodes(width, height) {
    const cx = width * 0.58;
    const cy = height * 0.46;
    state.nodes = QA_BADGES.map((b, i) => {
      const angle = (i / QA_BADGES.length) * Math.PI * 2;
      return {
        label: b.label,
        color: b.color,
        baseAngle: angle,
        orbitR: i % 2 === 0 ? 105 : 74,
        x: cx + Math.cos(angle) * 90,
        y: cy + Math.sin(angle) * 70,
        r: 17,
        squash: 0,
      };
    });
  }

  function initHero2DCanvas() {
    const canvas = document.getElementById("stage-canvas-2d");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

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
      if (state.nodes.length === 0) initNodes(width, height);
    }

    resize();
    window.addEventListener("resize", resize);

    canvas.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      state.pointerX = e.clientX - r.left;
      state.pointerY = e.clientY - r.top;
    });

    canvas.addEventListener("pointerleave", () => {
      state.pointerX = -999;
      state.pointerY = -999;
    });

    canvas.addEventListener("click", () => {
      state.nodes.forEach((n) => {
        if (Math.hypot(n.x - state.pointerX, n.y - state.pointerY) < n.r + 12) {
          n.squash = 1;
          spawn2DSparks(n.x, n.y, n.color, 10);
        }
      });
    });

    function spawn2DSparks(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const spd = 2 + Math.random() * 3.5;
        state.sparks.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 1.2,
          r: 6 + Math.random() * 5,
          color: color || "#ffd426",
          life: 1,
          rot: Math.random() * Math.PI,
        });
      }
    }

    function drawStar(cx, cy, r, fill, stroke, rot = 0, alpha = 1) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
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

    function drawCartoonEmblem(cx, cy, r, t) {
      ctx.save();
      ctx.translate(cx, cy);
      const bob = Math.sin(t * 2.6) * 5;
      ctx.translate(0, bob);

      // Outer 2D comic starburst ring
      ctx.fillStyle = state.sceneMode === "action" ? "#e0f2fe" : "#fce7f3";
      ctx.strokeStyle = "#1e1b4b";
      ctx.lineWidth = 3;
      ctx.beginPath();
      const spikes = 12;
      for (let i = 0; i < spikes * 2; i++) {
        const ang = (i * Math.PI) / spikes + t * 0.4;
        const rad = i % 2 === 0 ? r + 10 : r - 2;
        if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner 2D badge
      ctx.fillStyle = state.sceneMode === "bugs" ? "#ec4899" : state.sceneMode === "action" ? "#0ea5e9" : "#ff4d9d";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "800 15px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const text = state.sceneMode === "action" ? "BEAM!" : state.sceneMode === "bugs" ? "QA!" : "GO!";
      ctx.fillText(text, 0, 1);
      ctx.restore();
    }

    let time = 0;
    let lastTs = performance.now();

    function frame(ts) {
      const rect = canvas.parentElement.getBoundingClientRect();
      if (rect.width > 10 && Math.abs(rect.width - width) > 2) {
        resize();
      }

      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (!state.paused) time += dt * state.speed;
      if (state.beamPulse > 0) state.beamPulse = Math.max(0, state.beamPulse - dt * 1.4);

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.58;
      const cy = height * 0.48;

      // Soft 2D cartoon rings behind emblem
      ctx.save();
      ctx.strokeStyle = "rgba(17, 24, 39, 0.14)";
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.arc(cx, cy, 108, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 74, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Center 2D cartoon badge
      drawCartoonEmblem(cx, cy, 42 + state.beamPulse * 12, time);

      // Orbiting 2D QA Observation Bubbles
      let hoveredNode = null;
      state.nodes.forEach((n, idx) => {
        const ang = n.baseAngle + time * (idx % 2 === 0 ? 0.55 : -0.45);
        n.x = cx + Math.cos(ang) * n.orbitR * 1.18;
        n.y = cy + Math.sin(ang) * n.orbitR * 0.85;
        if (n.squash > 0) n.squash = Math.max(0, n.squash - dt * 3);

        const isHover = Math.hypot(n.x - state.pointerX, n.y - state.pointerY) < n.r + 8;
        if (isHover) hoveredNode = n;

        let fillCol = n.color;
        if (idx < 5 && state.trialStates[idx] !== null) {
          fillCol = state.trialStates[idx] ? "#38bdf8" : "#ec4899";
        }

        const scaleX = 1 + n.squash * 0.35 + (isHover ? 0.15 : 0);
        const scaleY = 1 - n.squash * 0.25 + (isHover ? 0.15 : 0);

        ctx.save();
        ctx.translate(n.x, n.y);
        ctx.scale(scaleX, scaleY);

        // Connector line to center
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = "rgba(17, 24, 39, 0.18)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(n.x, n.y);
        ctx.stroke();

        ctx.translate(n.x, n.y);
        ctx.scale(scaleX, scaleY);
        ctx.fillStyle = fillCol;
        ctx.strokeStyle = "#111827";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, n.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Crisp 2D number label
        ctx.fillStyle = "#ffffff";
        ctx.font = "800 11px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`O${idx + 1}`, 0, 1);
        ctx.restore();
      });

      // Hover label pill
      if (hoveredNode) {
        ctx.font = "700 11px 'JetBrains Mono', monospace";
        const tw = ctx.measureText(hoveredNode.label).width + 16;
        const tx = Math.min(width - tw - 8, Math.max(8, hoveredNode.x - tw / 2));
        const ty = Math.max(8, hoveredNode.y - 38);
        ctx.fillStyle = "#fce7f3";
        ctx.strokeStyle = "#1e1b4b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(tx, ty, tw, 22, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#1e1b4b";
        ctx.fillText(hoveredNode.label, tx + 8, ty + 15);
      }

      // 2D Cartoon Action Beam wave from Shinchan's hand
      if (state.beamPulse > 0.05) {
        const bx = 112;
        const by = height - 78;
        ctx.save();
        ctx.globalAlpha = Math.min(1, state.beamPulse * 1.1);
        ctx.strokeStyle = "#1e1b4b";
        ctx.lineWidth = 13 * state.beamPulse;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(cx, cy);
        ctx.stroke();

        ctx.strokeStyle = "#ff4d9d";
        ctx.lineWidth = 8 * state.beamPulse;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(cx, cy);
        ctx.stroke();

        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 3 * state.beamPulse;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(cx, cy);
        ctx.stroke();
        ctx.restore();
      }

      // 2D Sparks
      for (let i = state.sparks.length - 1; i >= 0; i--) {
        const sp = state.sparks[i];
        sp.x += sp.vx * dt * 60;
        sp.y += sp.vy * dt * 60;
        sp.vy += 0.12 * dt * 60;
        sp.rot += 0.12 * dt * 60;
        sp.life -= dt * 1.2;
        if (sp.life <= 0) {
          state.sparks.splice(i, 1);
          continue;
        }
        drawStar(sp.x, sp.y, sp.r * sp.life, sp.color, "#111827", sp.rot, sp.life);
      }

      const hud = document.getElementById("stage-telemetry");
      if (hud) {
        hud.textContent = `SCENE: ${state.sceneMode.toUpperCase()} | SPEED: ${state.speed.toFixed(1)}x`;
      }

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  function init2DScrollReveal() {
    const els = document.querySelectorAll(".reveal-2d:not(.in-2d)");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in-2d"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-2d");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "120px 0px 120px 0px" }
    );
    els.forEach((el) => io.observe(el));
  }

  window.Shinchan2D = {
    init() {
      initHero2DCanvas();
      init2DScrollReveal();
    },
    refresh() {
      init2DScrollReveal();
    },
    resize() {
      window.dispatchEvent(new Event("resize"));
    },
    setSceneMode(mode) {
      state.sceneMode = mode || "chocobi";
    },
    setSpeed(val) {
      state.speed = Number(val);
    },
    setTrialColors(arr) {
      state.trialStates = arr;
    },
    togglePause() {
      state.paused = !state.paused;
      return state.paused;
    },
    triggerActionBeam() {
      state.beamPulse = 1;
      const canvas = document.getElementById("stage-canvas-2d");
      if (!canvas) return;
      const cx = (canvas.clientWidth || 440) * 0.58;
      const cy = (canvas.clientHeight || 350) * 0.48;
      const cols = ["#ff4d9d", "#38bdf8", "#a855f7", "#0ea5e9", "#f472b6"];
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const spd = 2.5 + Math.random() * 3;
        state.sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 1.3,
          r: 7 + Math.random() * 5,
          color: cols[i % cols.length],
          life: 1,
          rot: Math.random() * Math.PI,
        });
      }
    },
  };
})();
