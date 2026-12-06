/**
 * app.js — Clean Static-Layout Shinchan QA Bug Report Controller
 * Zero pink shades, zero 2D/4D animations; crisp image cutouts & interactive QA report filters.
 */

(function () {
  "use strict";

  let currentFilter = "all";
  let currentTimePhase = "all";
  let trialStates = [null, null, null, null, null];

  // Edge flood-fill white-to-transparent cutout so white socks/fur stay pure white
  // while outer #FFFFFF background blends transparently over the clean blue card.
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
          d[idx * 4 + 3] = 0;
          const x = idx % size;
          const y = (idx / size) | 0;
          if (x > 0) stack.push(idx - 1);
          if (x < size - 1) stack.push(idx + 1);
          if (y > 0) stack.push(idx - size);
          if (y < size - 1) stack.push(idx + size);
        }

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
      shinchanEl.innerHTML = `<img id="shinchan-hero-img" src="./assets/shinchan-hero.jpg?v=20261206-8" alt="Shinchan character illustration" />`;
      applyCleanCutout(document.getElementById("shinchan-hero-img"), "./assets/shinchan-hero.jpg?v=20261206-8");
    }

    const shiroEl = document.getElementById("shiro-actor");
    if (shiroEl) {
      shiroEl.innerHTML = `<img id="shiro-pet-img" src="./assets/shiro-pet.jpg?v=20261206-8" alt="Shiro puppy illustration" />`;
      applyCleanCutout(document.getElementById("shiro-pet-img"), "./assets/shiro-pet.jpg?v=20261206-8");
    }

    const profileAvatar = document.getElementById("profile-shinchan-avatar");
    if (profileAvatar) {
      profileAvatar.innerHTML = `<img id="profile-hero-img" class="profile-avatar-img" src="./assets/shinchan-hero.jpg?v=20261206-8" alt="Shinchan QA Avatar" />`;
      applyCleanCutout(document.getElementById("profile-hero-img"), "./assets/shinchan-hero.jpg?v=20261206-8");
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
          <article class="obs-card" id="${obs.id}">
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
                <strong>Status:</strong> ${obs.statusTag}
              </div>
              <div class="obs-fields-grid">${fieldsHtml}</div>
              <div class="diagram-box">
                <div class="diagram-head">
                  <span class="diagram-caption">${obs.figureCaption}</span>
                  <span class="kicker-badge outline" style="font-size:0.68rem;">Flow Diagram</span>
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
        <div class="question-card">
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
    document.querySelectorAll("[data-obs-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-obs-filter]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.dataset.obsFilter;
        renderObservations();
      });
    });

    document.querySelectorAll("[data-time-phase]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-time-phase]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentTimePhase = btn.dataset.timePhase;
        renderObservations();
      });
    });

    document.querySelectorAll(".trial-btn").forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        const cur = trialStates[idx];
        trialStates[idx] = cur === null ? true : cur === true ? false : null;
        updateRetestSimulatorUI();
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
  });
})();
