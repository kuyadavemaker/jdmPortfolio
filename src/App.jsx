import React, { useEffect } from "react";
import { Home } from "./pages/Home";

const MIN_LOADER_DURATION_MS = 650;
const LOADER_SEEN_KEY = "portfolio-loader-seen";

export default function App() {
  useEffect(() => {
    const loader = document.getElementById("portfolio-loader");
    if (!loader) {
      return undefined;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      loader.remove();
      return undefined;
    }

    let hasSeenLoader = false;
    try {
      hasSeenLoader = window.sessionStorage.getItem(LOADER_SEEN_KEY) === "1";
    } catch {
      hasSeenLoader = false;
    }

    if (hasSeenLoader) {
      loader.remove();
      return undefined;
    }

    let frame = null;
    let fallbackTimer = null;

    const cleanupLoader = () => {
      loader.removeEventListener("transitionend", handleTransitionEnd);
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      loader.remove();
    };

    const handleTransitionEnd = (event) => {
      if (event.target === loader && event.propertyName === "opacity") {
        cleanupLoader();
      }
    };

    loader.addEventListener("transitionend", handleTransitionEnd);

    const holdTimer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(LOADER_SEEN_KEY, "1");
      } catch {
        // Ignore storage errors in restricted browsing modes
      }
      frame = window.requestAnimationFrame(() => {
        loader.classList.add("is-ready");
        fallbackTimer = window.setTimeout(cleanupLoader, 400);
      });
    }, MIN_LOADER_DURATION_MS);

    return () => {
      window.clearTimeout(holdTimer);
      if (frame !== null) {
        window.cancelAnimationFrame(frame);
      }
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
      }
      loader.removeEventListener("transitionend", handleTransitionEnd);
    };
  }, []);

  return <Home />;
}
