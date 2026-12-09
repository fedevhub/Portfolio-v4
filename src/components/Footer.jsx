import { motion as Motion } from "framer-motion";
import { ArrowUpRight, MapPin } from "lucide-react";
import "../styles/Footer.css";

const EMAIL_ADDRESS = "fitrirachmania93@gmail.com";

const SOCIAL_LINKS = [
  {
    label: "GitHub",
    handle: "@fedevhub",
    href: "https://github.com/fedevhub",
  },
  {
    label: "LinkedIn",
    handle: "fitri-rachmania",
    href: "https://www.linkedin.com/in/fitri-rachmania",
  },
  {
    label: "Email",
    handle: EMAIL_ADDRESS,
    href: `mailto:${EMAIL_ADDRESS}`,
    isDirect: true,
  },
  {
    label: "Instagram",
    handle: "@xnrzfii_ran",
    href: "https://www.instagram.com/xnrzfii_ran?igsh=MWV1Y3o3MGZvZjFtZQ==",
  },
  {
    label: "Behance",
    handle: "fitrirach",
    href: "https://www.behance.net/fitrirach",
  },
];

export default function Footer() {
  return (
    <section
      id="contact"
      className="contact-footer-section section-shell"
      aria-labelledby="contact-title"
    >
      <div className="portfolio-container">
        {/* Asymmetric Contact Spread */}
        <Motion.div
          className="contact-spread"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="contact-main">
            <span className="section-kicker">Contact</span>
            <h2 id="contact-title" className="contact-headline">
              Let&apos;s build something{" "}
              <span className="section-headline-accent">great</span> together.
            </h2>
            <p className="contact-lead">
              Open for frontend &amp; fullstack development collaborations, internship
              opportunities, and freelance web projects.
            </p>

            <div className="contact-direct-meta">
              <div className="contact-meta-item">
                <MapPin size={14} aria-hidden="true" />
                <span>Indonesia</span>
              </div>
            </div>
          </div>

          <div className="contact-directory">
            <span className="contact-directory-heading">Social &amp; Direct Links</span>
            <div className="contact-directory-list">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.isDirect ? undefined : "_blank"}
                  rel={item.isDirect ? undefined : "noreferrer"}
                  className="contact-directory-row"
                >
                  <span className="directory-row-name">{item.label}</span>
                  <span className="directory-row-handle">{item.handle}</span>
                  <ArrowUpRight size={14} className="directory-row-arrow" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </Motion.div>

        {/* Minimal Editorial Footer */}
        <footer className="site-footer">
          <div className="footer-top-row">
            <p className="footer-copyright">
              &copy; 2026 Fitri Rachmania. All rights reserved.
            </p>

            <div className="footer-mini-socials">
              <a
                href="https://github.com/fedevhub"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
              >
                <i className="bi bi-github" aria-hidden="true" />
              </a>
              <a
                href="https://www.linkedin.com/in/fitri-rachmania"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
              >
                <i className="bi bi-linkedin" aria-hidden="true" />
              </a>
              <a href={`mailto:${EMAIL_ADDRESS}`} aria-label="Email">
                <i className="bi bi-envelope-fill" aria-hidden="true" />
              </a>
            </div>
          </div>
        </footer>
      </div>
    </section>
  );
}
