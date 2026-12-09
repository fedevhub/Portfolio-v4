import { motion as Motion } from "framer-motion";
import { GraduationCap } from "lucide-react";
import "../styles/About.css";
import me from "../assets/images/me1.png";

const PROFILE_HIGHLIGHTS = [
  { label: "Role", value: "Frontend & Fullstack Developer" },
  { label: "Education", value: "Software Engineering (RPL) — SMKN 8 Malang" },
  { label: "Focus", value: "UI/UX Design, Responsive Web & API Integration" },
];

export default function About() {
  return (
    <section
      id="about"
      className="about-section section-shell"
      aria-labelledby="about-title"
    >
      <div className="portfolio-container">
        <div className="about-layout">
          {/* Portrait Column — Restored Favorite Frame */}
          <Motion.div
            className="about-visual-col"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="about-portrait-frame">
              <div className="about-frame-brackets" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </div>

              <div className="about-geo-accent" aria-hidden="true">
                <div className="about-geo-cube">
                  <span className="geo-face geo-front" />
                  <span className="geo-face geo-back" />
                  <span className="geo-face geo-right" />
                  <span className="geo-face geo-left" />
                  <span className="geo-face geo-top" />
                  <span className="geo-face geo-bottom" />
                </div>
              </div>

              <div className="about-portrait-inner">
                <img
                  src={me}
                  alt="Fitri Rachmania"
                  className="about-portrait-img"
                  loading="lazy"
                />
                <div className="about-portrait-overlay" aria-hidden="true" />
              </div>

              <div className="about-portrait-caption">
                <div>
                  <span className="caption-label">FRONTEND &amp; FULLSTACK</span>
                  <p className="caption-value">Fitri Rachmania</p>
                </div>
                <span className="caption-badge">
                  <GraduationCap size={14} aria-hidden="true" />
                  <span>SMKN 8 Malang</span>
                </span>
              </div>
            </div>
          </Motion.div>

          {/* Editorial Bio Column */}
          <Motion.div
            className="about-content-col"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="section-kicker">About</span>

            <h2 id="about-title" className="about-headline">
              CRAFTING CLEAN{" "}
              <span className="section-headline-accent">INTERFACES</span> &amp;{" "}
              <span className="section-headline-accent">FULLSTACK</span> SOLUTIONS.
            </h2>

            <div className="about-prose">
              <p>
                I&apos;m Fitri Rachmania, a Software Engineering (RPL) student at{" "}
                <strong>SMKN 8 Malang</strong>. I focus on building modern, responsive frontend
                interfaces while expanding into <strong>Fullstack Development</strong>—bridging
                intuitive UI/UX design with structured APIs and databases.
              </p>
              <p>
                I enjoy turning ideas into functional, user-friendly digital products through
                continuous learning and hands-on projects. Open for collaborations, internships, and
                freelance opportunities.
              </p>
            </div>

            <div className="about-spec-pills">
              {PROFILE_HIGHLIGHTS.map((item) => (
                <div className="about-spec-chip" key={item.label}>
                  <span className="spec-chip-label">{item.label}</span>
                  <span className="spec-chip-value">{item.value}</span>
                </div>
              ))}
            </div>
          </Motion.div>
        </div>
      </div>
    </section>
  );
}
