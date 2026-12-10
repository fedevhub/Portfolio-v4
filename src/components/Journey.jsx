import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Pencil, Plus, Trash2, X } from "lucide-react";
import "../styles/Journey.css";
import supabase from "../assets/supabase-client";
import { useAuth } from "../context/AuthContext";
import { rememberSectionTarget } from "../utils/sectionScroll";

const DEFAULT_JOURNEY_ITEMS = [
  {
    id: "fallback-exp-3pm",
    isFallback: true,
    type: "experience",
    period: "2026 · ±5 Bulan",
    title: "Frontend Developer Intern",
    place: "3PM Solution",
    description:
      "Melaksanakan Praktik Kerja Lapangan sebagai Frontend Developer dengan terlibat dalam pengembangan aplikasi pemesanan barang dan fitur pengelolaan gudang. Mengimplementasikan antarmuka, mengintegrasikan REST API, serta melakukan penyesuaian fitur berdasarkan arahan dan revisi dari analis.",
    projects: [
      {
        name: "Aplikasi Pemesanan Barang",
        description:
          "Mengembangkan antarmuka aplikasi menggunakan Angular, TypeScript, Bootstrap, dan REST API.",
        stack: ["Angular", "TypeScript", "Bootstrap", "REST API"],
      },
      {
        name: "Sistem Pengelolaan Gudang",
        description:
          "Mengembangkan fitur gudang menggunakan Angular, TypeScript, Tailwind CSS, dan REST API, termasuk melakukan penyesuaian berdasarkan revisi analis.",
        stack: ["Angular", "TypeScript", "Tailwind CSS", "REST API"],
      },
    ],
  },
  {
    id: "fallback-edu-smkn8",
    isFallback: true,
    type: "education",
    period: "Saat ini",
    title: "Rekayasa Perangkat Lunak (RPL)",
    place: "SMKN 8 Malang",
    description:
      "Menempuh pendidikan kejuruan di bidang Rekayasa Perangkat Lunak dengan fokus pada pengembangan aplikasi, pemrograman web, pengelolaan basis data, serta perancangan dan implementasi sistem informasi.",
    projects: [],
  },
];

const INITIAL_FORM = {
  type: "experience",
  period: "",
  title: "",
  place: "",
  description: "",
  projects: [],
};

const TABS = [
  { key: "all", label: "All Timeline" },
  { key: "experience", label: "Experience" },
  { key: "education", label: "Education" },
];

function parseProjects(rawProjects) {
  if (!rawProjects) return [];
  let parsed = rawProjects;
  if (typeof rawProjects === "string") {
    try {
      parsed = JSON.parse(rawProjects);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter((p) => p && (p.name || p.description))
    .map((p) => ({
      name: p.name ?? "",
      description: p.description ?? "",
      stack: Array.isArray(p.stack)
        ? p.stack.filter(Boolean)
        : typeof p.stack === "string"
          ? p.stack
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
    }));
}

function normalizeJourneyItem(row) {
  return {
    ...row,
    type: row.type === "education" ? "education" : "experience",
    period: row.period ?? "",
    title: row.title ?? "",
    place: row.place ?? "",
    description: row.description ?? "",
    projects: parseProjects(row.projects),
    isFallback: Boolean(row.isFallback),
  };
}

function navigateToJourneySection(navigate) {
  rememberSectionTarget("journey");
  navigate("/admin/dashboard#journey");
}

function JourneyEditorPage({ mode }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = mode === "edit";
  const { role } = useAuth();
  const isAdmin = role === "admin";

  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [feedbackError, setFeedbackError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (!isEditMode || !id) return undefined;

    let active = true;

    async function loadEntry() {
      const fallbackMatch = DEFAULT_JOURNEY_ITEMS.find((item) => String(item.id) === String(id));
      if (fallbackMatch) {
        if (!active) return;
        setCurrentItem(fallbackMatch);
        setForm({
          type: fallbackMatch.type,
          period: fallbackMatch.period,
          title: fallbackMatch.title,
          place: fallbackMatch.place,
          description: fallbackMatch.description,
          projects: (fallbackMatch.projects ?? []).map((p) => ({
            name: p.name ?? "",
            description: p.description ?? "",
            stackInput: (p.stack ?? []).join(", "),
          })),
        });
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("Journey")
          .select("*")
          .eq("id", id)
          .single();

        if (error) throw error;
        if (!active) return;

        const normalized = normalizeJourneyItem(data);
        setCurrentItem(normalized);
        setForm({
          type: normalized.type,
          period: normalized.period,
          title: normalized.title,
          place: normalized.place,
          description: normalized.description,
          projects: (normalized.projects ?? []).map((p) => ({
            name: p.name ?? "",
            description: p.description ?? "",
            stackInput: (p.stack ?? []).join(", "),
          })),
        });
      } catch (error) {
        console.error("Error fetching journey entry:", error);
        if (active) {
          setFeedbackError(error?.message || "Gagal memuat data Education & Experience.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEntry();
    return () => {
      active = false;
    };
  }, [id, isEditMode]);

  function addContributionRow() {
    setForm((prev) => ({
      ...prev,
      projects: [...prev.projects, { name: "", description: "", stackInput: "" }],
    }));
  }

  function updateContributionRow(index, field, value) {
    setForm((prev) => ({
      ...prev,
      projects: prev.projects.map((row, idx) =>
        idx === index ? { ...row, [field]: value } : row,
      ),
    }));
  }

  function removeContributionRow(index) {
    setForm((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, idx) => idx !== index),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.title.trim() || !form.place.trim() || !form.period.trim()) {
      setFeedbackError("Isi periode, title/role, dan company/institution sebelum menyimpan.");
      return;
    }

    setSaving(true);
    setFeedbackError("");

    const formattedProjects = form.projects
      .filter((p) => p.name.trim() || p.description.trim())
      .map((p) => ({
        name: p.name.trim(),
        description: p.description.trim(),
        stack: (p.stackInput ?? "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      }));

    const payload = {
      type: form.type,
      period: form.period.trim(),
      title: form.title.trim(),
      place: form.place.trim(),
      description: form.description.trim(),
      projects: formattedProjects,
    };

    try {
      if (isEditMode && currentItem && !currentItem.isFallback) {
        const { error } = await supabase
          .from("Journey")
          .update(payload)
          .eq("id", currentItem.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from("Journey").insert([payload]);
        if (error) throw error;
      }

      navigateToJourneySection(navigate);
    } catch (error) {
      console.error("Journey save error:", error);
      setFeedbackError(
        error?.message ||
          "Gagal menyimpan ke tabel 'Journey'. Pastikan tabel 'Journey' sudah dibuat di Supabase (kolom: type, period, title, place, description, projects jsonb).",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(target) {
    if (!target || target.isFallback) {
      setDeleteTarget(null);
      navigateToJourneySection(navigate);
      return;
    }

    const { error } = await supabase.from("Journey").delete().eq("id", target.id);
    if (error) {
      console.error("Journey delete error:", error);
      setFeedbackError(error?.message || "Gagal menghapus data.");
      setDeleteTarget(null);
      return;
    }

    setDeleteTarget(null);
    navigateToJourneySection(navigate);
  }

  if (!isAdmin) {
    return (
      <section className="journey-section journey-page-shell">
        <div className="portfolio-container">
          <div className="journey-editor-card">
            <h3>Akses Ditolak</h3>
            <p className="journey-editor-subtitle">Halaman ini hanya untuk admin.</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="journey-section journey-page-shell">
      <div className="portfolio-container">
        <div className="journey-editor-card">
          <div className="journey-editor-header">
            <div>
              <span className="section-kicker">Journey Editor</span>
              <h3>{isEditMode ? "Edit Education & Experience" : "Add Education & Experience"}</h3>
            </div>

            <div className="journey-editor-actions">
              <button
                type="button"
                className="btn-futuristic-secondary"
                onClick={() => navigateToJourneySection(navigate)}
              >
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Back</span>
              </button>

              {isEditMode && currentItem && !currentItem.isFallback && (
                <button
                  type="button"
                  className="btn-admin-delete"
                  onClick={() => setDeleteTarget(currentItem)}
                >
                  <Trash2 size={15} aria-hidden="true" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          </div>

          {feedbackError && (
            <div className="journey-admin-error" role="alert">
              {feedbackError}
            </div>
          )}

          {loading ? (
            <div className="journey-editor-loading">
              <div className="project-loading-spinner" />
              <p>Memuat data journey...</p>
            </div>
          ) : (
            <form className="journey-editor-form" onSubmit={handleSubmit}>
              <div className="journey-form-grid">
                <label className="journey-field">
                  <span>Category</span>
                  <select
                    value={form.type}
                    onChange={(e) => setForm((c) => ({ ...c, type: e.target.value }))}
                  >
                    <option value="experience">Experience</option>
                    <option value="education">Education</option>
                  </select>
                </label>

                <label className="journey-field">
                  <span>Period</span>
                  <input
                    type="text"
                    placeholder="Contoh: 2026 · ±5 Bulan atau Saat ini"
                    value={form.period}
                    onChange={(e) => setForm((c) => ({ ...c, period: e.target.value }))}
                    required
                  />
                </label>

                <label className="journey-field">
                  <span>Title / Role</span>
                  <input
                    type="text"
                    placeholder="Contoh: Frontend Developer Intern"
                    value={form.title}
                    onChange={(e) => setForm((c) => ({ ...c, title: e.target.value }))}
                    required
                  />
                </label>

                <label className="journey-field">
                  <span>Company / Institution</span>
                  <input
                    type="text"
                    placeholder="Contoh: 3PM Solution / SMKN 8 Malang"
                    value={form.place}
                    onChange={(e) => setForm((c) => ({ ...c, place: e.target.value }))}
                    required
                  />
                </label>

                <label className="journey-field journey-field-full">
                  <span>Description</span>
                  <textarea
                    rows="4"
                    placeholder="Jelaskan peran, fokus, atau pencapaian utama..."
                    value={form.description}
                    onChange={(e) => setForm((c) => ({ ...c, description: e.target.value }))}
                    required
                  />
                </label>
              </div>

              <div className="journey-contrib-editor">
                <div className="journey-contrib-header">
                  <span>Project Contributions (Opsional)</span>
                  <button
                    type="button"
                    className="btn-contrib-add"
                    onClick={addContributionRow}
                  >
                    <Plus size={14} aria-hidden="true" />
                    <span>Add Contribution</span>
                  </button>
                </div>

                {form.projects.map((contrib, idx) => (
                  <div className="journey-contrib-row" key={idx}>
                    <input
                      type="text"
                      placeholder="Project name"
                      value={contrib.name}
                      onChange={(e) => updateContributionRow(idx, "name", e.target.value)}
                    />
                    <input
                      type="text"
                      placeholder="Tech stack (koma: React, Supabase)"
                      value={contrib.stackInput}
                      onChange={(e) => updateContributionRow(idx, "stackInput", e.target.value)}
                    />
                    <input
                      type="text"
                      placeholder="Short description"
                      value={contrib.description}
                      onChange={(e) => updateContributionRow(idx, "description", e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn-contrib-remove"
                      onClick={() => removeContributionRow(idx)}
                      aria-label="Remove contribution"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="journey-form-actions">
                <button
                  type="button"
                  className="btn-futuristic-secondary"
                  onClick={() => navigateToJourneySection(navigate)}
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="btn-futuristic-primary"
                  disabled={saving}
                >
                  {saving ? "Menyimpan..." : isEditMode ? "Save Changes" : "Add Journey"}
                </button>
              </div>

              <p className="journey-form-hint">
                {isEditMode
                  ? `Sedang mengedit: ${currentItem?.title ?? "-"}`
                  : "Form ini akan menambahkan data Education / Experience baru."}
              </p>
            </form>
          )}
        </div>
      </div>

      <DeleteJourneyModal
        item={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => handleDelete(deleteTarget)}
      />
    </section>
  );
}

export function AddJourneyPage() {
  return <JourneyEditorPage mode="add" />;
}

export function EditJourneyPage() {
  return <JourneyEditorPage mode="edit" />;
}

export default function Journey() {
  const [items, setItems] = useState(DEFAULT_JOURNEY_ITEMS);
  const [activeTab, setActiveTab] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { role } = useAuth();
  const location = useLocation();
  const isAdmin = role === "admin" && location.pathname.startsWith("/admin");

  useEffect(() => {
    let active = true;

    async function loadJourney() {
      const { data, error } = await supabase
        .from("Journey")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && active && Array.isArray(data) && data.length > 0) {
        setItems(data.map(normalizeJourneyItem));
      }
    }

    loadJourney();
    return () => {
      active = false;
    };
  }, []);

  const visibleItems = useMemo(() => {
    if (activeTab === "all") return items;
    return items.filter((item) => item.type === activeTab);
  }, [activeTab, items]);

  async function handleDelete(target) {
    if (target.isFallback) {
      setItems((prev) => prev.filter((item) => item.id !== target.id));
      setDeleteTarget(null);
      return;
    }

    const { error } = await supabase.from("Journey").delete().eq("id", target.id);
    if (error) {
      console.error("Journey delete error:", error);
      setDeleteTarget(null);
      return;
    }

    setItems((prev) => prev.filter((item) => item.id !== target.id));
    setDeleteTarget(null);
  }

  return (
    <section
      id="journey"
      className="journey-section section-shell"
      aria-labelledby="journey-title"
    >
      <div className="portfolio-container">
        <div className="journey-top-row">
          <Motion.div
            className="section-header-editorial journey-header"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="section-kicker">Journey</span>
            <h2 id="journey-title" className="section-headline">
              Education &amp; <span className="section-headline-accent">Experience</span>
            </h2>
            <p className="section-lead">
              Perjalanan pendidikan dan pengalaman profesional yang membangun kemampuan saya di
              bidang pengembangan perangkat lunak.
            </p>
          </Motion.div>

          <div className="journey-controls">
            {isAdmin && (
              <Link
                to="/journey/add"
                className="btn-futuristic-primary btn-add-journey"
                onClick={() => rememberSectionTarget("journey")}
              >
                <Plus size={15} aria-hidden="true" />
                <span>Add Journey</span>
              </Link>
            )}

            <div className="journey-tabs" role="tablist" aria-label="Journey sections">
              {TABS.map((tab) => {
                const isSelected = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`journey-tab ${isSelected ? "is-active" : ""}`}
                    onClick={() => setActiveTab(tab.key)}
                  >
                    <span className="journey-tab-label">{tab.label}</span>
                    {isSelected && (
                      <Motion.span
                        layoutId="journeyTabUnderline"
                        className="journey-tab-underline"
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Timeline List */}
        <div className="ledger-wrapper">
          <Motion.div
            className="ledger-rail"
            aria-hidden="true"
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          />

          <AnimatePresence mode="wait">
            <Motion.div
              key={activeTab}
              className="ledger-items"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              {visibleItems.map((item, index) => (
                <Motion.article
                  key={item.id}
                  className="ledger-entry"
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <span className="ledger-dot" aria-hidden="true" />

                  <div className="ledger-date-col">
                    <span className="ledger-period">{item.period}</span>
                    <span className="ledger-type">
                      {item.type === "education" ? "Education" : "Experience"}
                    </span>
                  </div>

                  <div className="ledger-content-col">
                    <div className="ledger-head-row">
                      <div className="ledger-head">
                        <h3>{item.title}</h3>
                        <p className="ledger-place">
                          <MapPin size={13} aria-hidden="true" />
                          <span>{item.place}</span>
                        </p>
                      </div>

                      {isAdmin && (
                        <div className="journey-item-actions">
                          <Link
                            to={`/journey/edit/${item.id}`}
                            className="journey-action-btn"
                            onClick={() => rememberSectionTarget("journey")}
                            aria-label={`Edit ${item.title}`}
                            title="Edit entry"
                          >
                            <Pencil size={14} />
                          </Link>
                          <button
                            type="button"
                            className="journey-action-btn is-danger"
                            onClick={() => setDeleteTarget(item)}
                            aria-label={`Delete ${item.title}`}
                            title="Delete entry"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>

                    <p className="ledger-desc">{item.description}</p>

                    {item.projects && item.projects.length > 0 && (
                      <div className="ledger-projects">
                        <h4 className="ledger-projects-label">Project Contributions</h4>
                        <div className="ledger-projects-grid">
                          {item.projects.map((project, pIdx) => (
                            <div className="ledger-project-item" key={`${project.name}-${pIdx}`}>
                              <h5>{project.name}</h5>
                              <p>{project.description}</p>
                              {project.stack && project.stack.length > 0 && (
                                <div className="ledger-stack">
                                  {project.stack.map((tech) => (
                                    <span key={tech} className="ledger-stack-tag">
                                      {tech}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </Motion.article>
              ))}
            </Motion.div>
          </AnimatePresence>
        </div>
      </div>

      <DeleteJourneyModal
        item={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => handleDelete(deleteTarget)}
      />
    </section>
  );
}

function DeleteJourneyModal({ item, onCancel, onConfirm }) {
  useEffect(() => {
    if (!item) return undefined;

    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [item]);

  if (!item) return null;

  return (
    <div className="journey-delete-backdrop" onClick={onCancel}>
      <div
        className="journey-delete-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Delete journey confirmation"
      >
        <button
          type="button"
          className="journey-delete-close"
          onClick={onCancel}
          aria-label="Close modal"
        >
          <X size={18} />
        </button>

        <div className="journey-delete-body">
          <h4>Delete Entry</h4>
          <p>
            Hapus data <strong>{item.title}</strong>?
          </p>
          <span>Data yang dihapus tidak bisa dikembalikan.</span>
        </div>

        <div className="journey-delete-actions">
          <button type="button" className="btn-futuristic-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn-journey-delete" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
