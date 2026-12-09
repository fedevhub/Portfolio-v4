import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { ArrowDown, ArrowUpRight, FileText, Mail } from "lucide-react";
import "../styles/Home.css";
import { buildSectionHref, isSectionPagePath } from "../utils/sectionNavigation";
import { scrollToSectionId } from "../utils/sectionScroll";

const TYPED_ROLES = [
  "Frontend Developer",
  "Fullstack Developer",
  "UI/UX Designer",
];

const HERO_SOCIALS = [
  {
    label: "GitHub",
    href: "https://github.com/fedevhub",
    iconClass: "bi bi-github",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/fitri-rachmania",
    iconClass: "bi bi-linkedin",
  },
  {
    label: "Behance",
    href: "https://www.behance.net/fitrirach",
    iconClass: "bi bi-behance",
  },
  {
    label: "Email",
    href: "mailto:fitrirachmania93@gmail.com",
    iconClass: "bi bi-envelope-fill",
    isEmail: true,
  },
];

const MARQUEE_ITEMS = [
  { label: "Frontend Developer", icon: "bi bi-code-slash", isRole: true },
  { label: "HTML", icon: "fa-brands fa-html5" },
  { label: "CSS", icon: "fa-brands fa-css3-alt" },
  { label: "JavaScript", icon: "fa-brands fa-js" },
  { label: "TypeScript", icon: "bi bi-filetype-tsx" },
  { label: "React.js", icon: "fa-brands fa-react" },
  { label: "Angular", icon: "fa-brands fa-angular" },
  { label: "Fullstack Developer", icon: "bi bi-layers", isRole: true },
  { label: "Figma", icon: "fa-brands fa-figma" },
  { label: "Tailwind CSS", icon: "bi bi-wind" },
  { label: "Bootstrap", icon: "fa-brands fa-bootstrap" },
  { label: "Supabase", icon: "bi bi-database" },
  { label: "REST API", icon: "bi bi-braces" },
  { label: "Git & GitHub", icon: "fa-brands fa-github" },
];

const HERO_CONTAINER_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

const HERO_ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function Home() {
  const location = useLocation();
  const isSectionPage = isSectionPagePath(location.pathname);

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);

  const [isVisible, setIsVisible] = useState(
    () => typeof document !== "undefined" && document.body.dataset.splash === "done",
  );
  const [typedText, setTypedText] = useState(
    () => (prefersReducedMotion ? "Frontend & Fullstack Developer" : ""),
  );

  useEffect(() => {
    if (document.body.dataset.splash === "done") {
      const frame = window.requestAnimationFrame(() => setIsVisible(true));
      return () => window.cancelAnimationFrame(frame);
    }

    const handleSplashComplete = () => setIsVisible(true);
    const fallbackTimer = window.setTimeout(handleSplashComplete, 2200);
    window.addEventListener("splashscreen:complete", handleSplashComplete);

    return () => {
      window.clearTimeout(fallbackTimer);
      window.removeEventListener("splashscreen:complete", handleSplashComplete);
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !isVisible) {
      return undefined;
    }

    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let timer = 0;

    const tick = () => {
      const currentRole = TYPED_ROLES[roleIndex];

      if (!isDeleting) {
        charIndex += 1;
        setTypedText(currentRole.slice(0, charIndex));

        if (charIndex === currentRole.length) {
          isDeleting = true;
          timer = window.setTimeout(tick, 1450);
          return;
        }
        timer = window.setTimeout(tick, 72);
      } else {
        charIndex -= 1;
        setTypedText(currentRole.slice(0, charIndex));

        if (charIndex === 0) {
          isDeleting = false;
          roleIndex = (roleIndex + 1) % TYPED_ROLES.length;
          timer = window.setTimeout(tick, 260);
          return;
        }
        timer = window.setTimeout(tick, 42);
      }
    };

    timer = window.setTimeout(tick, 240);
    return () => window.clearTimeout(timer);
  }, [isVisible, prefersReducedMotion]);

  const handleSectionNavigate = (event, sectionId) => {
    if (!isSectionPage) return;
    event.preventDefault();
    scrollToSectionId(sectionId, { behavior: "smooth" });
  };

  return (
    <section id="home" className="hero-section">
      <div className="portfolio-container hero-container">
        <Motion.div
          className="hero-center"
          variants={HERO_CONTAINER_VARIANTS}
          initial="hidden"
          animate={isVisible ? "visible" : "hidden"}
        >
          
          <Motion.p className="hero-greeting" variants={HERO_ITEM_VARIANTS}>
            Hello, I&apos;m
          </Motion.p>

          <Motion.h1 className="hero-name" variants={HERO_ITEM_VARIANTS}>
            <span>Fitri </span>
            <span className="hero-name-accent">Rachmania</span>
          </Motion.h1>

          <Motion.div className="hero-typing-row" variants={HERO_ITEM_VARIANTS}>
            <span className="hero-typing-prefix">I&apos;m a</span>
            <h2 className="hero-typing-text" aria-live="polite">
              <span>{typedText}</span>
              {!prefersReducedMotion && (
                <span className="hero-typing-cursor" aria-hidden="true" />
              )}
            </h2>
          </Motion.div>

          <Motion.p className="hero-intro" variants={HERO_ITEM_VARIANTS}>
            Software Engineering student at SMKN 8 Malang designing clean, responsive interfaces and
            building reliable full-stack web applications.
          </Motion.p>

          <Motion.div className="hero-cta-group" variants={HERO_ITEM_VARIANTS}>
            <Link
              to={buildSectionHref(location.pathname, "project")}
              onClick={(e) => handleSectionNavigate(e, "project")}
              className="btn-futuristic-primary"
            >
              <span>Explore My Work</span>
              <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
            </Link>

            <Link
              to={buildSectionHref(location.pathname, "contact")}
              onClick={(e) => handleSectionNavigate(e, "contact")}
              className="btn-futuristic-secondary"
            >
              <Mail size={14} strokeWidth={2} aria-hidden="true" />
              <span>Contact Me</span>
            </Link>
          </Motion.div>

          <Motion.div className="hero-bottom-bar" variants={HERO_ITEM_VARIANTS}>
            <div className="hero-socials-list" aria-label="Social media links">
              {HERO_SOCIALS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.isEmail ? undefined : "_blank"}
                  rel={item.isEmail ? undefined : "noreferrer"}
                  className="hero-social-btn"
                  aria-label={item.label}
                  title={item.label}
                >
                  <i className={item.iconClass} aria-hidden="true" />
                </a>
              ))}
            </div>

            <span className="hero-bottom-divider" aria-hidden="true" />

            <a
              href="https://drive.google.com/drive/folders/14WZ7nzbjCKe1IFa4AL6J2XD1c7nWpOT3?usp=sharing"
              target="_blank"
              rel="noreferrer"
              className="hero-cv-link"
            >
              <FileText size={14} aria-hidden="true" />
              <span>See My CV</span>
            </a>
          </Motion.div>
        </Motion.div>
      </div>

      {/* Full-width Moving Role & Skill Marquee Strip */}
      <Motion.div
        className="hero-marquee-wrap"
        initial={{ opacity: 0, y: 12 }}
        animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: 0.65, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        aria-label="Roles and skills ticker"
      >
        <div className="hero-marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <div
              key={`${item.label}-${idx}`}
              className={`marquee-item ${item.isRole ? "is-role" : ""}`}
            >
              <i className={item.icon} aria-hidden="true" />
              <span>{item.label}</span>
              <span className="marquee-sep" aria-hidden="true">·</span>
            </div>
          ))}
        </div>
      </Motion.div>

      <Motion.div
        className="hero-scroll-indicator"
        initial={{ opacity: 0 }}
        animate={isVisible ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.55, delay: 0.45 }}
      >
        <Link
          to={buildSectionHref(location.pathname, "about")}
          onClick={(e) => handleSectionNavigate(e, "about")}
          className="scroll-indicator-link"
          aria-label="Scroll to About section"
        >
          <span>Scroll to explore</span>
          <ArrowDown size={14} strokeWidth={2} aria-hidden="true" />
        </Link>
      </Motion.div>
    </section>
  );
}
