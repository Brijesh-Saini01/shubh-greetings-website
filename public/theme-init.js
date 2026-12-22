// Runs synchronously before React hydrates to prevent theme flash without inline scripts.
(function () {
  try {
    var saved = localStorage.getItem("sg-theme");
    if (saved === "light") saved = "pure-light";
    if (saved === "dark") saved = "midnight-dark";
    var valid = [
      "pure-light",
      "midnight-dark",
      "ocean-blue",
      "royal-purple",
      "sunset-orange",
      "rose-pink",
      "nature-green",
      "golden-luxury",
    ];
    var prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    var resolved =
      valid.indexOf(saved) !== -1
        ? saved
        : prefersDark
        ? "midnight-dark"
        : "pure-light";
    var isDark = resolved === "midnight-dark";
    document.documentElement.setAttribute("data-theme", resolved);
    document.documentElement.setAttribute(
      "data-theme-mode",
      isDark ? "dark" : "light"
    );
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "pure-light");
  }

  // Activate non-render-blocking Google Fonts stylesheet without inline onload handler
  function enableDeferredFonts() {
    var link = document.getElementById("sg-core-fonts");
    if (!link) return;
    if (link.sheet) {
      link.media = "all";
    } else {
      link.addEventListener("load", function () {
        link.media = "all";
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", enableDeferredFonts);
  } else {
    enableDeferredFonts();
  }
})();
