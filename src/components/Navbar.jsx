import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { LogOut, Menu, Moon, Sun, X } from "lucide-react";
import "../styles/Navbar.css";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/useTheme";
import {
  buildSectionHref,
  getSectionBasePath,
  isKnownSectionId,
  isSectionPagePath,
} from "../utils/sectionNavigation";
import { getNavbarOffset, scrollToSectionId } from "../utils/sectionScroll";

const NAV_ITEMS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "tools", label: "Skills" },
  { id: "journey", label: "Journey" },
  { id: "project", label: "Projects" },
  { id: "services", label: "Services" },
  { id: "contact", label: "Contact" },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { role, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [activeSection, setActiveSection] = useState("home");
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const isAdmin =
    role === "admin" &&
    (location.pathname.startsWith("/admin") ||
      location.pathname.startsWith("/project/") ||
      location.pathname.startsWith("/journey/"));
  const isSectionPage = isSectionPagePath(location.pathname);
  const sectionBasePath = getSectionBasePath(location.pathname);
  const visibleActiveSection = isSectionPage ? activeSection : "";

  const handleLogout = async () => {
    const logoutTarget = isKnownSectionId(activeSection)
      ? `/#${activeSection}`
      : "/#home";

    setIsNavOpen(false);
    navigate(logoutTarget, { replace: true });
    await logout();
  };

  const handleSectionClick = (event, sectionId) => {
    setIsNavOpen(false);

    if (!isSectionPage) {
      return;
    }

    event.preventDefault();
    navigate(buildSectionHref(location.pathname, sectionId));
    setActiveSection(sectionId);
    scrollToSectionId(sectionId, { behavior: "smooth" });
  };

  useEffect(() => {
    const onScrollState = () => {
      setIsScrolled(window.scrollY > 24);
    };
    onScrollState();
    window.addEventListener("scroll", onScrollState, { passive: true });
    return () => window.removeEventListener("scroll", onScrollState);
  }, []);

  useEffect(() => {
    if (!isSectionPage) {
      return undefined;
    }

    function highlightActiveLink() {
      const sections = Array.from(document.querySelectorAll("section[id]"))
        .filter((section) => NAV_ITEMS.some((item) => item.id === section.id));

      if (!sections.length) {
        setActiveSection(location.hash.replace("#", "") || "home");
        return;
      }

      let currentSection = sections[0]?.id ?? "home";
      const activationLine =
        getNavbarOffset() + Math.min(window.innerHeight * 0.24, 180);

      sections.forEach((section) => {
        const sectionTop = section.getBoundingClientRect().top;
        if (sectionTop <= activationLine) {
          currentSection = section.id;
        }
      });

      if (window.scrollY <= 8 && sections[0]) {
        currentSection = sections[0].id;
      }

      if (window.innerHeight + window.pageYOffset >= document.body.offsetHeight - 2) {
        const lastSection = sections[sections.length - 1];
        if (lastSection) {
          currentSection = lastSection.id;
        }
      }

      setActiveSection(currentSection);
    }

    const frame = window.requestAnimationFrame(highlightActiveLink);
    const hashTimer = window.setTimeout(highlightActiveLink, 180);

    window.addEventListener("scroll", highlightActiveLink, { passive: true });
    window.addEventListener("resize", highlightActiveLink);
    window.addEventListener("hashchange", highlightActiveLink);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(hashTimer);
      window.removeEventListener("scroll", highlightActiveLink);
      window.removeEventListener("resize", highlightActiveLink);
      window.removeEventListener("hashchange", highlightActiveLink);
    };
  }, [isSectionPage, location.hash, location.pathname]);

  useEffect(() => {
    if (!isSectionPage || !isKnownSectionId(visibleActiveSection)) {
      return;
    }

    const nextHash = `#${visibleActiveSection}`;
    if (location.hash === nextHash) {
      return;
    }

    window.history.replaceState(
      window.history.state,
      "",
      `${sectionBasePath}${nextHash}`,
    );
  }, [visibleActiveSection, isSectionPage, location.hash, sectionBasePath]);

  useEffect(() => {
    function handleResize() {
      if (window.innerWidth >= 992) {
        setIsNavOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsNavOpen(false);
      }
    }

    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <header className={`site-nav-wrapper ${isScrolled ? "is-scrolled" : ""}`}>
      <nav className="site-nav" aria-label="Main navigation">
        <div className="portfolio-container site-nav-inner">
          <Link
            to={buildSectionHref(location.pathname, "home")}
            onClick={(event) => handleSectionClick(event, "home")}
            className="nav-brand-link"
          >
            <span className="nav-brand-text">
              PORTFOLIO<span className="nav-brand-dot">.</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <ul className="nav-links-desktop">
            {NAV_ITEMS.map((item) => {
              const isActive = visibleActiveSection === item.id;
              return (
                <li key={item.id} className="nav-item-desktop">
                  <Link
                    className={`nav-link-item ${isActive ? "is-active" : ""}`}
                    to={buildSectionHref(location.pathname, item.id)}
                    onClick={(event) => handleSectionClick(event, item.id)}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <span className="nav-link-label">{item.label}</span>
                    {isActive && (
                      <Motion.span
                        layoutId="navActiveLine"
                        className="nav-active-line"
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="nav-right-controls">
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light white" : "dark"} theme`}
              title={theme === "dark" ? "Light Mode" : "Dark Mode"}
            >
              {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
              <span className="theme-toggle-text">
                {theme === "dark" ? "Light" : "Dark"}
              </span>
            </button>

            {isAdmin && (
              <button
                className="logout-btn d-none d-lg-inline-flex"
                onClick={handleLogout}
                type="button"
              >
                <LogOut size={14} aria-hidden="true" />
                <span>Logout</span>
              </button>
            )}

            <button
              className="nav-mobile-toggle"
              type="button"
              aria-controls="mobile-navigation-drawer"
              aria-expanded={isNavOpen}
              aria-label={isNavOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setIsNavOpen((current) => !current)}
            >
              {isNavOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {isNavOpen && (
            <Motion.div
              id="mobile-navigation-drawer"
              className="nav-mobile-drawer"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <ul className="portfolio-container nav-links-mobile">
                {NAV_ITEMS.map((item) => {
                  const isActive = visibleActiveSection === item.id;
                  return (
                    <li key={item.id}>
                      <Link
                        className={`nav-mobile-link ${isActive ? "is-active" : ""}`}
                        to={buildSectionHref(location.pathname, item.id)}
                        onClick={(event) => handleSectionClick(event, item.id)}
                        aria-current={isActive ? "page" : undefined}
                      >
                        <span>{item.label}</span>
                        {isActive && <span className="nav-mobile-indicator" aria-hidden="true" />}
                      </Link>
                    </li>
                  );
                })}

                {isAdmin && (
                  <li className="nav-mobile-logout-row">
                    <button
                      className="logout-btn is-mobile"
                      onClick={handleLogout}
                      type="button"
                    >
                      <LogOut size={14} aria-hidden="true" />
                      <span>Logout</span>
                    </button>
                  </li>
                )}
              </ul>
            </Motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
