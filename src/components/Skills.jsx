import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import "../styles/Skills.css";
import supabase from "../assets/supabase-client";
import { useAuth } from "../context/AuthContext";

const INITIAL_FORM = {
  nama: "",
  icon: "",
  color: "#D62849",
};

const CATEGORIES = [
  {
    key: "frontend",
    label: "Frontend",
    code: "01",
    description: "Markup, styling, frontend frameworks, and interface design tools.",
    baseline: [
      { id: "core-html", nama: "HTML", icon: "fa-brands fa-html5", color: "#E34F26" },
      { id: "core-css", nama: "CSS", icon: "fa-brands fa-css3-alt", color: "#1572B6" },
      { id: "core-js", nama: "JavaScript", icon: "fa-brands fa-js", color: "#F7DF1E" },
      { id: "core-ts", nama: "TypeScript", icon: "bi bi-filetype-tsx", color: "#3178C6" },
      { id: "core-react", nama: "React.js", icon: "fa-brands fa-react", color: "#61DAFB" },
      { id: "core-angular", nama: "Angular", icon: "fa-brands fa-angular", color: "#DD0031" },
      { id: "core-figma", nama: "Figma", icon: "fa-brands fa-figma", color: "#F24E1E" },
      { id: "core-bootstrap", nama: "Bootstrap", icon: "fa-brands fa-bootstrap", color: "#7952B3" },
      { id: "core-tailwind", nama: "Tailwind CSS", icon: "bi bi-wind", color: "#38BDF8" },
    ],
  },
  {
    key: "backend",
    label: "Backend",
    code: "02",
    description: "Server-side development, APIs, databases, and development tools.",
    baseline: [
      { id: "core-git", nama: "Git", icon: "fa-brands fa-git-alt", color: "#F05032" },
      { id: "core-github", nama: "GitHub", icon: "fa-brands fa-github", color: "var(--text-primary)" },
      { id: "core-rest", nama: "REST API", icon: "bi bi-braces", color: "var(--accent-red)" },
      { id: "core-supabase", nama: "Supabase", icon: "bi bi-database", color: "#3ECF8E" },
    ],
  },
];

function normalizeSkillToken(value = "") {
  const cleaned = value.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (cleaned === "reactjs" || cleaned === "react") return "react";
  if (cleaned === "tailwindcss" || cleaned === "tailwind") return "tailwind";
  if (cleaned === "html5" || cleaned === "html") return "html";
  if (cleaned === "css3" || cleaned === "css") return "css";
  if (cleaned === "js" || cleaned === "javascript") return "javascript";
  if (cleaned === "ts" || cleaned === "typescript") return "typescript";
  if (cleaned === "uiux" || cleaned === "uiuxdesign") return "uiuxdesign";
  if (cleaned === "responsivedesign" || cleaned === "responsive") return "responsivedesign";
  if (cleaned === "restapi" || cleaned === "api") return "restapi";
  return cleaned;
}

function resolveSkillCategory(name = "") {
  const token = normalizeSkillToken(name);
  if (
    [
      "html",
      "css",
      "javascript",
      "typescript",
      "react",
      "angular",
      "vite",
      "nextjs",
      "vue",
      "figma",
      "bootstrap",
      "tailwind",
    ].includes(token)
  ) {
    return "frontend";
  }
  return "backend";
}

function isRemovedSkill(name = "") {
  return ["responsivedesign", "uiuxdesign"].includes(normalizeSkillToken(name));
}

function sortSkillsOldestFirst(items) {
  return [...items].sort((a, b) => {
    const createdIdA = Number(a.created_id);
    const createdIdB = Number(b.created_id);

    if (!Number.isNaN(createdIdA) && !Number.isNaN(createdIdB)) {
      return createdIdA - createdIdB;
    }

    const createdAtA = Date.parse(a.created_at ?? "");
    const createdAtB = Date.parse(b.created_at ?? "");

    if (!Number.isNaN(createdAtA) && !Number.isNaN(createdAtB)) {
      return createdAtA - createdAtB;
    }

    return Number(a.id ?? 0) - Number(b.id ?? 0);
  });
}

export default function Skills() {
  const [skills, setSkills] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [editId, setEditId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { role } = useAuth();
  const location = useLocation();
  const isAdmin = role === "admin" && location.pathname.startsWith("/admin");

  useEffect(() => {
    if (!isFormOpen) return undefined;

    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isSaving) {
        setForm(INITIAL_FORM);
        setEditId(null);
        setFormError("");
        setIsFormOpen(false);
      }
    };

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.overflow = previousBodyOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isFormOpen, isSaving]);

  useEffect(() => {
    let active = true;

    async function loadSkills() {
      const { data, error } = await supabase
        .from("Skills")
        .select("*")
        .order("created_at", { ascending: true });

      if (!error && active) {
        setSkills(sortSkillsOldestFirst(data || []));
      }
    }

    loadSkills();
    return () => {
      active = false;
    };
  }, []);

  const categorizedGroups = useMemo(() => {
    const dbByCategory = {
      frontend: [],
      backend: [],
    };
    const seenTokens = new Set();

    skills.forEach((item) => {
      if (isRemovedSkill(item.nama)) return;

      const cat = resolveSkillCategory(item.nama);
      seenTokens.add(normalizeSkillToken(item.nama));
      dbByCategory[cat].push({
        ...item,
        isDbItem: true,
      });
    });

    return CATEGORIES.map((category) => {
      const missingBaseline = category.baseline
        .filter((baseItem) => !seenTokens.has(normalizeSkillToken(baseItem.nama)))
        .map((baseItem) => ({
          ...baseItem,
          isDbItem: false,
        }));

      return {
        ...category,
        items: [...dbByCategory[category.key], ...missingBaseline],
      };
    });
  }, [skills]);

  const visibleGroups = useMemo(() => {
    if (activeCategory === "all") return categorizedGroups;
    return categorizedGroups.filter((group) => group.key === activeCategory);
  }, [activeCategory, categorizedGroups]);

  function resetForm() {
    setForm(INITIAL_FORM);
    setEditId(null);
    setFormError("");
    setIsFormOpen(false);
  }

  async function handleSave(event) {
    event.preventDefault();
    if (!form.nama.trim() || !form.icon.trim()) {
      setFormError("Nama skill dan icon class wajib diisi.");
      return;
    }

    setIsSaving(true);
    setFormError("");

    try {
      if (editId) {
        const { error } = await supabase
          .from("Skills")
          .update({ ...form, nama: form.nama.trim(), icon: form.icon.trim() })
          .eq("id", editId);

        if (error) throw error;

        setSkills((prev) =>
          sortSkillsOldestFirst(
            prev.map((item) =>
              item.id === editId
                ? { ...item, ...form, nama: form.nama.trim(), icon: form.icon.trim() }
                : item,
            ),
          ),
        );
      } else {
        const { data, error } = await supabase
          .from("Skills")
          .insert([{ ...form, nama: form.nama.trim(), icon: form.icon.trim() }])
          .select()
          .single();

        if (error) throw error;
        if (!data) throw new Error("Data skill tidak berhasil dikembalikan setelah disimpan.");

        setSkills((prev) => sortSkillsOldestFirst([...prev, data]));
      }

      resetForm();
    } catch (error) {
      console.error("Error saving skill:", error);
      setFormError(error?.message || "Gagal menyimpan skill.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id) {
    await supabase.from("Skills").delete().eq("id", id);
    setSkills((prev) => prev.filter((item) => item.id !== id));
    setDeleteTarget(null);
  }

  function handleEdit(skill) {
    setForm({
      nama: skill.nama,
      icon: skill.icon,
      color: skill.color || "#D62849",
    });
    setEditId(skill.id);
    setFormError("");
    setIsFormOpen(true);
  }

  return (
    <section id="tools" className="skills-section section-shell" aria-labelledby="skills-title">
      <div className="portfolio-container">
        <Motion.div
          className="skills-top-bar"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="skills-heading-actions">
            <div className="section-header-editorial skills-header">
              <span className="section-kicker">Skills</span>
              <h2 id="skills-title" className="section-headline">
                Tools &amp; <span className="section-headline-accent">Technologies</span>
              </h2>
              <p className="section-lead">
                The languages, UI systems, frameworks, and tools I work with across frontend and
                fullstack development.
              </p>
            </div>
          </div>

          <div className="skills-controls">
            {isAdmin && (
              <button
                type="button"
                className="btn-futuristic-primary skills-add-btn"
                onClick={() => {
                  setForm(INITIAL_FORM);
                  setEditId(null);
                  setFormError("");
                  setIsFormOpen(true);
                }}
              >
                <Plus size={16} aria-hidden="true" />
                <span>Add Skill</span>
              </button>
            )}

            <div className="skills-filter-group" role="tablist" aria-label="Filter skill categories">
              {[{ key: "all", label: "All Stack" }, ...CATEGORIES].map((category) => {
                const isSelected = activeCategory === category.key;
                return (
                  <button
                    key={category.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`skills-filter-btn ${isSelected ? "is-active" : ""}`}
                    onClick={() => setActiveCategory(category.key)}
                  >
                    <span className="skills-filter-label">{category.label}</span>
                    {isSelected && (
                      <Motion.span
                        layoutId="skillsTabUnderline"
                        className="skills-filter-underline"
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </Motion.div>

        {/* Architectural Directory Rows (Distinct from cards) */}
        <AnimatePresence mode="wait">
          <Motion.div
            key={activeCategory}
            className="skills-directory"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            {visibleGroups.map((group, groupIndex) => (
              <Motion.div
                key={group.key}
                className="skills-directory-row"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  delay: groupIndex * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <div className="directory-meta-col">
                  <span className="directory-code">{group.code}</span>
                  <h3 className="directory-title">{group.label}</h3>
                  <p className="directory-desc">{group.description}</p>
                </div>

                <div className="directory-items-col">
                  {group.items.map((skill) => (
                    <div className="skill-entry" key={skill.id}>
                      <div
                        className="skill-entry-icon"
                        style={{ "--icon-color": skill.color || "var(--text-primary)" }}
                        aria-hidden="true"
                      >
                        <i className={skill.icon || "bi bi-code-slash"} />
                      </div>

                      <span className="skill-entry-name">{skill.nama}</span>

                      {isAdmin && skill.isDbItem && (
                        <div className="skill-actions">
                          <button
                            type="button"
                            className="skill-action-btn is-edit"
                            onClick={() => handleEdit(skill)}
                            aria-label={`Edit ${skill.nama}`}
                            title="Edit skill"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            type="button"
                            className="skill-action-btn is-delete"
                            onClick={() => setDeleteTarget(skill)}
                            aria-label={`Delete ${skill.nama}`}
                            title="Delete skill"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Motion.div>
            ))}
          </Motion.div>
        </AnimatePresence>
      </div>

      <DeleteSkillModal
        skill={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => handleDelete(deleteTarget.id)}
      />

      {isFormOpen && (
        <div
          className="skill-editor-backdrop"
          onClick={() => {
            if (!isSaving) resetForm();
          }}
        >
          <div
            className="skill-editor-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="skill-editor-title"
          >
            <div className="skill-editor-header">
              <div>
                <span className="section-kicker">Skill Record</span>
                <h3 id="skill-editor-title">{editId ? "Edit Skill" : "Add Skill"}</h3>
              </div>
              <button
                type="button"
                className="skill-editor-close"
                onClick={resetForm}
                disabled={isSaving}
                aria-label="Close skill form"
              >
                <X size={18} />
              </button>
            </div>

            <form className="skill-editor-form" onSubmit={handleSave}>
              <label>
                <span>Skill name</span>
                <input
                  type="text"
                  placeholder="e.g. React.js"
                  value={form.nama}
                  onChange={(event) => setForm((current) => ({ ...current, nama: event.target.value }))}
                  required
                />
              </label>

              <label>
                <span>Icon class</span>
                <input
                  type="text"
                  placeholder="e.g. fa-brands fa-react"
                  value={form.icon}
                  onChange={(event) => setForm((current) => ({ ...current, icon: event.target.value }))}
                  required
                />
              </label>

              <label className="skill-editor-color">
                <span>Icon color</span>
                <div className="color-input-group">
                  <input
                    type="color"
                    aria-label="Pick icon color"
                    value={form.color}
                    onChange={(event) => setForm((current) => ({ ...current, color: event.target.value }))}
                  />
                  <input
                    type="text"
                    aria-label="Hex color code"
                    value={form.color}
                    onChange={(event) => setForm((current) => ({ ...current, color: event.target.value }))}
                  />
                </div>
              </label>

              {formError && <p className="skill-editor-error" role="alert">{formError}</p>}

              <div className="skill-editor-actions">
                <button
                  type="button"
                  className="btn-futuristic-secondary"
                  onClick={resetForm}
                  disabled={isSaving}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-futuristic-primary" disabled={isSaving}>
                  {isSaving ? "Saving..." : editId ? "Save Changes" : "Add Skill"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

function DeleteSkillModal({ skill, onCancel, onConfirm }) {
  useEffect(() => {
    if (!skill) return undefined;

    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [skill]);

  if (!skill) return null;

  return (
    <div className="skill-delete-backdrop" onClick={onCancel}>
      <div
        className="skill-delete-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Delete skill confirmation"
      >
        <button
          type="button"
          className="skill-delete-close"
          onClick={onCancel}
          aria-label="Close modal"
        >
          <X size={18} />
        </button>

        <div className="skill-delete-body">
          <p>
            Hapus skill <strong>{skill.nama}</strong>?
          </p>
          <span>Data tidak bisa dikembalikan.</span>
        </div>

        <div className="skill-delete-actions">
          <button type="button" className="btn btn-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn-delete" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
