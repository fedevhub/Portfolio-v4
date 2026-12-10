import { useEffect, useRef, useState } from "react";
import "../styles/Splash-screen.css";

const TECH_MARKS = ["TS", "JS", "</>", "CSS", "UI", "API", "DB", "UX"];

export default function SplashScreen() {
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  const [hidden, setHidden] = useState(() => Boolean(prefersReducedMotion));
  const [isLeaving, setIsLeaving] = useState(false);
  const [progress, setProgress] = useState(1);
  const restorePageRef = useRef(() => {});

  useEffect(() => {
    if (prefersReducedMotion) {
      document.body.dataset.splash = "done";
      window.dispatchEvent(new Event("splashscreen:complete"));
      return undefined;
    }

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const restorePage = () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      window.dispatchEvent(new Event("viewport:change"));
    };

    document.body.dataset.splash = "active";
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    restorePageRef.current = restorePage;
    window.dispatchEvent(new Event("viewport:change"));

    return () => {
      if (document.body.dataset.splash !== "done") {
        restorePage();
        delete document.body.dataset.splash;
      }
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion || progress >= 100) return undefined;

    const progressTimer = window.setTimeout(() => {
      setProgress((current) => Math.min(current + 1, 100));
    }, 25);

    return () => window.clearTimeout(progressTimer);
  }, [prefersReducedMotion, progress]);

  useEffect(() => {
    if (prefersReducedMotion || progress < 100) return undefined;

    const leaveTimer = window.setTimeout(() => {
      setIsLeaving(true);
    }, 300);

    const completeTimer = window.setTimeout(() => {
      document.body.dataset.splash = "done";
      restorePageRef.current();
      window.dispatchEvent(new Event("splashscreen:complete"));
      setHidden(true);
    }, 650);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(completeTimer);
    };
  }, [prefersReducedMotion, progress]);

  if (hidden) return null;

  const progressLabel =
    progress === 100 ? "100%" : `${String(progress).padStart(2, "0")}%`;

  return (
    <div className={`splash ${isLeaving ? "is-leaving" : ""}`} aria-hidden="true">
      <div className="splash-ambient" />
      <div className="splash-grid" />

      {TECH_MARKS.map((mark, index) => (
        <div className={`splash-tech-chip splash-tech-chip-${index + 1}`} key={mark}>
          {mark}
        </div>
      ))}

      <div className="splash-core">
        <div className="splash-welcome">
          <span />
          <p>WELCOME TO MY</p>
          <span />
        </div>

        <h1 className="splash-title">
          <span>Port</span>
          <em>folio</em>
        </h1>

        <div className="splash-progress">
          <div className="splash-progress-meta">
            <span>LOADING PORTFOLIO</span>
            <span>{progressLabel}</span>
          </div>
          <div className="splash-progress-track">
            <div className="splash-progress-bar" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
