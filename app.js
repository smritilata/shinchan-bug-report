/**
 * app.js — Interactive White Cartoon Shinchan 4D QA Portfolio Controller
 */

(function () {
  "use strict";

  const SHINCHAN_QUIPS = [
    "Action Beam QA! Exploring Backdoor AI across 4 dimensions!",
    "Remember: Observations are NOT confirmed bugs until reproduced!",
    "Whoa! Check Obs 5 & Obs 6 — Triage FIRST before Mom finds out!",
    "97 vs 87? Even Shiro knows which Chocobi pile is bigger!",
    "Drag the 4D Tesseract or scrub W-Slice to warp through test states!",
  ];

  const COMIC_POPS = [
    "ZAP! 4D BEAM!",
    "BOING! QA MODE!",
    "ACTION MASK!!",
    "CHOCOBI POWER!",
    "4D WARP!!",
  ];

  let quipIdx = 0;
  let currentFilter = "all";
  let currentTimePhase = "all";
  let trialStates = [null, null, null, null, null];
  let isOpening = false;
  let isSummoned = false;

  // ── Full-Screen Particle Canvas Burst Engine (Pokémon-portfolio style) ─────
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
      const palette = ["#ef3340", "#ffd426", "#0096ff", "#10b981", "#ff5ca8", "#ffffff"];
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
      ctx.strokeStyle = "#111827";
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
      costume === "actionmask" ? "#0096ff" : costume === "chocobi" ? "#ff5ca8" : "#ef3340";
    const shortsColor =
      costume === "actionmask" ? "#ffd426" : costume === "chocobi" ? "#10b981" : "#ffd426";

    const helmet =
      costume === "actionmask"
        ? `<path d="M40 50 C40 16, 124 16, 124 50 L121 66 L43 66 Z" fill="#0096ff" stroke="#111827" stroke-width="3.8" stroke-linejoin="round"/>
           <path d="M43 52 L121 52 L118 65 L46 65 Z" fill="#111827"/>
           <polygon points="81,18 90,34 83,34 91,49 74,31 80,31" fill="#ffd426" stroke="#111827" stroke-width="2" stroke-linejoin="round"/>`
        : "";

    const chocobiCrown =
      costume === "chocobi"
        ? `<polygon points="82,4 87,16 100,16 90,24 94,36 82,28 70,36 74,24 64,16 77,16" fill="#ffd426" stroke="#111827" stroke-width="2.6" stroke-linejoin="round"/>`
        : "";

    const mouth = excited
      ? `<ellipse cx="83" cy="88" rx="8.5" ry="9.5" fill="#d93848" stroke="#111827" stroke-width="3"/>
         <path d="M77 92 Q83 87 89 92" fill="#ff9eb5"/>`
      : `<path d="M72 86 Q83 95 94 84" fill="none" stroke="#111827" stroke-width="3.2" stroke-linecap="round"/>`;

    return `
      <svg viewBox="0 0 170 200" xmlns="http://www.w3.org/2000/svg" aria-label="Shinchan Cartoon Mascot">
        <!-- Ground shadow -->
        <ellipse cx="84" cy="190" rx="44" ry="7" fill="rgba(17,24,39,0.14)"/>

        <!-- Head group for smooth cursor-tracking tilt -->
        <g class="shinchan-head-rig">
          <!-- Left & Right Ears (Signature round cartoon ears) -->
          <circle cx="35" cy="68" r="11" fill="#ffd3b6" stroke="#111827" stroke-width="3.6"/>
          <path d="M32 65 Q36 68 33 72" fill="none" stroke="#111827" stroke-width="2" stroke-linecap="round"/>
          <circle cx="129" cy="68" r="11" fill="#ffd3b6" stroke="#111827" stroke-width="3.6"/>
          <path d="M132 65 Q128 68 131 72" fill="none" stroke="#111827" stroke-width="2" stroke-linecap="round"/>

          <!-- Head: Iconic Shinchan chubby potato-cheek silhouette -->
          <path d="M40 54
                   C40 22, 124 22, 124 56
                   C135 66, 136 93, 114 100
                   C96 105, 64 105, 45 96
                   C30 88, 30 66, 40 54 Z"
            fill="#ffd3b6" stroke="#111827" stroke-width="3.8" stroke-linejoin="round"/>

          <!-- Short Buzzcut Hair with classic forehead curve -->
          <path d="M39 58
                   C38 22, 124 20, 124 57
                   C117 44, 104 37, 83 38
                   C62 37, 48 44, 39 58 Z"
            fill="#111827"/>

          ${helmet}
          ${chocobiCrown}

          <!-- Thick Signature Caterpillar Eyebrows (animated wiggle) -->
          <path class="eyebrow-l" d="M47 47 Q61 38 73 48" fill="none" stroke="#111827" stroke-width="8" stroke-linecap="round"/>
          <path class="eyebrow-r" d="M90 48 Q103 38 117 47" fill="none" stroke="#111827" stroke-width="8" stroke-linecap="round"/>

          <!-- Big Expressive Cartoon Eyes + Blink + Cursor Tracking Pupils -->
          <g class="eye-blink">
            <ellipse cx="62" cy="66" rx="11" ry="11.5" fill="#ffffff" stroke="#111827" stroke-width="3"/>
            <ellipse cx="101" cy="66" rx="11" ry="11.5" fill="#ffffff" stroke="#111827" stroke-width="3"/>
            <g class="shinchan-pupil">
              <circle cx="63" cy="66" r="5.5" fill="#111827"/>
              <circle cx="102" cy="66" r="5.5" fill="#111827"/>
              <circle cx="65" cy="63.5" r="2.2" fill="#ffffff"/>
              <circle cx="104" cy="63.5" r="2.2" fill="#ffffff"/>
            </g>
          </g>

          <!-- Cute Cheek Blush -->
          <ellipse cx="45" cy="83" rx="8.5" ry="5" fill="#ff758f" opacity="0.55"/>
          <ellipse cx="118" cy="83" rx="8.5" ry="5" fill="#ff758f" opacity="0.55"/>

          <!-- Mouth -->
          ${mouth}
        </g>

        <!-- Left Arm -->
        <path d="M51 108 L24 122 L31 134 L55 120" fill="#ffd3b6" stroke="#111827" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="26" cy="128" r="6.5" fill="#ffd3b6" stroke="#111827" stroke-width="3.2"/>

        <!-- Right Waving Arm (animated) -->
        <g class="wave-arm">
          <path d="M111 108 L142 86 L149 98 L116 120" fill="#ffd3b6" stroke="#111827" stroke-width="3.5" stroke-linejoin="round"/>
          <circle cx="146" cy="91" r="7" fill="#ffd3b6" stroke="#111827" stroke-width="3.2"/>
        </g>

        <!-- Classic Red T-Shirt -->
        <path d="M51 102 L113 102 L120 144 L44 144 Z" fill="${shirtColor}" stroke="#111827" stroke-width="3.8" stroke-linejoin="round"/>
        <!-- Shirt Sleeve Cuffs -->
        <path d="M51 102 L38 111 L44 123 L54 117 Z" fill="${shirtColor}" stroke="#111827" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M113 102 L127 111 L121 123 L110 117 Z" fill="${shirtColor}" stroke="#111827" stroke-width="3.2" stroke-linejoin="round"/>
        <!-- Action Badge on Chest -->
        <circle cx="82" cy="123" r="9" fill="#ffd426" stroke="#111827" stroke-width="2.4"/>
        <text x="82" y="127" text-anchor="middle" font-size="11" font-weight="900" fill="#111827">4D</text>

        <!-- Yellow Shorts -->
        <path d="M44 144 L120 144 L122 167 L88 167 L82 156 L76 167 L42 167 Z"
          fill="${shortsColor}" stroke="#111827" stroke-width="3.8" stroke-linejoin="round"/>

        <!-- Legs + White Socks + Yellow Shoes -->
        <rect x="53" y="167" width="12" height="10" fill="#ffd3b6" stroke="#111827" stroke-width="3.2"/>
        <rect x="99" y="167" width="12" height="10" fill="#ffd3b6" stroke="#111827" stroke-width="3.2"/>
        <rect x="53" y="175" width="12" height="7" fill="#ffffff" stroke="#111827" stroke-width="3"/>
        <rect x="99" y="175" width="12" height="7" fill="#ffffff" stroke="#111827" stroke-width="3"/>
        <ellipse cx="57" cy="186" rx="14" ry="7" fill="#ffd426" stroke="#111827" stroke-width="3.2"/>
        <ellipse cx="107" cy="186" rx="14" ry="7" fill="#ffd426" stroke="#111827" stroke-width="3.2"/>
      </svg>
    `;
  }

  function shiroSvg() {
    return `
      <svg viewBox="0 0 130 105" xmlns="http://www.w3.org/2000/svg" aria-label="Shiro Cartoon Puppy">
        <!-- Wagging fluffy tail -->
        <path class="shiro-tail" d="M92 60 Q114 44 110 64 Q106 76 92 72 Z" fill="#ffffff" stroke="#111827" stroke-width="3.2"/>
        <!-- Cotton-puff cartoon body & head -->
        <path d="M24 68 C13 58, 20 38, 38 42 C46 25, 72 25, 80 42 C96 38, 106 54, 94 68 C100 81, 82 90, 66 85 C53 92, 30 88, 24 68 Z"
          fill="#ffffff" stroke="#111827" stroke-width="3.5" stroke-linejoin="round"/>
        <!-- Floppy ears -->
        <ellipse cx="32" cy="40" rx="10" ry="14" transform="rotate(-20 32 40)" fill="#ffffff" stroke="#111827" stroke-width="3.2"/>
        <ellipse cx="82" cy="40" rx="10" ry="14" transform="rotate(20 82 40)" fill="#ffffff" stroke="#111827" stroke-width="3.2"/>
        <!-- Sky-blue collar + golden bell -->
        <path d="M39 68 Q57 76 75 68" fill="none" stroke="#0096ff" stroke-width="6" stroke-linecap="round"/>
        <circle cx="57" cy="75" r="5" fill="#ffd426" stroke="#111827" stroke-width="2.2"/>
        <!-- Cute Eyes, Nose & Happy Tongue -->
        <circle cx="47" cy="52" r="3.4" fill="#111827"/>
        <circle cx="67" cy="52" r="3.4" fill="#111827"/>
        <circle cx="48" cy="50.8" r="1.2" fill="#ffffff"/>
        <circle cx="68" cy="50.8" r="1.2" fill="#ffffff"/>
        <ellipse cx="57" cy="58" rx="4.5" ry="3.2" fill="#111827"/>
        <path d="M51 62 Q57 67 63 62" fill="none" stroke="#111827" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M54 64 Q57 71 60 64 Z" fill="#ff758f" stroke="#111827" stroke-width="1.5"/>
      </svg>
    `;
  }

  let currentCostume = "classic";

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
          <article class="obs-card reveal-4d in-4d" data-tilt-4d id="${obs.id}">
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
                  <span class="kicker-badge cyan" style="font-size:0.68rem;">4D Animated Flow</span>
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

    window.Shinchan4D?.refreshTilt();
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
        <div class="question-card reveal-4d" data-tilt-4d>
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
    window.Shinchan4D?.setTrialColors([...trialStates]);
    if (completed === 0) {
      window.Shinchan4D?.setAccentMode("default");
      outcome.textContent =
        "Click the 5 trial buttons above to simulate the Figure 11 reproduction workflow across 5 attempts.";
    } else if (completed < 5) {
      window.Shinchan4D?.setAccentMode("default");
      outcome.textContent = `${completed}/5 attempts logged (${reproCount} reproduced, ${nonCount} not reproduced). Complete all 5 attempts to reach the triage decision.`;
    } else if (reproCount === 5) {
      window.Shinchan4D?.setAccentMode("repro");
      window.Shinchan4D?.triggerActionBeam();
      outcome.textContent =
        "Decision (5/5 reproduced): Mark reproducible; capture prompt, transcript, recording & action ID/log and share with product owner.";
    } else {
      window.Shinchan4D?.setAccentMode("alert");
      outcome.textContent = `Decision (${reproCount}/5 reproduced): Mark pass or blocked; record open questions for the product/QA owner.`;
    }
  }

  function summonShinchanStage() {
    const summonStage = document.getElementById("summon-stage");
    const mainCapsule = document.getElementById("main-capsule");
    const stageCard = document.getElementById("stage-4d-card");
    if (isOpening || isSummoned || !summonStage) return;
    isOpening = true;

    window.ShinchanAudio?.playBallClick();
    window.ShinchanAudio?.playBallWobble();
    if (mainCapsule) mainCapsule.classList.add("ball-shaking");

    // Phase 1: Capsule shaking -> split open + light pillar + 75-particle burst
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

      // Phase 2: Materialize Shinchan 4D Stage Card
      setTimeout(() => {
        summonStage.className = "hero-summon-col stage-opened";
        isSummoned = true;
        isOpening = false;
        window.Shinchan4D?.resize();
        window.Shinchan4D?.triggerActionBeam();
        window.ShinchanAudio?.playVictoryJingle();

        setTimeout(() => {
          if (stageCard) burstFromElement(stageCard, "#0096ff", 28);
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
    window.Shinchan4D?.resize();
    window.ShinchanAudio?.playVictoryJingle();
  }

  function bindInteractions() {
    // 3D Capsule Summon Controls (Pokémon-portfolio style)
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
      burstFromElement(e.currentTarget, "#ef3340", 30);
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
        burstFromElement(btn, currentCostume === "actionmask" ? "#0096ff" : currentCostume === "chocobi" ? "#ff5ca8" : "#ef3340", 30);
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

    document.querySelectorAll("[data-shape]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-shape]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        window.Shinchan4D?.setShape(btn.dataset.shape);
        burstFromElement(btn, "#ffd426", 24);
        window.ShinchanAudio?.playChocobiPop();
      });
    });

    const wSlider = document.getElementById("w-slice-slider");
    if (wSlider) {
      wSlider.addEventListener("input", (e) => {
        window.Shinchan4D?.setWOffset(e.target.value);
      });
    }

    const speedSlider = document.getElementById("speed-4d-slider");
    if (speedSlider) {
      speedSlider.addEventListener("input", (e) => {
        window.Shinchan4D?.setTimeSpeed(e.target.value);
      });
    }

    const pauseBtn = document.getElementById("pause-4d-btn");
    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => {
        const paused = window.Shinchan4D?.togglePause();
        pauseBtn.textContent = paused ? "Resume 4D" : "Pause 4D";
      });
    }

    function fireBeam() {
      if (!isSummoned) {
        summonShinchanStage();
        return;
      }
      window.Shinchan4D?.triggerActionBeam();
      window.ShinchanAudio?.playActionBeam();
      const stageCard = document.getElementById("stage-4d-card");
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

    document.querySelectorAll("[data-obs-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-obs-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.dataset.obsFilter;
        renderObservations();
        window.ShinchanAudio?.playChocobiPop();

        // Smart 4D reaction to selected QA filter
        if (currentFilter === "first") {
          window.Shinchan4D?.setShape("orthoplex");
          window.Shinchan4D?.setAccentMode("alert");
          updateShapePills("orthoplex");
          const bubble = document.getElementById("shinchan-bubble");
          if (bubble) bubble.textContent = "Triage First Alert! Checking Obs 5 & Obs 6!";
        } else if (currentFilter === "async" || currentFilter === "control") {
          window.Shinchan4D?.setShape("torus");
          window.Shinchan4D?.setAccentMode("default");
          updateShapePills("torus");
        } else {
          window.Shinchan4D?.setShape("tesseract");
          window.Shinchan4D?.setAccentMode("default");
          updateShapePills("tesseract");
        }
      });
    });

    function updateShapePills(shapeKey) {
      document.querySelectorAll("[data-shape]").forEach((b) => {
        b.classList.toggle("active", b.dataset.shape === shapeKey);
      });
    }

    // Smooth cartoon head & eye rig + smart scroll progress bar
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
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderHeroAndMeta();
    renderSummaryAndScope();
    renderObservations();
    renderImpactTriageQuestions();
    updateRetestSimulatorUI();
    bindInteractions();
    window.Shinchan4D?.init();
  });
})();
