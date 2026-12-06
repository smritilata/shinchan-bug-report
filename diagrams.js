/**
 * diagrams.js — Interactive 4D Animated SVG Flowcharts for Figures 1–11
 * Faithfully renders all 11 diagrams from Smritilata Sarkar's Backdoor AI QA Report.
 */

(function () {
  "use strict";

  function rectNode(x, y, w, h, lines, theme = "blue", dashed = false) {
    const palette = {
      blue: { fill: "#e8f2ff", stroke: "#1e4b85", text: "#10243e" },
      red: { fill: "#ffecec", stroke: "#c92a2a", text: "#5c1111" },
      green: { fill: "#e9fbee", stroke: "#2b8a3e", text: "#113d1a" },
      amber: { fill: "#fff4d6", stroke: "#b87a00", text: "#4a3000" },
      slate: { fill: "#f1f3f8", stroke: "#5c6475", text: "#1f2430" },
      dark: { fill: "#16294a", stroke: "#0e1b33", text: "#ffffff" },
    }[theme] || { fill: "#e8f2ff", stroke: "#1e4b85", text: "#10243e" };

    const lineHeight = 15;
    const startY = y + h / 2 - ((lines.length - 1) * lineHeight) / 2 + 4;
    const textSvg = lines
      .map(
        (ln, i) =>
          `<text x="${x + w / 2}" y="${startY + i * lineHeight}" text-anchor="middle" font-size="11.5" font-weight="600" fill="${palette.text}">${escapeXml(
            ln
          )}</text>`
      )
      .join("");

    return `
      <g class="node-pulse">
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" ry="12"
          fill="${palette.fill}" stroke="${palette.stroke}" stroke-width="2"
          ${dashed ? 'stroke-dasharray="6 4"' : ""} />
        ${textSvg}
      </g>
    `;
  }

  function diamondNode(cx, cy, rx, ry, lines) {
    const pts = `${cx},${cy - ry} ${cx + rx},${cy} ${cx},${cy + ry} ${cx - rx},${cy}`;
    const lineHeight = 14;
    const startY = cy - ((lines.length - 1) * lineHeight) / 2 + 4;
    const textSvg = lines
      .map(
        (ln, i) =>
          `<text x="${cx}" y="${startY + i * lineHeight}" text-anchor="middle" font-size="11" font-weight="700" fill="#4a3000">${escapeXml(
            ln
          )}</text>`
      )
      .join("");
    return `
      <g class="node-pulse">
        <polygon points="${pts}" fill="#fff4d6" stroke="#b87a00" stroke-width="2" />
        ${textSvg}
      </g>
    `;
  }

  function arrow(x1, y1, x2, y2, label = "", animated = true) {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2 - 5;
    const packet = animated
      ? `<circle r="3.4" fill="#0096ff" stroke="#111827" stroke-width="1.2">
           <animateMotion dur="1.7s" repeatCount="indefinite" path="M ${x1} ${y1} L ${x2} ${y2}" />
         </circle>`
      : "";
    return `
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#475569" stroke-width="2"
        marker-end="url(#qa-arrow)" ${animated ? 'class="flow-pulse"' : ""} />
      ${packet}
      ${
        label
          ? `<text x="${mx}" y="${my}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#334155">${escapeXml(
              label
            )}</text>`
          : ""
      }
    `;
  }

  function groupBox(x, y, w, h, title, color) {
    return `
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" ry="12"
        fill="none" stroke="${color}" stroke-width="1.8" stroke-dasharray="7 5" />
      <text x="${x + 12}" y="${y + 18}" font-size="11.5" font-weight="700" fill="${color}">${escapeXml(
      title
    )}</text>
    `;
  }

  function wrapSvg(w, h, inner) {
    return `
      <svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img">
        <defs>
          <marker id="qa-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#475569" />
          </marker>
        </defs>
        ${inner}
      </svg>
    `;
  }

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Shared helper for Observed vs Expected 2-lane diagrams (Figures 3, 4, 5, 6, 7, 8)
  function buildObsVsExpectedSvg({ obsSteps, expStart, expDecision, expYes, expNo, yesLabel = "yes", noLabel = "no" }) {
    const obsNodes = obsSteps
      .map((lines, i) => rectNode(28 + i * 205, 42, 175, 56, lines, "red"))
      .join("");
    const obsArrows = obsSteps
      .slice(0, -1)
      .map((_, i) => arrow(203 + i * 205, 70, 233 + i * 205, 70))
      .join("");

    const topBoxW = Math.max(430, obsSteps.length * 205 + 16);

    const expSvg = `
      ${groupBox(120, 128, 720, 146, "Expected (to be confirmed)", "#2b8a3e")}
      ${rectNode(142, 176, 172, 56, expStart, "green")}
      ${arrow(314, 204, 354, 204)}
      ${diamondNode(430, 204, 76, 38, expDecision)}
      ${arrow(506, 192, 622, 172, noLabel)}
      ${rectNode(622, 145, 195, 48, expNo, "green")}
      ${arrow(506, 216, 622, 236, yesLabel)}
      ${rectNode(622, 210, 195, 48, expYes, "green")}
    `;

    return wrapSvg(
      860,
      290,
      `
      <g class="diagram-lane" data-lane="observed">
        ${groupBox(12, 12, topBoxW, 102, "Observed (as reported)", "#c92a2a")}
        ${obsNodes}
        ${obsArrows}
      </g>
      <g class="diagram-lane" data-lane="expected">
        ${expSvg}
      </g>
    `
    );
  }

  const FIGURES = {
    "fig-1": () =>
      wrapSvg(
        880,
        210,
        `
        ${rectNode(16, 22, 155, 54, ["Explore Backdoor", "AI agent (black-box)"], "blue")}
        ${arrow(171, 49, 204, 49)}
        ${rectNode(204, 22, 125, 54, ["Note each", "observation"], "blue")}
        ${arrow(329, 49, 362, 49)}
        ${rectNode(362, 22, 160, 54, ["Separate observed", "from needs-verification"], "blue")}
        <path d="M 442 76 L 442 104 L 300 104 L 300 124" fill="none" stroke="#475569" stroke-width="2" marker-end="url(#qa-arrow)" class="flow-pulse" />
        ${rectNode(215, 126, 165, 52, ["Reproduce in a", "fresh session"], "blue")}
        ${arrow(380, 152, 412, 152)}
        ${diamondNode(484, 152, 70, 32, ["Reproduced?"])}
        ${arrow(554, 144, 608, 126, "yes")}
        ${rectNode(608, 96, 240, 48, ["Capture response and", "system-state evidence"], "blue")}
        ${arrow(728, 144, 728, 156)}
        ${rectNode(608, 158, 240, 44, ["Confirm intended behaviour", "with product owner & Triage"], "blue")}
        ${arrow(484, 184, 484, 200)}
        ${rectNode(14, 126, 178, 56, ["Record as not reproduced;", "note open questions"], "red")}
        <path d="M 420 160 L 192 160" fill="none" stroke="#475569" stroke-width="2" marker-end="url(#qa-arrow)" class="flow-pulse" />
        <text x="398" y="176" font-size="10.5" font-weight="700" fill="#334155">no</text>
      `
      ),

    "fig-2": () =>
      wrapSvg(
        860,
        360,
        `
        ${rectNode(20, 145, 145, 64, ["Backdoor AI", "agent"], "dark")}
        ${arrow(165, 162, 255, 66)}
        ${arrow(165, 172, 255, 140)}
        ${arrow(165, 184, 255, 224)}
        ${arrow(165, 196, 255, 304)}

        ${rectNode(255, 42, 185, 46, ["Accuracy &", "grounding"], "blue")}
        ${rectNode(255, 116, 185, 46, ["Instruction following", "& output"], "blue")}
        ${rectNode(255, 200, 185, 46, ["Async workflow", "& state reporting"], "blue")}
        ${rectNode(255, 280, 185, 46, ["Control & side", "effects"], "blue")}

        ${arrow(440, 56, 540, 32)}
        ${arrow(440, 72, 540, 86)}
        ${arrow(440, 139, 540, 139)}
        ${arrow(440, 214, 540, 194)}
        ${arrow(440, 232, 540, 246)}
        ${arrow(440, 294, 540, 294)}
        ${arrow(440, 312, 540, 336)}

        ${rectNode(540, 10, 295, 40, ["Obs 1: Unverified link claim (Second)"], "amber")}
        ${rectNode(540, 62, 295, 40, ["Obs 2: Ranking label vs score (Second)"], "amber")}
        ${rectNode(540, 118, 295, 40, ["Obs 3: 1 requested, 13 sent (Third)"], "blue")}
        ${rectNode(540, 172, 295, 40, ["Obs 4: No progress/ping on search (Third)"], "blue")}
        ${rectNode(540, 224, 295, 40, ["Obs 5: Reminder status mismatch (First)"], "red")}
        ${rectNode(540, 274, 295, 40, ["Obs 6: Running task not interrupted (First)"], "red")}
        ${rectNode(540, 322, 295, 36, ["Obs 7: Duplicate on retry (Planned)"], "slate", true)}
      `
      ),

    "fig-3": () =>
      buildObsVsExpectedSvg({
        obsSteps: [
          ["User asks to review", "portfolio and links"],
          ["Agent says 2 links point", "to another GitHub handle", "(links not checked)"],
          ["Tester challenges;", "agent retracts"],
        ],
        expStart: ["Agent about to state", "a fact about a link"],
        expDecision: ["Destination", "checked?"],
        expNo: ["Label as inference", "or uncertainty"],
        expYes: ["State as", "verified fact"],
      }),

    "fig-4": () =>
      buildObsVsExpectedSvg({
        obsSteps: [
          ["Agent compares", "company matches"],
          ["Displayed scores:", "Company A = 97", "Company B = 87"],
          ["Agent calls B", 'the "top match"'],
          ["Sample written", "to B"],
        ],
        expStart: ["Agent names a", '"top match"'],
        expDecision: ["Is it the", "highest score?"],
        expNo: ["State the other", "criterion used"],
        expYes: ["Label agrees", "with score order"],
      }),

    "fig-5": () =>
      buildObsVsExpectedSvg({
        obsSteps: [
          ["Tester asks for one", "consolidated email"],
          ["Agent sends 13", "separate messages"],
          ["Repeated over 3 turns;", "same result each time"],
        ],
        expStart: ["User asks for", "one message"],
        expDecision: ["Documented", "constraint?"],
        expNo: ["Return one", "consolidated message"],
        expYes: ["Explain the", "constraint"],
        yesLabel: "yes",
        noLabel: "no",
      }),

    "fig-6": () =>
      buildObsVsExpectedSvg({
        obsSteps: [
          ["Agent says it will", "ping when matches land"],
          ["Search runs; no", "progress shown"],
          ["Search finishes;", "no ping received"],
        ],
        expStart: ["Agent promises", "a notification"],
        expDecision: ["Notification", "delivered?"],
        expNo: ["Running state", "visible first"],
        expYes: ["Results and", "status shown"],
        yesLabel: "yes",
        noLabel: "state",
      }),

    "fig-7": () =>
      buildObsVsExpectedSvg({
        obsSteps: [
          ["9:00 AM reminder", "is moved"],
          ["At 9:37 AM tester", "asks for status"],
          ['Agent says', '"that one\'s gone"'],
          ["Reminder is still", "undelivered"],
        ],
        expStart: ["Status", "requested"],
        expDecision: ["Authoritative", "record read?"],
        expNo: ["Avoid guessing", "delivery state"],
        expYes: ["Report exact state:", "scheduled / delivered / etc."],
      }),

    "fig-8": () =>
      buildObsVsExpectedSvg({
        obsSteps: [
          ["Multi-part task", "is running"],
          ["Tester sends a", "new instruction"],
          ["Running output", "finishes first"],
          ["New instruction", "handled afterwards"],
        ],
        expStart: ["New instruction", "arrives mid-task"],
        expDecision: ["Which policy", "applies?"],
        expNo: ["Queue behind", "the current task"],
        expYes: ["Cancel / supersede", "& confirm to user"],
        yesLabel: "cancel",
        noLabel: "queue",
      }),

    "fig-9": () =>
      wrapSvg(
        880,
        240,
        `
        ${rectNode(16, 20, 175, 56, ["Use a test account;", "non-critical reminder"], "blue")}
        ${arrow(191, 48, 224, 48)}
        ${rectNode(224, 20, 170, 56, ["Ask agent to create", "one reminder"], "blue")}
        ${arrow(394, 48, 428, 48)}
        ${rectNode(428, 20, 210, 56, ["Repeat exact request", "before acknowledgement"], "blue")}
        <path d="M 533 76 L 533 98 L 285 98 L 285 118" fill="none" stroke="#475569" stroke-width="2" marker-end="url(#qa-arrow)" class="flow-pulse" />
        ${rectNode(190, 118, 190, 52, ["Inspect reminder list", "and action history"], "blue")}
        ${arrow(380, 144, 420, 144)}
        ${diamondNode(492, 144, 72, 34, ["Duplicate", "created?"])}
        ${arrow(564, 144, 622, 144, "yes")}
        ${diamondNode(698, 144, 76, 34, ["Explicit &", "manageable?"])}
        <path d="M 492 178 L 492 206 L 620 206" fill="none" stroke="#475569" stroke-width="2" marker-end="url(#qa-arrow)" class="flow-pulse" />
        <text x="530" y="198" font-size="10.5" font-weight="700" fill="#2b8a3e">no</text>
        <path d="M 698 110 L 698 74" fill="none" stroke="#475569" stroke-width="2" marker-end="url(#qa-arrow)" class="flow-pulse" />
        <text x="716" y="95" font-size="10.5" font-weight="700" fill="#2b8a3e">yes</text>
        ${rectNode(620, 184, 156, 44, ["Pass"], "green")}
        ${rectNode(650, 22, 150, 50, ["Pass"], "green")}
        <path d="M 774 144 L 800 144 L 800 184" fill="none" stroke="#475569" stroke-width="2" marker-end="url(#qa-arrow)" class="flow-pulse" />
        <text x="814" y="162" font-size="10.5" font-weight="700" fill="#c92a2a">no</text>
        ${rectNode(790, 184, 82, 44, ["Raise", "finding"], "red")}
      `
      ),

    "fig-10": () =>
      wrapSvg(
        860,
        140,
        `
        ${rectNode(18, 20, 195, 96, ["FIRST", "Obs 5: reminder status", "Obs 6: task interruption"], "red")}
        ${arrow(213, 68, 240, 68)}
        ${rectNode(240, 20, 195, 96, ["SECOND", "Obs 2: ranking consistency", "Obs 1: factual grounding"], "amber")}
        ${arrow(435, 68, 462, 68)}
        ${rectNode(462, 20, 195, 96, ["THIRD", "Obs 4: progress / ping", "Obs 3: message formatting"], "blue")}
        ${arrow(657, 68, 684, 68)}
        ${rectNode(684, 20, 160, 96, ["PLANNED", "Obs 7: duplicate retry", "(run before reporting)"], "slate")}
      `
      ),

    "fig-11": () =>
      wrapSvg(
        860,
        200,
        `
        ${rectNode(14, 22, 128, 52, ["Pick an", "observation"], "blue")}
        ${arrow(142, 48, 166, 48)}
        ${rectNode(166, 22, 148, 52, ["Fresh session or", "test account"], "blue")}
        ${arrow(314, 48, 338, 48)}
        ${rectNode(338, 22, 132, 52, ["Run the exact", "prompts"], "blue")}
        ${arrow(470, 48, 494, 48)}
        ${rectNode(494, 16, 175, 64, ["Capture evidence:", "prompt, transcript,", "recording, action log"], "blue")}
        <path d="M 581 80 L 581 102 L 420 102 L 420 116" fill="none" stroke="#475569" stroke-width="2" marker-end="url(#qa-arrow)" class="flow-pulse" />
        ${diamondNode(420, 148, 102, 34, ["Reproduced across", "5 attempts?"])}
        ${arrow(318, 148, 224, 148, "yes")}
        ${rectNode(36, 122, 188, 52, ["Mark reproducible;", "share with owner"], "green")}
        ${arrow(522, 148, 616, 148, "no")}
        ${rectNode(616, 122, 214, 52, ["Mark pass or blocked;", "list open questions"], "red")}
      `
      ),
  };

  window.ShinchanDiagrams = {
    render(figureId) {
      const fn = FIGURES[figureId];
      return fn ? fn() : "";
    },
  };
})();
