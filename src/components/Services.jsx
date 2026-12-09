import { motion as Motion } from "framer-motion";
import { Check, Code2, Database, LayoutGrid, PenTool } from "lucide-react";
import "../styles/Services.css";

const SERVICES = [
  {
    index: "01",
    icon: LayoutGrid,
    title: "Frontend Development",
    description:
      "Membangun website dan aplikasi web modern menggunakan React dan Angular dengan arsitektur komponen yang terstruktur dan rapi.",
    points: ["Modern SPA & landing pages", "Reusable component architecture", "Clean state & routing"],
  },
  {
    index: "02",
    icon: Database,
    title: "Fullstack Web Integration",
    description:
      "Mengembangkan alur aplikasi end-to-end dengan mengintegrasikan antarmuka frontend bersama REST API, autentikasi, dan basis data.",
    points: ["REST API integration", "Supabase auth & database", "CRUD dashboard workflows"],
  },
  {
    index: "03",
    icon: PenTool,
    title: "UI/UX Design",
    description:
      "Merancang antarmuka yang bersih, fungsional, dan terarah dengan hierarki visual yang jelas sejak tahap wireframe.",
    points: ["Wireframing & user flow", "Design systems in Figma", "Usability-first layout"],
  },
  {
    index: "04",
    icon: Code2,
    title: "Responsive UI Implementation",
    description:
      "Mengubah desain menjadi kode yang responsif dan konsisten di desktop, tablet, maupun mobile dengan perhatian pada detail interaksi.",
    points: ["Fluid multi-device layout", "Semantic & accessible markup", "Performance-conscious assets"],
  },
];

export default function Services() {
  return (
    <section
      id="services"
      className="services-section section-shell"
      aria-labelledby="services-title"
    >
      <div className="portfolio-container">
        <Motion.div
          className="section-header-editorial services-header"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="section-kicker">Services</span>
          <h2 id="services-title" className="section-headline">
            How I <span className="section-headline-accent">Work</span>
          </h2>
          <p className="section-lead">
            Solusi desain dan pengembangan web dari sisi tampilan antarmuka hingga integrasi sistem
            yang fungsional.
          </p>
        </Motion.div>

        {/* Architectural 2x2 Hairline Matrix (Distinct from Project cards) */}
        <div className="services-matrix">
          {SERVICES.map((service, idx) => {
            const Icon = service.icon;
            return (
              <Motion.article
                key={service.title}
                className="service-cell"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <div className="service-cell-head">
                  <span className="service-index">{service.index}</span>
                  <div className="service-icon" aria-hidden="true">
                    <Icon size={18} strokeWidth={2} />
                  </div>
                </div>

                <h3>{service.title}</h3>
                <p>{service.description}</p>

                <ul className="service-points">
                  {service.points.map((point) => (
                    <li key={point}>
                      <Check size={14} className="service-check" aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </Motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
