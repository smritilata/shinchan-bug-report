/**
 * audio.js — Zero-dependency Web Audio API Sound Engine for Shinchan 4D QA Portfolio
 * Synthesizes playful Chocobi pops, Action-Beam sweeps, and Retest Arcade chimes.
 */

(function () {
  "use strict";

  let ctx = null;
  let enabled = false;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = "sine", gainVal = 0.08, delay = 0) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  window.ShinchanAudio = {
    isEnabled() {
      return enabled;
    },
    toggle() {
      enabled = !enabled;
      if (enabled) {
        this.playChocobiPop();
      }
      return enabled;
    },
    playChocobiPop() {
      if (!enabled) return;
      playTone(523.25, 0.09, "triangle", 0.09, 0);
      playTone(783.99, 0.12, "triangle", 0.09, 0.05);
    },
    playActionBeam() {
      const c = ensureContext();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.28);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.07, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.36);
      playTone(1046.5, 0.18, "sine", 0.07, 0.18);
      playTone(1318.5, 0.22, "sine", 0.07, 0.25);
    },
    playRetestStep(stepIndex) {
      if (!enabled) return;
      const notes = [440, 493.88, 587.33, 659.25, 880];
      playTone(notes[stepIndex % notes.length], 0.14, "square", 0.05, 0);
    },
  };
})();
