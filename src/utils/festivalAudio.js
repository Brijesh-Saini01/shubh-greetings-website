// Singleton HTML5 Audio controller using public/audio.mpeg (copied to build/audio.mpeg).
// Plays ONLY while the website tab is active/visible via the Page Visibility API:
// - Switches away / minimizes -> pauses at exact position (does NOT reset currentTime)
// - Returns to active tab     -> resumes from paused position if greeting is still open
// - Closes tab / Create Another / exits -> stops completely and resets to 0
// No Replay, Sound On/Off, or audio-control UI anywhere.

const AUDIO_SRC = `${process.env.PUBLIC_URL || ""}/audio.mpeg`;

class GreetingAudioController {
  constructor() {
    this.audio = null;
    this.shouldPlay = false;
    this.pausedByVisibility = false;
    this.unlocked = false;
    this.unlocking = false;
    this.listenersAttached = false;
    this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
    this.handlePageExit = this.handlePageExit.bind(this);
  }

  getAudioSrc() {
    return AUDIO_SRC;
  }

  isSupported() {
    return typeof window !== "undefined" && typeof window.Audio !== "undefined";
  }

  attachLifecycleListeners() {
    if (typeof document === "undefined" || typeof window === "undefined") return;
    if (this.listenersAttached) return;
    document.addEventListener("visibilitychange", this.handleVisibilityChange);
    window.addEventListener("pagehide", this.handlePageExit);
    window.addEventListener("beforeunload", this.handlePageExit);
    this.listenersAttached = true;
  }

  handleVisibilityChange() {
    if (!this.audio) return;

    if (document.hidden) {
      // Tab became hidden or browser minimized: pause without resetting currentTime
      if (this.shouldPlay && !this.audio.paused) {
        this.pausedByVisibility = true;
        try {
          this.audio.pause();
        } catch {
          // Ignore pause errors
        }
      }
      return;
    }

    // Tab became visible again: resume from exact paused position if greeting is still open
    if (this.shouldPlay && this.pausedByVisibility) {
      this.pausedByVisibility = false;
      const playPromise = this.audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((err) => {
          // Gracefully handle browser policies blocking automatic resumption
          if (process.env.NODE_ENV === "development") {
            // eslint-disable-next-line no-console
            console.warn(
              "[Shubh Greetings Audio] Resume after tab return was blocked:",
              err?.name || err
            );
          }
        });
      }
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
      audio.preload = "auto";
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
    if (this.shouldPlay || this.unlocking) {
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
      if (!this.shouldPlay) {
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
        if (!this.shouldPlay) {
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
      this.pausedByVisibility = true;
      return Promise.resolve({ status: "paused-hidden" });
    }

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

  stop() {
    this.shouldPlay = false;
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
