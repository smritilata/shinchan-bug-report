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
    "Pink & Blue 2D Cartoon Power! Click the capsule to replay the summon!",
  ];

  const COMIC_POPS = [
    "ZAP! 2D BEAM!",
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

  function shinchanSvg(costume = "classic", excited = false) {
    const shirtColor =
      costume === "actionmask" ? "#38bdf8" : costume === "chocobi" ? "#ff4d9d" : "#ff66a3";
    const shortsColor =
      costume === "actionmask" ? "#f472b6" : costume === "chocobi" ? "#7dd3fc" : "#7dd3fc";

    const helmet =
      costume === "actionmask"
        ? `<path d="M40 50 C40 16, 124 16, 124 50 L121 66 L43 66 Z" fill="#0ea5e9" stroke="#1e1b4b" stroke-width="3.8" stroke-linejoin="round"/>
           <path d="M43 52 L121 52 L118 65 L46 65 Z" fill="#1e1b4b"/>
           <polygon points="81,18 90,34 83,34 91,49 74,31 80,31" fill="#fbcfe8" stroke="#1e1b4b" stroke-width="2" stroke-linejoin="round"/>`
        : "";

    const chocobiCrown =
      costume === "chocobi"
        ? `<polygon points="82,4 87,16 100,16 90,24 94,36 82,28 70,36 74,24 64,16 77,16" fill="#bae6fd" stroke="#1e1b4b" stroke-width="2.6" stroke-linejoin="round"/>`
        : "";

    const mouth = excited
      ? `<ellipse cx="83" cy="88" rx="8.5" ry="9.5" fill="#ec4899" stroke="#1e1b4b" stroke-width="3"/>
         <path d="M77 92 Q83 87 89 92" fill="#fbcfe8"/>`
      : `<path d="M72 86 Q83 95 94 84" fill="none" stroke="#1e1b4b" stroke-width="3.2" stroke-linecap="round"/>`;

    return `
      <svg viewBox="0 0 170 200" xmlns="http://www.w3.org/2000/svg" aria-label="Shinchan Cartoon Mascot">
        <ellipse cx="84" cy="190" rx="44" ry="7" fill="rgba(30,27,75,0.12)"/>

        <g class="shinchan-head-rig">
          <circle cx="35" cy="68" r="11" fill="#ffd3b6" stroke="#1e1b4b" stroke-width="3.6"/>
          <path d="M32 65 Q36 68 33 72" fill="none" stroke="#1e1b4b" stroke-width="2" stroke-linecap="round"/>
          <circle cx="129" cy="68" r="11" fill="#ffd3b6" stroke="#1e1b4b" stroke-width="3.6"/>
          <path d="M132 65 Q128 68 131 72" fill="none" stroke="#1e1b4b" stroke-width="2" stroke-linecap="round"/>

          <path d="M40 54
                   C40 22, 124 22, 124 56
                   C135 66, 136 93, 114 100
                   C96 105, 64 105, 45 96
                   C30 88, 30 66, 40 54 Z"
            fill="#ffd3b6" stroke="#1e1b4b" stroke-width="3.8" stroke-linejoin="round"/>

          <path d="M39 58
                   C38 22, 124 20, 124 57
                   C117 44, 104 37, 83 38
                   C62 37, 48 44, 39 58 Z"
            fill="#1e1b4b"/>

          ${helmet}
          ${chocobiCrown}

          <path class="eyebrow-l" d="M47 47 Q61 38 73 48" fill="none" stroke="#1e1b4b" stroke-width="8" stroke-linecap="round"/>
          <path class="eyebrow-r" d="M90 48 Q103 38 117 47" fill="none" stroke="#1e1b4b" stroke-width="8" stroke-linecap="round"/>

          <g class="eye-blink">
            <ellipse cx="62" cy="66" rx="11" ry="11.5" fill="#ffffff" stroke="#1e1b4b" stroke-width="3"/>
            <ellipse cx="101" cy="66" rx="11" ry="11.5" fill="#ffffff" stroke="#1e1b4b" stroke-width="3"/>
            <g class="shinchan-pupil">
              <circle cx="63" cy="66" r="5.5" fill="#1e1b4b"/>
              <circle cx="102" cy="66" r="5.5" fill="#1e1b4b"/>
              <circle cx="65" cy="63.5" r="2.2" fill="#ffffff"/>
              <circle cx="104" cy="63.5" r="2.2" fill="#ffffff"/>
            </g>
          </g>

          <ellipse cx="45" cy="83" rx="8.5" ry="5" fill="#ff75b5" opacity="0.6"/>
          <ellipse cx="118" cy="83" rx="8.5" ry="5" fill="#ff75b5" opacity="0.6"/>
          ${mouth}
        </g>

        <path d="M51 108 L24 122 L31 134 L55 120" fill="#ffd3b6" stroke="#1e1b4b" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="26" cy="128" r="6.5" fill="#ffd3b6" stroke="#1e1b4b" stroke-width="3.2"/>

        <g class="wave-arm">
          <path d="M111 108 L142 86 L149 98 L116 120" fill="#ffd3b6" stroke="#1e1b4b" stroke-width="3.5" stroke-linejoin="round"/>
          <circle cx="146" cy="91" r="7" fill="#ffd3b6" stroke="#1e1b4b" stroke-width="3.2"/>
        </g>

        <path d="M51 102 L113 102 L120 144 L44 144 Z" fill="${shirtColor}" stroke="#1e1b4b" stroke-width="3.8" stroke-linejoin="round"/>
        <path d="M51 102 L38 111 L44 123 L54 117 Z" fill="${shirtColor}" stroke="#1e1b4b" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M113 102 L127 111 L121 123 L110 117 Z" fill="${shirtColor}" stroke="#1e1b4b" stroke-width="3.2" stroke-linejoin="round"/>
        <circle cx="82" cy="123" r="9.5" fill="#ffffff" stroke="#1e1b4b" stroke-width="2.4"/>
        <text x="82" y="127" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e1b4b">2D</text>

        <path d="M44 144 L120 144 L122 167 L88 167 L82 156 L76 167 L42 167 Z"
          fill="${shortsColor}" stroke="#1e1b4b" stroke-width="3.8" stroke-linejoin="round"/>

        <rect x="53" y="167" width="12" height="10" fill="#ffd3b6" stroke="#1e1b4b" stroke-width="3.2"/>
        <rect x="99" y="167" width="12" height="10" fill="#ffd3b6" stroke="#1e1b4b" stroke-width="3.2"/>
        <rect x="53" y="175" width="12" height="7" fill="#ffffff" stroke="#1e1b4b" stroke-width="3"/>
        <rect x="99" y="175" width="12" height="7" fill="#ffffff" stroke="#1e1b4b" stroke-width="3"/>
        <ellipse cx="57" cy="186" rx="14" ry="7" fill="#ff85bc" stroke="#1e1b4b" stroke-width="3.2"/>
        <ellipse cx="107" cy="186" rx="14" ry="7" fill="#ff85bc" stroke="#1e1b4b" stroke-width="3.2"/>
      </svg>
    `;
  }

  function shiroSvg() {
    return `
      <svg viewBox="0 0 130 105" xmlns="http://www.w3.org/2000/svg" aria-label="Shiro Cartoon Puppy">
        <path class="shiro-tail" d="M92 60 Q114 44 110 64 Q106 76 92 72 Z" fill="#ffffff" stroke="#1e1b4b" stroke-width="3.2"/>
        <path d="M24 68 C13 58, 20 38, 38 42 C46 25, 72 25, 80 42 C96 38, 106 54, 94 68 C100 81, 82 90, 66 85 C53 92, 30 88, 24 68 Z"
          fill="#ffffff" stroke="#1e1b4b" stroke-width="3.5" stroke-linejoin="round"/>
        <ellipse cx="32" cy="40" rx="10" ry="14" transform="rotate(-20 32 40)" fill="#ffffff" stroke="#1e1b4b" stroke-width="3.2"/>
        <ellipse cx="82" cy="40" rx="10" ry="14" transform="rotate(20 82 40)" fill="#ffffff" stroke="#1e1b4b" stroke-width="3.2"/>
        <path d="M39 68 Q57 76 75 68" fill="none" stroke="#38bdf8" stroke-width="6" stroke-linecap="round"/>
        <circle cx="57" cy="75" r="5" fill="#ff4d9d" stroke="#1e1b4b" stroke-width="2.2"/>
        <circle cx="47" cy="52" r="3.4" fill="#1e1b4b"/>
        <circle cx="67" cy="52" r="3.4" fill="#1e1b4b"/>
        <circle cx="48" cy="50.8" r="1.2" fill="#ffffff"/>
        <circle cx="68" cy="50.8" r="1.2" fill="#ffffff"/>
        <ellipse cx="57" cy="58" rx="4.5" ry="3.2" fill="#1e1b4b"/>
        <path d="M51 62 Q57 67 63 62" fill="none" stroke="#1e1b4b" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M54 64 Q57 71 60 64 Z" fill="#ff75b5" stroke="#1e1b4b" stroke-width="1.5"/>
      </svg>
    `;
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
    if (shinchanEl) shinchanEl.innerHTML = shinchanSvg(currentCostume, false);
    const shiroEl = document.getElementById("shiro-actor");
    if (shiroEl) shiroEl.innerHTML = shiroSvg();

    const profileAvatar = document.getElementById("profile-shinchan-avatar");
    if (profileAvatar) profileAvatar.innerHTML = shinchanSvg("actionmask", false);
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
                  <span class="kicker-badge blue" style="font-size:0.68rem;">2D Animated Flow</span>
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
        const shinchanEl = document.getElementById("shinchan-actor");
        if (shinchanEl) shinchanEl.innerHTML = shinchanSvg(currentCostume, false);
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
        pauseBtn.textContent = paused ? "Resume 2D" : "Pause 2D";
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
        shinchanEl.innerHTML = shinchanSvg(currentCostume, true);
        shinchanEl.classList.remove("boing");
        void shinchanEl.offsetWidth;
        shinchanEl.classList.add("boing");
        setTimeout(() => {
          shinchanEl.classList.remove("boing");
          shinchanEl.innerHTML = shinchanSvg(currentCostume, false);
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

    // Smooth 2D cartoon head & eye tracking
    let headTargetRot = 0;
    let headCurRot = 0;
    window.addEventListener("pointermove", (e) => {
      const nx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight - 0.5) * 2));
      headTargetRot = nx * 7;
      document.querySelectorAll(".shinchan-pupil").forEach((p) => {
        p.setAttribute("transform", `translate(${(nx * 2.8).toFixed(2)}, ${(ny * 2.4).toFixed(2)})`);
      });
    });

    function animateCartoonHead() {
      headCurRot += (headTargetRot - headCurRot) * 0.12;
      document.querySelectorAll(".shinchan-head-rig").forEach((rig) => {
        rig.setAttribute("transform", `rotate(${headCurRot.toFixed(2)} 82 70)`);
      });
      requestAnimationFrame(animateCartoonHead);
    }
    requestAnimationFrame(animateCartoonHead);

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
