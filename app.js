/**
 * app.js — Interactive Shinchan 4D QA Portfolio Controller
 */

(function () {
  "use strict";

  const SHINCHAN_QUIPS = [
    "Action Beam QA! Exploring Backdoor AI across 4 dimensions!",
    "Remember: Observations are NOT confirmed bugs until reproduced!",
    "Ooh! Look at Obs 5 & Obs 6 — Triage FIRST before Mom finds out!",
    "97 vs 87? Even Shiro knows which Chocobi pile is bigger!",
    "Drag the 4D Tesseract or scrub W-Slice to warp through test states!",
  ];

  let quipIdx = 0;
  let currentFilter = "all";
  let currentTimePhase = "all";
  let trialStates = [null, null, null, null, null];

  function shinchanSvg(costume = "classic") {
    const shirtColor =
      costume === "actionmask" ? "#00b8d9" : costume === "chocobi" ? "#ff5ca8" : "#ef3340";
    const shortsColor =
      costume === "actionmask" ? "#ffd426" : costume === "chocobi" ? "#1fd18b" : "#ffd426";
    const helmet =
      costume === "actionmask"
        ? `<path d="M44 46 C44 16, 116 16, 116 46 L114 60 L46 60 Z" fill="#00b8d9" stroke="#17192d" stroke-width="3.5"/>
           <polygon points="75,20 84,35 78,35 85,50 69,33 75,33" fill="#ffd426" stroke="#17192d" stroke-width="1.8"/>
           <rect x="48" y="47" width="64" height="16" rx="8" fill="#17192d" opacity="0.9"/>`
        : "";
    const chocobiCrown =
      costume === "chocobi"
        ? `<polygon points="80,8 85,20 98,20 88,28 92,40 80,32 68,40 72,28 62,20 75,20" fill="#ffd426" stroke="#17192d" stroke-width="2.5"/>`
        : "";

    return `
      <svg viewBox="0 0 160 190" xmlns="http://www.w3.org/2000/svg" aria-label="Shinchan QA Mascot">
        <!-- Ears -->
        <ellipse cx="38" cy="64" rx="10" ry="13" fill="#ffd5b8" stroke="#17192d" stroke-width="3.2"/>
        <ellipse cx="122" cy="64" rx="10" ry="13" fill="#ffd5b8" stroke="#17192d" stroke-width="3.2"/>
        <!-- Head (Signature potato-cheek contour) -->
        <path d="M42 52 C42 26, 118 26, 118 56 C126 68, 125 94, 102 98 C82 101, 56 100, 44 88 C36 78, 36 62, 42 52 Z"
          fill="#ffd5b8" stroke="#17192d" stroke-width="3.5"/>
        <!-- Hair -->
        <path d="M41 56 C40 24, 118 22, 118 56 C110 43, 98 38, 80 39 C62 38, 50 43, 41 56 Z"
          fill="#17192d"/>
        ${helmet}
        ${chocobiCrown}
        <!-- Signature Thick Eyebrows -->
        <path d="M51 49 Q62 42 71 49" fill="none" stroke="#17192d" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M87 49 Q98 42 108 49" fill="none" stroke="#17192d" stroke-width="6.5" stroke-linecap="round"/>
        <!-- Expressive Eyes -->
        <ellipse cx="62" cy="63" rx="8.5" ry="9.5" fill="#fff" stroke="#17192d" stroke-width="2.5"/>
        <ellipse cx="97" cy="63" rx="8.5" ry="9.5" fill="#fff" stroke="#17192d" stroke-width="2.5"/>
        <circle cx="63.5" cy="63" r="4.3" fill="#17192d"/>
        <circle cx="98.5" cy="63" r="4.3" fill="#17192d"/>
        <circle cx="65" cy="61" r="1.7" fill="#fff"/>
        <circle cx="100" cy="61" r="1.7" fill="#fff"/>
        <!-- Rosy Cheeks -->
        <ellipse cx="48" cy="79" rx="7.5" ry="4.5" fill="#ff7d97" opacity="0.65"/>
        <ellipse cx="110" cy="79" rx="7.5" ry="4.5" fill="#ff7d97" opacity="0.65"/>
        <!-- Playful Smile -->
        <path d="M72 83 Q82 91 90 82" fill="none" stroke="#17192d" stroke-width="3" stroke-linecap="round"/>
        <!-- Arms -->
        <path d="M52 105 L28 118 L34 128 L56 116" fill="#ffd5b8" stroke="#17192d" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M108 105 L133 93 L137 103 L112 116" fill="#ffd5b8" stroke="#17192d" stroke-width="3.2" stroke-linejoin="round"/>
        <!-- T-shirt -->
        <path d="M52 100 L108 100 L114 140 L46 140 Z" fill="${shirtColor}" stroke="#17192d" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="80" cy="120" r="8" fill="#ffd426" stroke="#17192d" stroke-width="2"/>
        <!-- Shorts -->
        <path d="M46 140 L114 140 L116 164 L84 164 L80 154 L76 164 L44 164 Z" fill="${shortsColor}" stroke="#17192d" stroke-width="3.5" stroke-linejoin="round"/>
        <!-- Legs & Shoes -->
        <rect x="54" y="164" width="11" height="14" fill="#ffd5b8" stroke="#17192d" stroke-width="3"/>
        <rect x="95" y="164" width="11" height="14" fill="#ffd5b8" stroke="#17192d" stroke-width="3"/>
        <ellipse cx="58" cy="180" rx="12" ry="6" fill="#ffd426" stroke="#17192d" stroke-width="3"/>
        <ellipse cx="102" cy="180" rx="12" ry="6" fill="#ffd426" stroke="#17192d" stroke-width="3"/>
      </svg>
    `;
  }

  function shiroSvg() {
    return `
      <svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg" aria-label="Shiro Companion">
        <!-- Cotton puff body -->
        <path d="M25 65 C15 55, 22 38, 38 42 C46 28, 70 28, 76 42 C92 38, 102 52, 92 66 C98 78, 82 86, 66 82 C54 88, 32 85, 25 65 Z"
          fill="#ffffff" stroke="#17192d" stroke-width="3"/>
        <!-- Floppy ears -->
        <ellipse cx="32" cy="40" rx="9" ry="13" transform="rotate(-18 32 40)" fill="#ffffff" stroke="#17192d" stroke-width="3"/>
        <ellipse cx="78" cy="40" rx="9" ry="13" transform="rotate(18 78 40)" fill="#ffffff" stroke="#17192d" stroke-width="3"/>
        <!-- Sky-blue collar -->
        <path d="M40 66 Q56 73 72 66" fill="none" stroke="#00b8d9" stroke-width="5" stroke-linecap="round"/>
        <!-- Face -->
        <circle cx="46" cy="52" r="3" fill="#17192d"/>
        <circle cx="65" cy="52" r="3" fill="#17192d"/>
        <ellipse cx="55.5" cy="57" rx="4" ry="2.8" fill="#17192d"/>
        <path d="M50 61 Q55.5 65 61 61" fill="none" stroke="#17192d" stroke-width="2.2" stroke-linecap="round"/>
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
    if (shinchanEl) shinchanEl.innerHTML = shinchanSvg("classic");
    const shiroEl = document.getElementById("shiro-actor");
    if (shiroEl) shiroEl.innerHTML = shiroSvg();

    const profileAvatar = document.getElementById("profile-shinchan-avatar");
    if (profileAvatar) profileAvatar.innerHTML = shinchanSvg("actionmask");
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
            return `
              <div class="obs-field ${isHi ? "highlight-phase" : ""}">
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

    if (window.Shinchan4D) {
      window.Shinchan4D.refreshTilt();
    }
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
    if (completed === 0) {
      outcome.textContent =
        "Click the 5 trial buttons above to simulate the Figure 11 reproduction workflow across 5 attempts.";
    } else if (completed < 5) {
      outcome.textContent = `${completed}/5 attempts logged (${reproCount} reproduced, ${nonCount} not reproduced). Complete all 5 attempts to reach the triage decision.`;
    } else if (reproCount === 5) {
      outcome.textContent =
        "Decision (5/5 reproduced): Mark reproducible; capture prompt, transcript, recording & action ID/log and share with product owner.";
    } else {
      outcome.textContent = `Decision (${reproCount}/5 reproduced): Mark pass or blocked; record open questions for the product/QA owner.`;
    }
  }

  function bindInteractions() {
    // Costume theme switcher
    document.querySelectorAll("[data-costume-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const costume = btn.dataset.costumeBtn;
        document.body.setAttribute("data-costume", costume);
        document.querySelectorAll("[data-costume-btn]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const shinchanEl = document.getElementById("shinchan-actor");
        if (shinchanEl) shinchanEl.innerHTML = shinchanSvg(costume);
        window.ShinchanAudio?.playChocobiPop();
      });
    });

    // Sound toggle
    const sfxBtn = document.getElementById("sfx-toggle-btn");
    if (sfxBtn) {
      sfxBtn.addEventListener("click", () => {
        const on = window.ShinchanAudio?.toggle();
        sfxBtn.classList.toggle("active", on);
        sfxBtn.textContent = on ? "SFX: ON" : "SFX: OFF";
      });
    }

    // 4D shape switcher
    document.querySelectorAll("[data-shape]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-shape]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        window.Shinchan4D?.setShape(btn.dataset.shape);
        window.ShinchanAudio?.playChocobiPop();
      });
    });

    // W-slice & Speed sliders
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

    // Action Beam trigger + Shinchan click quips
    function fireBeam() {
      window.Shinchan4D?.triggerActionBeam();
      window.ShinchanAudio?.playActionBeam();
      quipIdx = (quipIdx + 1) % SHINCHAN_QUIPS.length;
      const bubble = document.getElementById("shinchan-bubble");
      if (bubble) bubble.textContent = SHINCHAN_QUIPS[quipIdx];
    }

    document.getElementById("action-beam-btn")?.addEventListener("click", fireBeam);
    document.getElementById("shinchan-actor")?.addEventListener("click", fireBeam);

    // Observation filters
    document.querySelectorAll("[data-obs-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-obs-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.dataset.obsFilter;
        renderObservations();
        window.ShinchanAudio?.playChocobiPop();
      });
    });

    // 4D Time-Phase Scrubber
    document.querySelectorAll("[data-time-phase]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-time-phase]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentTimePhase = btn.dataset.timePhase;
        renderObservations();
        window.ShinchanAudio?.playChocobiPop();
      });
    });

    // 5-Attempt Retest Simulator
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

    // Copy Questions button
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
