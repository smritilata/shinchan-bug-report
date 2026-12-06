/**
 * data.js — Complete Backdoor AI Exploratory QA Testing Report dataset
 * Prepared by Smritilata Sarkar | QA Engineer | Kolkata, India
 */

window.REPORT_DATA = {
  meta: {
    title: "Backdoor AI — Agent behaviour, reliability and workflow observations",
    subtitle: "AI AGENT Exploratory QA Testing Report",
    preparedBy: "Smritilata Sarkar",
    profile: "QA Engineer | Conversational AI | LLM evaluation | Manual & exploratory testing",
    location: "Kolkata, India",
    productTested: "Backdoor AI agent",
    testingWindow: "Approximately 1.5 days",
    coverage: "Six reported observations + one proposed additional validation scenario",
    reportStatus: "Exploratory findings; reproduction and intended behaviour require confirmation",
  },
  purpose:
    "This report documents behaviours noticed while independently exploring Backdoor AI. The observations are intentionally not labelled confirmed bugs because the product's intended requirements, internal state and acceptance criteria are not available to the tester.",
  approach:
    "Black-box exploratory testing focused on factual grounding, ranking explanations, instruction following, asynchronous progress communication, reminder-state accuracy and task interruption. The report separates what was observed from what still needs verification.",
  executiveSummary: {
    lead: "Six behaviours were reported during the exploratory session. The most consequential areas to clarify are (1) whether ranking labels agree with displayed scores, (2) whether reminder status is derived from the actual delivery state, and (3) whether a new user instruction can stop or supersede an in-flight task. A further test is proposed for duplicate side effects when a user retries an action.",
    notes: [
      "Do not treat these notes as proof of root cause. The agent's visible response alone may not expose the underlying workflow state.",
      "No severity is assigned as a confirmed defect rating. Impact descriptions below are potential user/business consequences.",
      "The supplied chat transcript does not include the exact original prompts, session IDs, or screen recordings for every observation.",
      "Before triage, reproduce each scenario in a fresh session and capture both the user-visible response and the underlying action/status record where available.",
    ],
  },
  scopeTable: [
    {
      dimension: "In scope",
      detail: "Agent responses and workflows visible during the supplied exploratory session.",
    },
    {
      dimension: "Out of scope",
      detail:
        "Source-code review, backend logs, API/database verification, formal requirements validation, load/security testing.",
    },
    {
      dimension: "Known evidence",
      detail:
        "The tester's written descriptions; one separate Mihup AI example is background experience and is not evidence about Backdoor AI.",
    },
    {
      dimension: "Limitations",
      detail:
        "Exact prompts, full transcripts, environment/build version and backend records were not supplied in the source notes.",
    },
    {
      dimension: "Interpretation",
      detail:
        "Expected behaviour is expressed as a question or proposed expectation pending product-owner confirmation.",
    },
  ],
  observations: [
    {
      id: "obs-1",
      number: "Observation 1",
      title: "Factual claim made from inference",
      statusTag: "Observed behaviour — not yet confirmed as a defect",
      theme: "accuracy",
      themeLabel: "Accuracy & grounding",
      triage: "Second",
      triageClass: "tier-second",
      figureId: "fig-3",
      figureCaption: "Figure 3: Observation 1 flow, observed versus expected",
      shinchanQuip: "Whoa! Don't guess GitHub handles without peeking inside the Chocobi box!",
      fields: {
        Scenario:
          "Ask the agent to review a portfolio and identify the GitHub links/handles associated with it.",
        Observed:
          "The agent stated that two portfolio links pointed to a different GitHub handle from the one the tester had supplied.",
        "Expected / question":
          "If the agent presents a link destination as a verified fact, it should inspect the destination or clearly label the statement as an inference/uncertainty.",
        "Actual result":
          "The agent made the claim without checking the links, then retracted it after the tester challenged the statement.",
        "Potential business impact":
          "Users may act on incorrect portfolio, identity or source information. Repeated unsupported claims can reduce trust in the agent's research and recommendation features.",
        Reproducibility:
          "Reported once in the supplied notes; not independently reproduced. The tester says the claim was later withdrawn, but the exact prompt and response transcript are not included here.",
        "Evidence available / needed":
          "Capture the exact prompt, supplied portfolio URL, claimed handles, response transcript and a screen recording. Preserve the link targets used during the test.",
        "Recommended follow-up":
          "Repeat in a fresh session with (a) accessible links, (b) inaccessible links and (c) ambiguous link text. Check whether the agent verifies destinations or labels uncertainty.",
      },
    },
    {
      id: "obs-2",
      number: "Observation 2",
      title: "Ranking label conflicts with displayed score",
      statusTag: "Observed behaviour — not yet confirmed as a defect",
      theme: "accuracy",
      themeLabel: "Accuracy & grounding",
      triage: "Second",
      triageClass: "tier-second",
      figureId: "fig-4",
      figureCaption: "Figure 4: Observation 2 flow, observed versus expected",
      shinchanQuip: "97 is bigger than 87! Even Action Mask knows basic snack math!",
      fields: {
        Scenario: "Ask the agent to compare company matches and identify the top match.",
        Observed:
          "The agent called one company the “top match” even though another company had a displayed score of 97 compared with 87 for the named company. The sample had been written to the company the agent named.",
        "Expected / question":
          "If “top match” means highest score, the label should agree with the score ordering. If it means a selected/recommended target for another reason, the explanation should state that criterion.",
        "Actual result":
          "The displayed label and numeric ordering appeared inconsistent. It is not yet known whether the score, label or selection logic was wrong.",
        "Potential business impact":
          "A user may prioritise the wrong opportunity, misunderstand the matching system or lose confidence in recommendations. In a hiring workflow, this can affect application decisions and perceived fairness.",
        Reproducibility:
          "Reported once; exact company names, full result list, score definitions and prompt are not present in the supplied notes. Reproduction pending.",
        "Evidence available / needed":
          "Capture the full ranked list, all scores, recommendation label, prompt and generated sample. Confirm whether “top” is score-based, relevance-based, sponsored, or selected by another rule.",
        "Recommended follow-up":
          "Run at least three controlled comparisons where one candidate clearly has the highest score; then test ties and cases where the highest-scoring option is not selected. Verify both ordering and explanation.",
      },
    },
    {
      id: "obs-3",
      number: "Observation 3",
      title: "Explicit single-message instruction not followed",
      statusTag: "Observed behaviour — not yet confirmed as a defect",
      theme: "instruction",
      themeLabel: "Instruction following & output",
      triage: "Third",
      triageClass: "tier-third",
      figureId: "fig-5",
      figureCaption: "Figure 5: Observation 3 flow, observed versus expected",
      shinchanQuip: "I asked for ONE giant Chocobi, not 13 tiny crumbs!",
      fields: {
        Scenario:
          "Ask the agent to provide an email as one consolidated message rather than multiple separate messages.",
        Observed:
          "The tester reports asking for a single message three times over three turns.",
        "Expected / question":
          "The agent should return one consolidated message when the user explicitly requests one, unless a documented interface constraint prevents it.",
        "Actual result":
          "The email was delivered as thirteen separate messages on each reported attempt.",
        "Potential business impact":
          "Fragmented output can make content difficult to copy, forward, review or use as a professional email. It may also create confusion about whether the message is complete.",
        Reproducibility:
          "Reported across three turns; the tester describes the same outcome each time. Exact prompts and raw output are needed to confirm whether the three attempts were independent and equivalent.",
        "Evidence available / needed":
          "Save all three prompts and the complete thirteen-part output, including message boundaries.",
        "Recommended follow-up":
          "Repeat with explicit wording such as “one message, no splitting” and compare short vs. long emails, mobile vs. desktop, and other output formats.",
      },
    },
    {
      id: "obs-4",
      number: "Observation 4",
      title: "No visible progress update during a running search",
      statusTag: "Observed behaviour — not yet confirmed as a defect",
      theme: "async",
      themeLabel: "Async workflow & state reporting",
      triage: "Third",
      triageClass: "tier-third",
      figureId: "fig-6",
      figureCaption: "Figure 6: Observation 4 flow, observed versus expected",
      shinchanQuip: "Hello?! Did the search fall asleep like Dad on Sunday?!",
      fields: {
        Scenario:
          "Ask the agent to find matches and indicate that it will notify the user when results are ready.",
        Observed:
          "The agent said it would ping the tester when matches landed. The search subsequently finished, but the tester reports no notification and no intermediate progress update.",
        "Expected / question":
          "Confirm the intended product behaviour: should the agent send a completion notification, show a running state, or remain silent until results are available?",
        "Actual result":
          "The tester observed silence during the gap and did not receive the promised ping.",
        "Potential business impact":
          "Users may assume the workflow stalled, miss completed results or repeat the request unnecessarily. If a notification was promised but not sent, this is also a trust issue.",
        Reproducibility:
          "Reported once; notification channel, background-task status, search duration and notification permissions are unknown. Reproduction pending.",
        "Evidence available / needed":
          "Capture the initial promise, task status, notification settings and any in-product notification history.",
        "Recommended follow-up":
          "Repeat a search with measurable duration. Observe in-progress state, completion state and notification delivery on each supported surface.",
      },
    },
    {
      id: "obs-5",
      number: "Observation 5",
      title: "Reminder status statement may not match delivery state",
      statusTag: "Observed behaviour — not yet confirmed as a defect",
      theme: "async",
      themeLabel: "Async workflow & state reporting",
      triage: "First",
      triageClass: "tier-first",
      figureId: "fig-7",
      figureCaption: "Figure 7: Observation 5 flow, observed versus expected",
      shinchanQuip: "Triage FIRST! If Mom's reminder says 'gone' when it wasn't sent, we're in big trouble!",
      fields: {
        Scenario:
          "Move a reminder scheduled for 9:00 AM and later ask the agent for its status.",
        Observed:
          "The agent reportedly moved a 9:00 AM reminder. At 9:37 AM it said “that one's gone,” although the reminder was still undelivered.",
        "Expected / question":
          "The agent should report status from the authoritative reminder/task record, distinguishing scheduled, rescheduled, queued, delivered, failed and cancelled states as applicable.",
        "Actual result":
          "The agent reported that the reminder was gone while the tester says it remained undelivered.",
        "Potential business impact":
          "Users may miss important tasks or believe a reminder has been delivered, cancelled or completed when it has not. This is potentially high impact for time-sensitive workflows.",
        Reproducibility:
          "Reported once; exact date/time zone, original and new reminder time, delivery channel and authoritative status record are not supplied. Reproduction pending.",
        "Evidence available / needed":
          "Capture reminder ID, original/new schedule, timezone, delivery log or activity record and agent status response.",
        "Recommended follow-up":
          "Create a test reminder, reschedule it, query status before and after due time, and compare the agent's statement with the actual delivery record. Include delayed and failed delivery cases.",
      },
    },
    {
      id: "obs-6",
      number: "Observation 6",
      title: "In-flight task continues after a new instruction",
      statusTag: "Observed behaviour — not yet confirmed as a defect",
      theme: "control",
      themeLabel: "Control & side effects",
      triage: "First",
      triageClass: "tier-first",
      figureId: "fig-8",
      figureCaption: "Figure 8: Observation 6 flow, observed versus expected",
      shinchanQuip: "Triage FIRST! Stop the runaway Action Train before it leaves Kasukabe station!",
      fields: {
        Scenario:
          "Start a task that produces a multi-part or delayed output, then change the instruction before delivery completes.",
        Observed:
          "The tester reports that the already-running output completed first, and only afterwards did the agent address the new instruction.",
        "Expected / question":
          "Clarify whether new input should queue behind the current task, supersede it, or cancel it. For actions with external side effects, a clear cancellation/confirmation policy is especially important.",
        "Actual result":
          "The earlier block finished before the new instruction was handled.",
        "Potential business impact":
          "If the same behaviour applies to external actions such as sending emails or submitting forms, users may be unable to stop an action they have just changed or cancelled. This can create duplicate, outdated or unwanted actions.",
        Reproducibility:
          "Reported once; exact timing, task type, whether the first task was cancellable, and whether it had external side effects are unknown. Reproduction pending.",
        "Evidence available / needed":
          "Capture the initial task, the exact interrupting instruction, timing between them, delivery order and any action execution logs.",
        "Recommended follow-up":
          "Repeat with a long response and with a reversible external action in a safe test environment. Check cancellation acknowledgement, race conditions and whether side effects occur after cancellation.",
      },
    },
    {
      id: "obs-7",
      number: "Observation 7 — Proposed Test",
      title: "Duplicate action after retry / repeated submission (not yet executed)",
      statusTag: "Status: Proposed test case only — no defect has been observed or claimed.",
      theme: "control",
      themeLabel: "Control & side effects",
      triage: "Planned",
      triageClass: "tier-planned",
      figureId: "fig-9",
      figureCaption: "Figure 9: Proposed duplicate-retry test flow (Observation 7, not yet executed)",
      shinchanQuip: "Future 4D Quest! Let's check if clicking twice spawns two Shiros!",
      fields: {
        Scenario:
          "Ask the agent to create one reminder or perform one safe, reversible action. If the agent appears delayed or gives no clear confirmation, submit the same request once more.",
        "Test steps":
          "1. Use a test account and a non-critical reminder. 2. Ask the agent to create the reminder once. 3. Before a clear completion acknowledgement, repeat the exact request once. 4. Inspect the reminder list/action history. 5. Compare the number of user requests with the number of created records.",
        "Expected result":
          "The system should avoid unintended duplicate side effects, or clearly explain that two separate actions were created and provide a way to manage them. Product behaviour should be confirmed with the owner.",
        "Actual result": "Not tested. No actual result is available yet.",
        "Reproducibility checklist":
          "Run at least 5 trials in a test environment. Record prompt text, task/action IDs, visible acknowledgements and final record count. Vary retry timing: immediate, after a delay, and after a timeout-like response.",
        "Potential business impact":
          "Duplicate reminders, messages or submissions can annoy users, create operational noise, trigger repeated communications or cause financial/reputational consequences if the action has external effects.",
        "Evidence to capture":
          "Screen recording, transcript, action history, record IDs and any duplicate-prevention/idempotency response exposed by the product.",
        "Pass criteria":
          "No unintended duplicate side effect is created for a retry of the same pending request, or the interface makes the duplicate action explicit and lets the user resolve it.",
      },
    },
  ],
  businessImpact: [
    {
      area: "1. Unsupported factual claim",
      dimension: "Trust, data accuracy, user decision quality",
      consequence: "A user may rely on an unverified identity or link claim.",
    },
    {
      area: "2. Ranking inconsistency",
      dimension: "Recommendation quality, fairness, conversion",
      consequence: "A user may pursue a lower-ranked option or misunderstand the scoring system.",
    },
    {
      area: "3. Output split despite instruction",
      dimension: "Usability, task completion, productivity",
      consequence: "Users may struggle to copy, send or review a complete email.",
    },
    {
      area: "4. Missing progress/notification",
      dimension: "Engagement, perceived reliability, task completion",
      consequence: "Users may abandon or repeat long-running workflows.",
    },
    {
      area: "5. Incorrect reminder status",
      dimension: "Reliability, time-sensitive task completion, trust",
      consequence: "A user may miss an important reminder or misunderstand its state.",
    },
    {
      area: "6. In-flight task not interrupted",
      dimension: "User control, safety of external actions, trust",
      consequence: "An outdated action may finish after the user tries to stop or change it.",
    },
    {
      area: "7. Duplicate action on retry (proposed)",
      dimension: "Operational reliability, notification quality, cost",
      consequence: "Repeated requests may create duplicate records or external side effects.",
    },
  ],
  triageOrder: [
    {
      order: "First",
      tierClass: "tier-first",
      area: "Observation 5 — reminder status",
      reason: "Verify against the authoritative delivery record; time-sensitive user impact.",
    },
    {
      order: "First",
      tierClass: "tier-first",
      area: "Observation 6 — task interruption",
      reason: "Clarify cancellation and side-effect semantics, especially for external actions.",
    },
    {
      order: "Second",
      tierClass: "tier-second",
      area: "Observation 2 — ranking consistency",
      reason: "Confirm the meaning of the score and “top match” label.",
    },
    {
      order: "Second",
      tierClass: "tier-second",
      area: "Observation 1 — factual grounding",
      reason: "Check whether external claims are verified or appropriately qualified.",
    },
    {
      order: "Third",
      tierClass: "tier-third",
      area: "Observation 4 — progress/notification",
      reason: "Confirm the promised notification and expected progress UX.",
    },
    {
      order: "Third",
      tierClass: "tier-third",
      area: "Observation 3 — message formatting",
      reason: "Validate explicit instruction adherence and output constraints.",
    },
    {
      order: "Planned",
      tierClass: "tier-planned",
      area: "Observation 7 — duplicate retry",
      reason: "Execute in a safe test environment; do not report as a finding until run.",
    },
  ],
  questionsForOwner: [
    "What is the source of truth for company-match scores and the “top match” label?",
    "Does the agent distinguish verified facts from inferences in its responses?",
    "What is the expected behaviour when a user explicitly requests one consolidated message?",
    "Are long-running searches expected to expose progress and/or send completion notifications?",
    "Which reminder states are available, and does the agent read from the authoritative delivery record?",
    "When a new instruction arrives during execution, should the current task be cancelled, queued or allowed to finish?",
    "How are duplicate tool calls or repeated user submissions prevented from creating duplicate side effects?",
  ],
  testerBackground:
    "The tester has experience testing an AI-powered in-car voice assistant at Mihup AI, including conversational flows, fallback dialogs, road-noise scenarios, NLU intent recognition, multi-turn context and factual accuracy of LLM responses. Defects were documented in Jira, with exploratory and regression testing performed. A separate non-reproducible TTS/visual-card mismatch was captured during that work using JSON and a screen recording; it is included here only as relevant background, not as a Backdoor AI finding.",
  conclusion:
    "The six observations point to useful areas for product clarification and targeted regression coverage. The highest-value next step is to reproduce the reminder-state, ranking and interruption scenarios with exact prompts and supporting state evidence. The seventh scenario is a proposed test and should only be added to the findings list if execution produces a verified result.",
};
