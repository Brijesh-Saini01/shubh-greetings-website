// Frontend-only celebration audio engine using Web Audio API + existing /audio.mpeg.
// Respects browser autoplay restrictions and cleans up safely on stop/unmount.
import { festivalAudio } from "./festivalAudio";

// Note frequencies (Hz)
const MELODIES = {
  "birthday-melody": [
    [261.63, 0.25], [261.63, 0.15], [293.66, 0.35], [261.63, 0.35], [349.23, 0.35], [329.63, 0.6],
    [261.63, 0.25], [261.63, 0.15], [293.66, 0.35], [261.63, 0.35], [392.0, 0.35], [349.23, 0.6],
    [261.63, 0.25], [261.63, 0.15], [523.25, 0.35], [440.0, 0.35], [349.23, 0.35], [329.63, 0.35], [293.66, 0.55],
    [466.16, 0.25], [466.16, 0.15], [440.0, 0.35], [349.23, 0.35], [392.0, 0.35], [349.23, 0.7],
  ],
  "romantic-music": [
    [261.63, 0.45], [329.63, 0.45], [392.0, 0.45], [493.88, 0.65],
    [220.0, 0.45], [261.63, 0.45], [329.63, 0.45], [392.0, 0.65],
    [174.61, 0.45], [261.63, 0.45], [349.23, 0.45], [440.0, 0.65],
    [196.0, 0.45], [246.94, 0.45], [293.66, 0.45], [392.0, 0.8],
  ],
  "anniversary-music": [
    [329.63, 0.4], [392.0, 0.4], [493.88, 0.55], [440.0, 0.4],
    [392.0, 0.55], [349.23, 0.4], [329.63, 0.65],
    [293.66, 0.4], [349.23, 0.4], [440.0, 0.55], [392.0, 0.4],
    [349.23, 0.4], [329.63, 0.4], [261.63, 0.8],
  ],
};

class CelebrationAudioEngine {
  constructor() {
    this.ctx = null;
    this.loopTimer = null;
    this.activeTrack = null;
    this.userEnabled = false;
    this.isPlaying = false;
    this.pausedByInactivity = false;
    this.pageActive =
      typeof document !== "undefined" ? !document.hidden : true;
    this.listenersAttached = false;
    this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
    this.handleWindowBlur = this.handleWindowBlur.bind(this);
    this.handleWindowFocus = this.handleWindowFocus.bind(this);
    this.handlePageHide = this.handlePageHide.bind(this);
  }

  getState() {
    return {
      userEnabled: this.userEnabled,
      isPlaying: this.isPlaying,
      pageActive: this.pageActive,
      pausedByInactivity: this.pausedByInactivity,
      activeTrack: this.activeTrack,
    };
  }

  attachLifecycleListeners() {
    if (typeof document === "undefined" || typeof window === "undefined") return;
    if (this.listenersAttached) return;
    document.addEventListener("visibilitychange", this.handleVisibilityChange);
    window.addEventListener("blur", this.handleWindowBlur);
    window.addEventListener("focus", this.handleWindowFocus);
    window.addEventListener("pagehide", this.handlePageHide);
    this.listenersAttached = true;
  }

  pauseForInactivity() {
    this.pageActive = false;
    if (!this.userEnabled || !this.activeTrack || this.activeTrack === "soft-none") {
      return;
    }
    if (this.activeTrack === "festive-melody") {
      // festivalAudio handles its own smart pause preserving currentTime
      this.pausedByInactivity = true;
      this.isPlaying = false;
      return;
    }
    if (this.isPlaying && this.ctx && this.ctx.state === "running") {
      this.pausedByInactivity = true;
      this.isPlaying = false;
      if (this.loopTimer) {
        window.clearTimeout(this.loopTimer);
        this.loopTimer = null;
      }
      this.ctx.suspend().catch(() => {});
    }
  }

  resumeIfActive() {
    const isHidden = typeof document !== "undefined" && document.hidden;
    if (isHidden) {
      this.pageActive = false;
      return;
    }
    this.pageActive = true;
    if (!this.userEnabled || !this.pausedByInactivity || !this.activeTrack) {
      return;
    }
    this.pausedByInactivity = false;
    if (this.activeTrack === "festive-melody") {
      this.isPlaying = true;
      festivalAudio.resumeIfActive();
      return;
    }
    if (this.ctx) {
      this.isPlaying = true;
      this.ctx
        .resume()
        .then(() => {
          if (this.isPlaying && this.activeTrack && !this.loopTimer) {
            this.playSequence(this.activeTrack);
          }
        })
        .catch(() => {
          this.isPlaying = false;
        });
    }
  }

  handleVisibilityChange() {
    if (document.hidden) {
      this.pauseForInactivity();
      return;
    }
    this.resumeIfActive();
  }

  handleWindowBlur() {
    this.pauseForInactivity();
  }

  handleWindowFocus() {
    this.resumeIfActive();
  }

  handlePageHide(event) {
    if (event && event.persisted) {
      this.pauseForInactivity();
    } else {
      this.stop();
    }
  }

  getContext() {
    if (typeof window === "undefined") return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  playSequence(trackId) {
    const notes = MELODIES[trackId];
    const ctx = this.getContext();
    if (!notes || !ctx) return;

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    let offset = ctx.currentTime + 0.05;
    let totalSec = 0;

    for (const [freq, dur] of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = trackId === "romantic-music" ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, offset);

      gain.gain.setValueAtTime(0.0001, offset);
      gain.gain.exponentialRampToValueAtTime(0.09, offset + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, offset + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(offset);
      osc.stop(offset + dur + 0.02);

      offset += dur;
      totalSec += dur;
    }

    this.loopTimer = window.setTimeout(() => {
      if (this.isPlaying && this.activeTrack === trackId) {
        this.playSequence(trackId);
      }
    }, Math.ceil((totalSec + 0.3) * 1000));
  }

  start(trackId, { fromStart = true } = {}) {
    if (!trackId || trackId === "soft-none") {
      this.stop();
      return;
    }
    this.attachLifecycleListeners();

    // Prevent restarting from 0 if the exact same track is already playing
    if (!fromStart && this.activeTrack === trackId && this.isPlaying) {
      return;
    }

    const isSameTrack = this.activeTrack === trackId;
    if (!isSameTrack) {
      this.stop();
    }

    this.activeTrack = trackId;
    this.userEnabled = true;
    this.pausedByInactivity = false;

    const isHidden = typeof document !== "undefined" && document.hidden;
    if (isHidden) {
      this.pageActive = false;
      this.pausedByInactivity = true;
      this.isPlaying = false;
      if (trackId === "festive-melody") {
        festivalAudio.start({ fromStart });
      }
      return;
    }

    this.pageActive = true;
    this.isPlaying = true;

    if (trackId === "festive-melody") {
      festivalAudio.start({ fromStart });
      return;
    }

    try {
      this.playSequence(trackId);
    } catch {
      this.stop();
    }
  }

  pause() {
    this.userEnabled = false;
    this.isPlaying = false;
    this.pausedByInactivity = false;
    if (this.loopTimer) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.activeTrack === "festive-melody") {
      festivalAudio.pause();
    } else if (this.ctx && this.ctx.state === "running") {
      this.ctx.suspend().catch(() => {});
    }
  }

  stop() {
    this.userEnabled = false;
    this.isPlaying = false;
    this.pausedByInactivity = false;
    this.activeTrack = null;
    if (this.loopTimer) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    festivalAudio.stop();
  }
}

export const celebrationAudio = new CelebrationAudioEngine();
