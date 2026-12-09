import { useEffect, useState } from "react";
import "../styles/Splash-screen.css";

const PHRASES = [
  "INITIALIZING INTERFACE",
  "FRONTEND DEVELOPER",
  "REACT · THREE.JS · UI DESIGN",
];

export default function SplashScreen() {
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  const [hidden, setHidden] = useState(() => Boolean(prefersReducedMotion));
  const [isLeaving, setIsLeaving] = useState(false);
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      document.body.dataset.splash = "done";
      window.dispatchEvent(new Event("splashscreen:complete"));
      return undefined;
    }

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;

    document.body.dataset.splash = "active";
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    window.dispatchEvent(new Event("viewport:change"));

    const phraseInterval = window.setInterval(() => {
      setPhraseIndex((current) => (current + 1) % PHRASES.length);
    }, 520);

    const leaveTimer = window.setTimeout(() => {
      setIsLeaving(true);
    }, 1450);

    const completeTimer = window.setTimeout(() => {
      document.body.dataset.splash = "done";
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      window.dispatchEvent(new Event("viewport:change"));
      window.dispatchEvent(new Event("splashscreen:complete"));
      setHidden(true);
    }, 1950);

    return () => {
      window.clearInterval(phraseInterval);
      window.clearTimeout(leaveTimer);
      window.clearTimeout(completeTimer);

      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;

      if (document.body.dataset.splash !== "done") {
        delete document.body.dataset.splash;
      }
    };
  }, [prefersReducedMotion]);

  if (hidden) return null;

  return (
    <div className={`splash ${isLeaving ? "is-leaving" : ""}`} aria-hidden="true">
      <div className="splash-ambient" />
      <div className="splash-grid" />

      <div className="splash-core">
        <div className="splash-orbit">
          <span className="splash-ring splash-ring-outer" />
          <span className="splash-ring splash-ring-inner" />
          <span className="splash-monogram">FR</span>
        </div>

        <h1 className="splash-title">FITRI RACHMANIA</h1>
        <p className="splash-status">{PHRASES[phraseIndex]}</p>

        <div className="splash-progress-track">
          <div className="splash-progress-bar" />
        </div>
      </div>
    </div>
  );
}
