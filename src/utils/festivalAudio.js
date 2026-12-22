// Singleton HTML5 Audio controller using public/audio.mpeg (copied to build/audio.mpeg).
// Smart playback strictly tracks:
// - userEnabled / shouldPlay  (user explicitly started music)
// - isPlaying()               (currently playing vs paused)
// - pageActive                (tab visible & window focused)
// - pausedByVisibility        (paused due to inactivity/hidden tab/blur/suspend)
// Pauses preserving exact currentTime on tab switch, visibility loss, blur, or pagehide.
// Resumes from exact paused position when active again ONLY if user had enabled playback.
// Stops completely and resets to 0 on exit, Create Another, or unmount.

const AUDIO_SRC = `${process.env.PUBLIC_URL || ""}/audio.mpeg`;

class GreetingAudioController {
  constructor() {
    this.audio = null;
    this.shouldPlay = false; // Kept synced with userEnabled for compatibility
    this.userEnabled = false;
    this.pausedByVisibility = false;
    this.pageActive =
      typeof document !== "undefined" ? !document.hidden : true;
    this.unlocked = false;
    this.unlocking = false;
    this.listenersAttached = false;
    this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
    this.handleWindowBlur = this.handleWindowBlur.bind(this);
    this.handleWindowFocus = this.handleWindowFocus.bind(this);
    this.handlePageHide = this.handlePageHide.bind(this);
    this.handlePageExit = this.handlePageExit.bind(this);
  }

  getAudioSrc() {
    return AUDIO_SRC;
  }

  getState() {
    return {
      userEnabled: this.userEnabled || this.shouldPlay,
      isPlaying: this.isPlaying(),
      pageActive: this.pageActive,
      pausedByInactivity: this.pausedByVisibility,
      currentTime: this.audio ? this.audio.currentTime || 0 : 0,
    };
  }

  isSupported() {
    return typeof window !== "undefined" && typeof window.Audio !== "undefined";
  }

  attachLifecycleListeners() {
    if (typeof document === "undefined" || typeof window === "undefined") return;
    if (this.listenersAttached) return;
    document.addEventListener("visibilitychange", this.handleVisibilityChange);
    window.addEventListener("blur", this.handleWindowBlur);
    window.addEventListener("focus", this.handleWindowFocus);
    window.addEventListener("pagehide", this.handlePageHide);
    window.addEventListener("beforeunload", this.handlePageExit);
    this.listenersAttached = true;
  }

  detachLifecycleListeners() {
    if (typeof document === "undefined" || typeof window === "undefined") return;
    if (!this.listenersAttached) return;
    document.removeEventListener("visibilitychange", this.handleVisibilityChange);
    window.removeEventListener("blur", this.handleWindowBlur);
    window.removeEventListener("focus", this.handleWindowFocus);
    window.removeEventListener("pagehide", this.handlePageHide);
    window.removeEventListener("beforeunload", this.handlePageExit);
    this.listenersAttached = false;
  }

  pauseForInactivity() {
    this.pageActive = false;
    if (!this.audio) return;
    const enabled = this.shouldPlay || this.userEnabled;
    if (enabled && !this.audio.paused) {
      this.pausedByVisibility = true;
      try {
        this.audio.pause();
      } catch {
        // Ignore pause errors
      }
    }
  }

  resumeIfActive() {
    const isHidden = typeof document !== "undefined" && document.hidden;
    if (isHidden) {
      this.pageActive = false;
      return;
    }
    this.pageActive = true;
    const enabled = this.shouldPlay || this.userEnabled;
    if (!this.audio || !enabled || !this.pausedByVisibility) return;

    this.pausedByVisibility = false;
    const playPromise = this.audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch((err) => {
        // Gracefully handle browser policies blocking automatic resumption
        if (process.env.NODE_ENV === "development") {
          // eslint-disable-next-line no-console
          console.warn(
            "[Shubh Greetings Audio] Resume after return was blocked:",
            err?.name || err
          );
        }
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
    // If browser is suspending the page into bfcache/background, pause preserving position;
    // otherwise stop cleanly on full unload/navigation away.
    if (event && event.persisted) {
      this.pauseForInactivity();
    } else {
      this.stop();
    }
  }

  handlePageExit() {
    this.stop();
  }

  ensureInstance() {
    if (!this.isSupported()) return null;
    this.attachLifecycleListeners();

    if (!this.audio) {
      const audio = new window.Audio(AUDIO_SRC);
      audio.loop = true;
      // Avoid eagerly downloading the 459 KB audio file before user interaction.
      // unlock() primes playback immediately inside the user's surprise CTA click.
      audio.preload = "none";
      audio.volume = 0.7;
      audio.setAttribute("playsinline", "");

      audio.addEventListener("error", () => {
        // eslint-disable-next-line no-console
        console.error(
          `[Shubh Greetings Audio] Failed to load audio at ${AUDIO_SRC}.`
        );
      });

      this.audio = audio;
    }
    return this.audio;
  }

  // Silently primes the singleton HTMLAudioElement inside the user's original CTA click
  // so audible playback can begin later (at CURTAINS_OPENING) without autoplay blocks.
  unlock() {
    if (this.shouldPlay || this.userEnabled || this.unlocking) {
      return Promise.resolve({ status: "skipped" });
    }
    const audio = this.ensureInstance();
    if (!audio) return Promise.resolve({ status: "unsupported" });
    if (this.unlocked) return Promise.resolve({ status: "unlocked" });

    this.unlocking = true;
    try {
      audio.muted = true;
      audio.currentTime = 0;
    } catch {
      // Ignore if metadata is not ready yet
    }

    let playPromise;
    try {
      playPromise = audio.play();
    } catch (err) {
      this.unlocking = false;
      try {
        audio.muted = false;
      } catch {
        // Ignore
      }
      return Promise.resolve({ status: "error", error: err });
    }

    const finalize = () => {
      this.unlocking = false;
      this.unlocked = true;
      // Only pause if CURTAINS_OPENING hasn't already called start()
      if (!this.shouldPlay && !this.userEnabled) {
        try {
          audio.pause();
          audio.currentTime = 0;
          audio.muted = false;
        } catch {
          // Ignore pause/reset errors
        }
      } else {
        try {
          audio.muted = false;
        } catch {
          // Ignore
        }
      }
      return { status: "unlocked" };
    };

    if (playPromise && typeof playPromise.then === "function") {
      return playPromise.then(finalize).catch((err) => {
        this.unlocking = false;
        if (!this.shouldPlay && !this.userEnabled) {
          try {
            audio.muted = false;
          } catch {
            // Ignore
          }
        }
        return { status: "blocked", error: err };
      });
    }

    return Promise.resolve(finalize());
  }

  // Starts audible playback of the singleton audio.mpeg instance.
  start({ fromStart = false } = {}) {
    this.shouldPlay = true;
    this.userEnabled = true;
    this.pausedByVisibility = false;
    const audio = this.ensureInstance();
    if (!audio) return Promise.resolve({ status: "unsupported" });

    try {
      audio.muted = false;
    } catch {
      // Ignore
    }

    // Only play while tab is active/visible
    if (typeof document !== "undefined" && document.hidden) {
      this.pageActive = false;
      this.pausedByVisibility = true;
      return Promise.resolve({ status: "paused-hidden" });
    }

    this.pageActive = true;

    if (fromStart) {
      try {
        audio.currentTime = 0;
      } catch {
        // Ignore if media metadata is not ready yet (already starts at 0)
      }
    } else if (!audio.paused && !audio.ended) {
      // Prevent restarting or spawning duplicates if already playing
      return Promise.resolve({ status: "playing" });
    }

    let playPromise;
    try {
      playPromise = audio.play();
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("[Shubh Greetings Audio] play() threw:", err);
      return Promise.resolve({ status: "error", error: err });
    }

    if (playPromise && typeof playPromise.then === "function") {
      return playPromise
        .then(() => {
          this.unlocked = true;
          return { status: "playing" };
        })
        .catch((err) => {
          const name = err?.name || "";
          if (name === "NotAllowedError") {
            return { status: "blocked", error: err };
          }
          // eslint-disable-next-line no-console
          console.error("[Shubh Greetings Audio] Playback rejected:", err);
          return { status: "error", error: err };
        });
    }

    this.unlocked = true;
    return Promise.resolve({ status: "playing" });
  }

  pause() {
    this.shouldPlay = false;
    this.userEnabled = false;
    this.pausedByVisibility = false;
    if (!this.audio) return;
    try {
      this.audio.pause();
    } catch {
      // Ignore pause errors
    }
  }

  stop() {
    this.shouldPlay = false;
    this.userEnabled = false;
    this.pausedByVisibility = false;
    this.unlocking = false;
    if (!this.audio) return;
    try {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.audio.muted = false;
    } catch {
      // Ignore if media wasn't loaded
    }
  }

  isPlaying() {
    return Boolean(this.audio && !this.audio.paused && !this.audio.ended);
  }
}

export const festivalAudio = new GreetingAudioController();
