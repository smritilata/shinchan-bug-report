/**
 * app.js — Interactive White, Pink & Blue 2D Cartoon Shinchan QA Portfolio Controller
 */

(function () {
  "use strict";

  const SHINCHAN_QUIPS = [
    "Action Beam QA! Hover any O1–O7 bubble or click me for QA tips!",
    "Remember: Observations are NOT confirmed bugs until reproduced!",
    "Whoa! Check Obs 5 & Obs 6 — Triage FIRST before Mom finds out!",
    "97 vs 87? Even Shiro knows which Chocobi pile is bigger!",
    "Pink & Blue Cartoon Power! Click the capsule to replay the summon!",
  ];

  const COMIC_POPS = [
    "ZAP! ACTION BEAM!",
    "BOING! QA MODE!",
    "ACTION BLUE!!",
    "CHOCOBI PINK!",
    "POW! RETEST!!",
  ];

  let quipIdx = 0;
  let currentFilter = "all";
  let currentTimePhase = "all";
  let trialStates = [null, null, null, null, null];
  let isOpening = false;
  let isSummoned = false;
  let currentCostume = "classic";

  // ── Full-Screen Particle Canvas Burst Engine (Pink, Blue & Pastel) ───────
  const burstCanvas = document.getElementById("burst-canvas");
  const burstCtx = burstCanvas ? burstCanvas.getContext("2d") : null;
  let burstParticles = [];
  let burstAnimId = null;

  function resizeBurstCanvas() {
    if (!burstCanvas) return;
    burstCanvas.width = window.innerWidth;
    burstCanvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeBurstCanvas);
  resizeBurstCanvas();

  class BurstParticle {
    constructor(x, y, customColor) {
      this.x = x;
      this.y = y;
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 10 + 4;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.radius = Math.random() * 4.5 + 2.2;
      this.life = 1.0;
      this.decay = Math.random() * 0.024 + 0.015;
      const palette = ["#ff4d9d", "#38bdf8", "#a855f7", "#0ea5e9", "#f472b6", "#ffffff"];
      this.color = customColor || palette[Math.floor(Math.random() * palette.length)];
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.vy += 0.13;
      this.vx *= 0.97;
      this.life -= this.decay;
    }

    draw(ctx) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.life);
      ctx.fillStyle = this.color;
      ctx.strokeStyle = "#1e1b4b";
      ctx.lineWidth = 1.1;
      ctx.shadowBlur = 8;
      ctx.shadowColor = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function spawnBurst(originX, originY, color = null, count = 48) {
    if (!burstCtx) return;
    for (let i = 0; i < count; i++) {
      burstParticles.push(new BurstParticle(originX, originY, color));
    }
    if (!burstAnimId) {
      renderBurstParticles();
    }
  }

  function renderBurstParticles() {
    if (!burstCtx || !burstCanvas) return;
    burstCtx.clearRect(0, 0, burstCanvas.width, burstCanvas.height);
    burstParticles = burstParticles.filter((p) => p.life > 0);
    burstParticles.forEach((p) => {
      p.update();
      p.draw(burstCtx);
    });
    if (burstParticles.length > 0) {
      burstAnimId = requestAnimationFrame(renderBurstParticles);
    } else {
      burstCtx.clearRect(0, 0, burstCanvas.width, burstCanvas.height);
      burstAnimId = null;
    }
  }

  function burstFromElement(el, color = null, count = 30) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    spawnBurst(r.left + r.width / 2, r.top + r.height / 2, color, count);
  }

  // Edge flood-fill white-to-transparent cutout so white socks/fur stay pure white
  // while outer #FFFFFF background becomes 100% transparent over the Pink/Blue stage.
  const cutoutCache = new Map();
  const cutoutPending = new Map();

  function applyCleanCutout(imgEl, src) {
    if (!imgEl) return;
    if (cutoutCache.has(src)) {
      imgEl.src = cutoutCache.get(src);
      return;
    }
    if (cutoutPending.has(src)) {
      cutoutPending.get(src).push(imgEl);
      return;
    }
    cutoutPending.set(src, [imgEl]);
    const loader = new Image();
    loader.onload = () => {
      try {
        const size = 440;
        const c = document.createElement("canvas");
        c.width = size;
        c.height = size;
        const ctx = c.getContext("2d");
        ctx.drawImage(loader, 0, 0, size, size);
        const imgData = ctx.getImageData(0, 0, size, size);
        const d = imgData.data;
        const visited = new Uint8Array(size * size);
        const stack = [0, size - 1, (size - 1) * size, size * size - 1];

        const isNearWhite = (idx) => {
          const p = idx * 4;
          return d[p] > 236 && d[p + 1] > 236 && d[p + 2] > 236;
        };

        while (stack.length) {
          const idx = stack.pop();
          if (idx < 0 || idx >= size * size || visited[idx]) continue;
          visited[idx] = 1;
          if (!isNearWhite(idx)) continue;
          d[idx * 4 + 3] = 0; // transparent
          const x = idx % size;
          const y = (idx / size) | 0;
          if (x > 0) stack.push(idx - 1);
          if (x < size - 1) stack.push(idx + 1);
          if (y > 0) stack.push(idx - size);
          if (y < size - 1) stack.push(idx + size);
        }

        // Find tight bounding box of non-transparent pixels
        let minX = size, minY = size, maxX = 0, maxY = 0;
        for (let y = 0; y < size; y++) {
          for (let x = 0; x < size; x++) {
            if (d[(y * size + x) * 4 + 3] > 20) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        ctx.putImageData(imgData, 0, 0);

        const pad = 6;
        const bw = Math.max(10, maxX - minX + pad * 2);
        const bh = Math.max(10, maxY - minY + pad * 2);
        const out = document.createElement("canvas");
        out.width = bw;
        out.height = bh;
        out.getContext("2d").drawImage(c, Math.max(0, minX - pad), Math.max(0, minY - pad), bw, bh, 0, 0, bw, bh);

        const dataUrl = out.toDataURL("image/png");
        cutoutCache.set(src, dataUrl);
        const targets = cutoutPending.get(src) || [];
        targets.forEach((el) => { el.src = dataUrl; });
        cutoutPending.delete(src);
      } catch {
        const targets = cutoutPending.get(src) || [];
        targets.forEach((el) => { el.src = src; });
        cutoutPending.delete(src);
      }
    };
    loader.src = src;
  }

  function renderHeroAndMeta() {
    const { meta } = window.REPORT_DATA;
    const metaGrid = document.getElementById("report-meta-grid");
    if (metaGrid) {
      metaGrid.innerHTML = `
        <div class="meta-tile"><span class="meta-label">Prepared by</span><span class="meta-value">${meta.preparedBy}</span></div>
        <div class="meta-tile"><span class="meta-label">Location</span><span class="meta-value">${meta.location}</span></div>
        <div class="meta-tile full-span"><span class="meta-label">Profile</span><span class="meta-value">${meta.profile}</span></div>
        <div class="meta-tile"><span class="meta-label">Product tested</span><span class="meta-value">${meta.productTested}</span></div>
        <div class="meta-tile"><span class="meta-label">Testing window</span><span class="meta-value">${meta.testingWindow}</span></div>
        <div class="meta-tile full-span"><span class="meta-label">Coverage</span><span class="meta-value">${meta.coverage}</span></div>
        <div class="meta-tile full-span"><span class="meta-label">Report status</span><span class="meta-value">${meta.reportStatus}</span></div>
      `;
    }

    const shinchanEl = document.getElementById("shinchan-actor");
    if (shinchanEl) {
      shinchanEl.innerHTML = `<img id="shinchan-hero-img" src="./assets/shinchan-hero.jpg?v=20261206-6" alt="Shinchan character illustration" />`;
      applyCleanCutout(document.getElementById("shinchan-hero-img"), "./assets/shinchan-hero.jpg?v=20261206-6");
    }

    const shiroEl = document.getElementById("shiro-actor");
    if (shiroEl) {
      shiroEl.innerHTML = `<img id="shiro-pet-img" src="./assets/shiro-pet.jpg?v=20261206-6" alt="Shiro puppy illustration" />`;
      applyCleanCutout(document.getElementById("shiro-pet-img"), "./assets/shiro-pet.jpg?v=20261206-6");
    }

    const profileAvatar = document.getElementById("profile-shinchan-avatar");
    if (profileAvatar) {
      profileAvatar.innerHTML = `<img id="profile-hero-img" class="profile-avatar-img" src="./assets/shinchan-hero.jpg?v=20261206-6" alt="Shinchan QA Avatar" />`;
      applyCleanCutout(document.getElementById("profile-hero-img"), "./assets/shinchan-hero.jpg?v=20261206-6");
    }
  }

  function renderSummaryAndScope() {
    const data = window.REPORT_DATA;
    document.getElementById("purpose-text").textContent = data.purpose;
    document.getElementById("approach-text").textContent = data.approach;
    document.getElementById("exec-lead").textContent = data.executiveSummary.lead;

    const notesWrap = document.getElementById("exec-notes");
    notesWrap.innerHTML = data.executiveSummary.notes
      .map((n) => `<div class="disclaimer-pill">${n}</div>`)
      .join("");

    document.getElementById("fig-1-container").innerHTML = window.ShinchanDiagrams.render("fig-1");
    document.getElementById("fig-2-container").innerHTML = window.ShinchanDiagrams.render("fig-2");

    const scopeBody = document.getElementById("scope-table-body");
    scopeBody.innerHTML = data.scopeTable
      .map(
        (row) => `
        <tr>
          <td><strong>${row.dimension}</strong></td>
          <td>${row.detail}</td>
        </tr>
      `
      )
      .join("");
  }

  function getPhaseKeys(phase) {
    if (phase === "observed") return ["Scenario", "Observed", "Actual result"];
    if (phase === "expected") return ["Expected / question", "Expected result", "Pass criteria"];
    if (phase === "evidence") return ["Reproducibility", "Reproducibility checklist", "Evidence available / needed", "Evidence to capture"];
    if (phase === "followup") return ["Recommended follow-up", "Potential business impact", "Test steps"];
    return [];
  }

  function renderObservations() {
    const container = document.getElementById("observations-list");
    const highlightKeys = getPhaseKeys(currentTimePhase);

    const filtered = window.REPORT_DATA.observations.filter((obs) => {
      if (currentFilter === "all") return true;
      if (currentFilter === "first") return obs.triage === "First";
      return obs.theme === currentFilter;
    });

    container.innerHTML = filtered
      .map((obs) => {
        const fieldsHtml = Object.entries(obs.fields)
          .map(([label, text]) => {
            const isHi = highlightKeys.includes(label);
            const lane = ["Scenario", "Observed", "Actual result"].includes(label)
              ? "observed"
              : ["Expected / question", "Expected result", "Pass criteria", "Recommended follow-up"].includes(label)
              ? "expected"
              : "";
            return `
              <div class="obs-field ${isHi ? "highlight-phase" : ""}" ${lane ? `data-field-lane="${lane}"` : ""}>
                <span class="obs-field-label">${label}</span>
                <p class="obs-field-text">${text}</p>
              </div>
            `;
          })
          .join("");

        return `
          <article class="obs-card reveal-2d in-2d" id="${obs.id}">
            <header class="obs-card-head">
              <div class="obs-title-group">
                <span class="obs-num">${obs.number}</span>
                <h3 class="obs-title">${obs.title}</h3>
              </div>
              <div class="obs-badges">
                <span class="status-note-pill">${obs.themeLabel}</span>
                <span class="tier-pill ${obs.triageClass}">Triage: ${obs.triage}</span>
              </div>
            </header>
            <div class="obs-body">
              <div class="disclaimer-pill" style="margin:0;">
                <strong>Status:</strong> ${obs.statusTag} &nbsp;|&nbsp;
                <strong>Shinchan Note:</strong> "${obs.shinchanQuip}"
              </div>
              <div class="obs-fields-grid">${fieldsHtml}</div>
              <div class="diagram-box">
                <div class="diagram-head">
                  <span class="diagram-caption">${obs.figureCaption}</span>
                  <span class="kicker-badge blue" style="font-size:0.68rem;">Animated Flow</span>
                </div>
                <div class="diagram-svg-wrap">
                  ${window.ShinchanDiagrams.render(obs.figureId)}
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    window.Shinchan2D?.refresh();
    bindCardDiagramSync();
  }

  function bindCardDiagramSync() {
    document.querySelectorAll(".obs-card").forEach((card) => {
      const box = card.querySelector(".diagram-box");
      if (!box) return;
      card.querySelectorAll("[data-field-lane]").forEach((field) => {
        field.addEventListener("pointerenter", () => {
          box.classList.remove("lane-observed", "lane-expected");
          box.classList.add(`lane-${field.dataset.fieldLane}`);
        });
        field.addEventListener("pointerleave", () => {
          box.classList.remove("lane-observed", "lane-expected");
        });
      });
    });
  }

  function renderImpactTriageQuestions() {
    const data = window.REPORT_DATA;

    document.getElementById("impact-table-body").innerHTML = data.businessImpact
      .map(
        (r) => `
        <tr>
          <td><strong>${r.area}</strong></td>
          <td>${r.dimension}</td>
          <td>${r.consequence}</td>
        </tr>
      `
      )
      .join("");

    document.getElementById("triage-table-body").innerHTML = data.triageOrder
      .map(
        (r) => `
        <tr>
          <td><span class="tier-pill ${r.tierClass}">${r.order}</span></td>
          <td><strong>${r.area}</strong></td>
          <td>${r.reason}</td>
        </tr>
      `
      )
      .join("");

    document.getElementById("fig-10-container").innerHTML = window.ShinchanDiagrams.render("fig-10");
    document.getElementById("fig-11-container").innerHTML = window.ShinchanDiagrams.render("fig-11");

    document.getElementById("questions-grid").innerHTML = data.questionsForOwner
      .map(
        (q, idx) => `
        <div class="question-card reveal-2d">
          <div class="q-num">Q${idx + 1}</div>
          <div>${q}</div>
        </div>
      `
      )
      .join("");

    document.getElementById("tester-bg-text").textContent = data.testerBackground;
    document.getElementById("conclusion-text").textContent = data.conclusion;
  }

  function updateRetestSimulatorUI() {
    const btns = document.querySelectorAll(".trial-btn");
    let reproCount = 0;
    let nonCount = 0;
    btns.forEach((btn, idx) => {
      const st = trialStates[idx];
      btn.classList.remove("reproduced", "not-reproduced");
      if (st === true) {
        btn.classList.add("reproduced");
        btn.textContent = `Trial ${idx + 1}: Reproduced`;
        reproCount++;
      } else if (st === false) {
        btn.classList.add("not-reproduced");
        btn.textContent = `Trial ${idx + 1}: Not Repro`;
        nonCount++;
      } else {
        btn.textContent = `Trial ${idx + 1}: Pending`;
      }
    });

    const outcome = document.getElementById("retest-outcome");
    const completed = reproCount + nonCount;
    window.Shinchan2D?.setTrialColors([...trialStates]);
    if (completed === 0) {
      outcome.textContent =
        "Click the 5 trial buttons above to simulate the Figure 11 reproduction workflow across 5 attempts.";
    } else if (completed < 5) {
      outcome.textContent = `${completed}/5 attempts logged (${reproCount} reproduced, ${nonCount} not reproduced). Complete all 5 attempts to reach the triage decision.`;
    } else if (reproCount === 5) {
      window.Shinchan2D?.triggerActionBeam();
      outcome.textContent =
        "Decision (5/5 reproduced): Mark reproducible; capture prompt, transcript, recording & action ID/log and share with product owner.";
    } else {
      outcome.textContent = `Decision (${reproCount}/5 reproduced): Mark pass or blocked; record open questions for the product/QA owner.`;
    }
  }

  // ── Pokémon-style 2D Capsule Summon State Machine ─────────────────────────
  function summonShinchanStage() {
    const summonStage = document.getElementById("summon-stage");
    const mainCapsule = document.getElementById("main-capsule");
    const stageCard = document.getElementById("stage-2d-card");
    if (isOpening || isSummoned || !summonStage) return;
    isOpening = true;

    window.ShinchanAudio?.playBallClick();
    window.ShinchanAudio?.playBallWobble();
    if (mainCapsule) mainCapsule.classList.add("ball-shaking");

    setTimeout(() => {
      if (mainCapsule) mainCapsule.classList.remove("ball-shaking");
      summonStage.className = "hero-summon-col stage-opening";

      let cx = window.innerWidth * 0.7;
      let cy = 320;
      if (mainCapsule) {
        const rect = mainCapsule.getBoundingClientRect();
        cx = rect.left + rect.width / 2;
        cy = rect.top + rect.height / 2;
      }
      spawnBurst(cx, cy, null, 75);
      window.ShinchanAudio?.playBallRelease();

      setTimeout(() => {
        summonStage.className = "hero-summon-col stage-opened";
        isSummoned = true;
        isOpening = false;
        window.Shinchan2D?.resize();
        window.Shinchan2D?.triggerActionBeam();
        window.ShinchanAudio?.playVictoryJingle();

        setTimeout(() => {
          if (stageCard) burstFromElement(stageCard, "#38bdf8", 30);
        }, 180);
      }, 420);
    }, 380);
  }

  function resetSummonStage() {
    const summonStage = document.getElementById("summon-stage");
    if (!summonStage) return;
    summonStage.className = "hero-summon-col stage-closed";
    isSummoned = false;
    isOpening = false;
    window.ShinchanAudio?.playBallClick();
  }

  function skipSummonStage() {
    const summonStage = document.getElementById("summon-stage");
    if (!summonStage) return;
    summonStage.className = "hero-summon-col stage-opened";
    isSummoned = true;
    isOpening = false;
    window.Shinchan2D?.resize();
    window.ShinchanAudio?.playVictoryJingle();
  }

  function bindInteractions() {
    document.querySelector(".capsule-box")?.addEventListener("click", () => {
      if (!isSummoned) summonShinchanStage();
    });
    document.getElementById("main-capsule")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!isSummoned) summonShinchanStage();
      }
    });
    document.getElementById("trigger-summon-btn")?.addEventListener("click", summonShinchanStage);
    document.getElementById("replay-summon-btn")?.addEventListener("click", resetSummonStage);
    document.getElementById("skip-summon-btn")?.addEventListener("click", skipSummonStage);

    document.getElementById("floating-capsule")?.addEventListener("click", (e) => {
      burstFromElement(e.currentTarget, "#ff4d9d", 30);
      window.ShinchanAudio?.playBallClick();
      window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(() => {
        if (!isSummoned) {
          summonShinchanStage();
        } else {
          resetSummonStage();
          setTimeout(summonShinchanStage, 320);
        }
      }, 360);
    });

    window.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      if (e.code === "Space" && !isSummoned && window.scrollY < 380 && tag !== "INPUT" && tag !== "TEXTAREA") {
        e.preventDefault();
        summonShinchanStage();
      }
    });

    document.querySelectorAll("[data-costume-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentCostume = btn.dataset.costumeBtn;
        document.body.setAttribute("data-costume", currentCostume);
        document.querySelectorAll("[data-costume-btn]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const shinchanImg = document.getElementById("shinchan-hero-img");
        if (shinchanImg) {
          shinchanImg.style.filter =
            currentCostume === "actionmask"
              ? "hue-rotate(195deg) saturate(1.1)"
              : currentCostume === "chocobi"
              ? "saturate(1.2)"
              : "none";
        }
        burstFromElement(btn, currentCostume === "actionmask" ? "#38bdf8" : "#ff4d9d", 30);
        window.ShinchanAudio?.playChocobiPop();
      });
    });

    const sfxBtn = document.getElementById("sfx-toggle-btn");
    if (sfxBtn) {
      sfxBtn.addEventListener("click", () => {
        const on = window.ShinchanAudio?.toggle();
        sfxBtn.classList.toggle("active", on);
        sfxBtn.textContent = on ? "🔊 SFX" : "🔇 Muted";
      });
    }

    document.querySelectorAll("[data-scene]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-scene]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        window.Shinchan2D?.setSceneMode(btn.dataset.scene);
        burstFromElement(btn, "#38bdf8", 24);
        window.ShinchanAudio?.playChocobiPop();
      });
    });

    const speedSlider = document.getElementById("speed-2d-slider");
    if (speedSlider) {
      speedSlider.addEventListener("input", (e) => {
        window.Shinchan2D?.setSpeed(e.target.value);
      });
    }

    const pauseBtn = document.getElementById("pause-2d-btn");
    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => {
        const paused = window.Shinchan2D?.togglePause();
        pauseBtn.textContent = paused ? "Resume" : "Pause";
      });
    }

    function fireBeam() {
      if (!isSummoned) {
        summonShinchanStage();
        return;
      }
      window.Shinchan2D?.triggerActionBeam();
      window.ShinchanAudio?.playActionBeam();
      const stageCard = document.getElementById("stage-2d-card");
      if (stageCard) burstFromElement(stageCard, null, 42);
      quipIdx = (quipIdx + 1) % SHINCHAN_QUIPS.length;
      const bubble = document.getElementById("shinchan-bubble");
      if (bubble) bubble.textContent = SHINCHAN_QUIPS[quipIdx];

      const shinchanEl = document.getElementById("shinchan-actor");
      if (shinchanEl) {
        shinchanEl.classList.remove("boing");
        void shinchanEl.offsetWidth;
        shinchanEl.classList.add("boing");
        setTimeout(() => {
          shinchanEl.classList.remove("boing");
        }, 700);
      }

      const pop = document.getElementById("comic-pop-badge");
      if (pop) {
        pop.textContent = COMIC_POPS[quipIdx % COMIC_POPS.length];
        pop.classList.remove("show");
        void pop.offsetWidth;
        pop.classList.add("show");
      }
    }

    document.getElementById("action-beam-btn")?.addEventListener("click", fireBeam);
    document.getElementById("shinchan-actor")?.addEventListener("click", fireBeam);

    function updateScenePills(sceneKey) {
      document.querySelectorAll("[data-scene]").forEach((b) => {
        b.classList.toggle("active", b.dataset.scene === sceneKey);
      });
    }

    document.querySelectorAll("[data-obs-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-obs-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.dataset.obsFilter;
        renderObservations();
        burstFromElement(btn, "#ff4d9d", 20);
        window.ShinchanAudio?.playChocobiPop();

        if (currentFilter === "first") {
          window.Shinchan2D?.setSceneMode("bugs");
          updateScenePills("bugs");
          const bubble = document.getElementById("shinchan-bubble");
          if (bubble) bubble.textContent = "Triage First Alert! Checking Obs 5 & Obs 6!";
        } else if (currentFilter === "async" || currentFilter === "control") {
          window.Shinchan2D?.setSceneMode("action");
          updateScenePills("action");
        } else {
          window.Shinchan2D?.setSceneMode("chocobi");
          updateScenePills("chocobi");
        }
      });
    });

    document.querySelectorAll("[data-time-phase]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-time-phase]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentTimePhase = btn.dataset.timePhase;
        renderObservations();
        window.ShinchanAudio?.playChocobiPop();
      });
    });

    document.querySelectorAll(".trial-btn").forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        const cur = trialStates[idx];
        trialStates[idx] = cur === null ? true : cur === true ? false : null;
        updateRetestSimulatorUI();
        burstFromElement(btn, trialStates[idx] ? "#38bdf8" : "#ff4d9d", 20);
        window.ShinchanAudio?.playRetestStep(idx);
      });
    });

    document.getElementById("reset-trials-btn")?.addEventListener("click", () => {
      trialStates = [null, null, null, null, null];
      updateRetestSimulatorUI();
    });

    document.getElementById("copy-questions-btn")?.addEventListener("click", async (e) => {
      const text = window.REPORT_DATA.questionsForOwner
        .map((q, i) => `${i + 1}. ${q}`)
        .join("\n");
      try {
        await navigator.clipboard.writeText(text);
        e.target.textContent = "Copied 7 Questions!";
        setTimeout(() => {
          e.target.textContent = "Copy All 7 Questions";
        }, 2000);
      } catch {
        e.target.textContent = "Copy manually from cards";
      }
    });

    // Subtle responsive cartoon lean on cursor movement
    let headTargetRot = 0;
    let headCurRot = 0;
    window.addEventListener("pointermove", (e) => {
      const nx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth - 0.5) * 2));
      headTargetRot = nx * 4.5;
    });

    function animateCartoonTilt() {
      headCurRot += (headTargetRot - headCurRot) * 0.12;
      const img = document.getElementById("shinchan-hero-img");
      if (img && !img.parentElement.classList.contains("boing")) {
        img.style.transform = `rotate(${headCurRot.toFixed(2)}deg)`;
      }
      requestAnimationFrame(animateCartoonTilt);
    }
    requestAnimationFrame(animateCartoonTilt);

    window.addEventListener(
      "scroll",
      () => {
        const fill = document.getElementById("scroll-progress-fill");
        if (!fill) return;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
        fill.style.width = `${pct.toFixed(1)}%`;
      },
      { passive: true }
    );
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderHeroAndMeta();
    renderSummaryAndScope();
    renderObservations();
    renderImpactTriageQuestions();
    updateRetestSimulatorUI();
    bindInteractions();
    window.Shinchan2D?.init();
  });
})();
