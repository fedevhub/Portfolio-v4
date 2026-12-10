import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Code2,
  ExternalLink,
  FolderGit2,
  Images,
  Layers,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import supabase from "../assets/supabase-client";
import "../styles/Project.css";
import { useAuth } from "../context/AuthContext";
import { isKnownSectionId } from "../utils/sectionNavigation";
import {
  consumeSectionTarget,
  rememberSectionTarget,
  scrollToSectionId,
} from "../utils/sectionScroll";

const FILTERS = [
  { label: "All", value: "all" },
  { label: "Landing Page", value: "landing-page" },
  { label: "Web App", value: "web-app" },
  { label: "App", value: "app" },
  { label: "Desktop", value: "desktop" },
  { label: "UI/UX Design", value: "ui-ux" },
];

const CATEGORY_LABELS = {
  "landing-page": "Landing Page",
  "web-app": "Web Application",
  app: "App",
  desktop: "Desktop",
  "ui-ux": "UI/UX Design",
};

const STATUS_PRIORITY = {
  completed: 1,
  "in repair": 2,
  "on progress": 3,
  "on going": 4,
};

const STATUS_META = {
  completed: { text: "Completed", class: "done" },
  "in repair": { text: "In Repair", class: "repair" },
  "on progress": { text: "On Progress", class: "on-progress" },
  "on going": { text: "On Going", class: "ongoing" },
};

const EMPTY_FORM = {
  nama: "",
  deskripsi: "",
  fiturInput: "",
  toolsInput: "",
  kategori: "landing-page",
  files: [],
  existingImages: [],
  status: "on going",
  preview_url: "",
  github_url: "",
};

function getMobilePaginationPages(currentPage, totalPages) {
  if (totalPages <= 3) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  if (currentPage <= 2) return [1, 2, 3];
  if (currentPage >= totalPages - 1) return [totalPages - 2, totalPages - 1, totalPages];
  return [currentPage - 1, currentPage, currentPage + 1];
}

function ProjectPagination({ currentPage, totalPages, mobilePages, onPageChange, placement }) {
  if (totalPages <= 1) return null;

  return (
    <div className={`portfolio-pagination ${placement === "top" ? "is-top" : ""}`}>
      <ul className="pagination-custom pagination-desktop" aria-label="Project pages">
        <li>
          <button
            type="button"
            className={`page-item-custom ${currentPage === 1 ? "disabled" : ""}`}
            disabled={currentPage === 1}
            onClick={() => onPageChange(currentPage - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft size={16} />
          </button>
        </li>

        {Array.from({ length: totalPages }).map((_, index) => {
          const page = index + 1;
          return (
            <li key={page}>
              <button
                type="button"
                className={`page-item-custom ${currentPage === page ? "active" : ""}`}
                onClick={() => onPageChange(page)}
                aria-current={currentPage === page ? "page" : undefined}
              >
                {page}
              </button>
            </li>
          );
        })}

        <li>
          <button
            type="button"
            className={`page-item-custom ${currentPage === totalPages ? "disabled" : ""}`}
            disabled={currentPage === totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            aria-label="Next page"
          >
            <ChevronRight size={16} />
          </button>
        </li>
      </ul>

      <ul className="pagination-custom pagination-mobile" aria-label="Project pages">
        <li>
          <button
            type="button"
            className={`page-item-custom ${currentPage === 1 ? "disabled" : ""}`}
            disabled={currentPage === 1}
            onClick={() => onPageChange(currentPage - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft size={16} />
          </button>
        </li>

        {mobilePages.map((page) => (
          <li key={page}>
            <button
              type="button"
              className={`page-item-custom ${currentPage === page ? "active" : ""}`}
              onClick={() => onPageChange(page)}
              aria-current={currentPage === page ? "page" : undefined}
            >
              {page}
            </button>
          </li>
        ))}

        <li>
          <button
            type="button"
            className={`page-item-custom ${currentPage === totalPages ? "disabled" : ""}`}
            disabled={currentPage === totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            aria-label="Next page"
          >
            <ChevronRight size={16} />
          </button>
        </li>
      </ul>
    </div>
  );
}

function getIsAdmin(role) {
  return role === "admin";
}

function hasLink(url) {
  return Boolean(url && url.trim() !== "");
}

function parseTools(value) {
  return value
    .split(/,|\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function getProjectTools(project) {
  const rawTools = project.tools ?? [];
  if (typeof rawTools === "string") {
    try {
      const parsed = JSON.parse(rawTools);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return parseTools(rawTools);
    }
  }
  if (Array.isArray(rawTools)) return rawTools.filter(Boolean);
  return [];
}

function getFiturList(project) {
  const rawFitur = project.fitur ?? [];
  if (typeof rawFitur === "string") {
    try {
      const parsed = JSON.parse(rawFitur);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return parseTools(rawFitur);
    }
  }
  if (Array.isArray(rawFitur)) return rawFitur.filter(Boolean);
  return [];
}

function getProjectImages(project) {
  if (!project) return [];

  const raw = project.images ?? project.file ?? null;
  if (!raw) return [];

  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return [];

    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item).trim()).filter(Boolean);
        }
      } catch {
        // Fallback to plain URL string below
      }
    }

    return [trimmed];
  }

  return [];
}

function serializeProjectImages(urls) {
  const cleaned = urls.map((u) => String(u).trim()).filter(Boolean);
  if (cleaned.length === 0) return null;
  if (cleaned.length === 1) return cleaned[0];
  return JSON.stringify(cleaned);
}

function normalizeStatus(value) {
  if (value === true || value === "true" || value === 1) return "completed";
  if (typeof value === "string" && STATUS_PRIORITY[value]) return value;
  return "on going";
}

function normalizeProject(project) {
  const images = getProjectImages(project);
  return {
    ...project,
    kategori: project.kategori ?? "landing-page",
    tools: getProjectTools(project),
    fitur: getFiturList(project),
    images,
    file: images[0] ?? null,
    preview_url: project.preview_url ?? "",
    github_url: project.github_url ?? "",
    status: normalizeStatus(project.status),
  };
}

function getProjectStatusMeta(status) {
  return STATUS_META[normalizeStatus(status)] ?? STATUS_META["on going"];
}

async function uploadProjectFile(file) {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safeName}`;
  const { error: uploadError } = await supabase.storage
    .from("project-files")
    .upload(filePath, file);

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from("project-files").getPublicUrl(filePath);
  return data?.publicUrl ?? null;
}

async function fetchProjectsFromDb() {
  const { data, error } = await supabase.from("Project").select("*");
  if (error) throw error;

  const normalized = (data ?? []).map(normalizeProject);
  return normalized.sort((a, b) => {
    const statusA = STATUS_PRIORITY[a.status] ?? 99;
    const statusB = STATUS_PRIORITY[b.status] ?? 99;
    if (statusA !== statusB) return statusA - statusB;

    const createdAtA = Date.parse(a.created_at ?? "");
    const createdAtB = Date.parse(b.created_at ?? "");
    const hasCreatedAtA = !Number.isNaN(createdAtA);
    const hasCreatedAtB = !Number.isNaN(createdAtB);

    if (hasCreatedAtA && hasCreatedAtB && createdAtA !== createdAtB) {
      return createdAtB - createdAtA;
    }

    return Number(b.id ?? 0) - Number(a.id ?? 0);
  });
}

async function fetchProjectById(projectId) {
  const { data, error } = await supabase
    .from("Project")
    .select("*")
    .eq("id", projectId)
    .single();

  if (error) throw error;
  return normalizeProject(data);
}

function buildPayload(formData, serializedFile = null) {
  return {
    nama: formData.nama,
    deskripsi: formData.deskripsi,
    file: serializedFile,
    kategori: formData.kategori,
    fitur: parseTools(formData.fiturInput),
    tools: parseTools(formData.toolsInput),
    status: formData.status,
    preview_url: formData.preview_url,
    github_url: formData.github_url,
  };
}

function navigateToProjectSection(navigate) {
  rememberSectionTarget("project");
  navigate("/admin/dashboard#project");
}

function ProjectForm({
  formData,
  onChange,
  onSubmit,
  saving,
  submitLabel,
  submitHint,
  onBack,
}) {
  const [newPreviews, setNewPreviews] = useState([]);
  const newPreviewsRef = useRef([]);

  function updateNewPreviews(updater) {
    setNewPreviews((current) => {
      const updated = updater(current);
      newPreviewsRef.current = updated;
      return updated;
    });
  }

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files ?? []);
    if (!selectedFiles.length) return;

    const addedPreviews = selectedFiles.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));

    onChange("files", [...formData.files, ...selectedFiles]);
    updateNewPreviews((prev) => [...prev, ...addedPreviews]);
    event.target.value = "";
  };

  const removeExistingImage = (indexToRemove) => {
    onChange(
      "existingImages",
      formData.existingImages.filter((_, index) => index !== indexToRemove),
    );
  };

  const removeNewFile = (indexToRemove) => {
    const target = newPreviews[indexToRemove];
    if (target?.url?.startsWith("blob:")) {
      URL.revokeObjectURL(target.url);
    }

    onChange(
      "files",
      formData.files.filter((_, index) => index !== indexToRemove),
    );
    updateNewPreviews((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  useEffect(() => {
    return () => {
      newPreviewsRef.current.forEach((item) => {
        if (item.url?.startsWith("blob:")) {
          URL.revokeObjectURL(item.url);
        }
      });
    };
  }, []);

  const totalImagesCount = formData.existingImages.length + newPreviews.length;

  return (
    <form className="project-form" onSubmit={onSubmit}>
      <div className="project-form-grid">
        <label className="project-field">
          <span>Nama Project</span>
          <input
            type="text"
            value={formData.nama}
            onChange={(e) => onChange("nama", e.target.value)}
            placeholder="Contoh: Portfolio React"
            required
          />
        </label>

        <label className="project-field">
          <span>Kategori</span>
          <select
            value={formData.kategori}
            onChange={(e) => onChange("kategori", e.target.value)}
          >
            {FILTERS.filter((f) => f.value !== "all").map((filter) => (
              <option key={filter.value} value={filter.value}>
                {filter.label}
              </option>
            ))}
          </select>
        </label>

        <label className="project-field">
          <span>Link Preview (demo)</span>
          <input
            type="url"
            value={formData.preview_url}
            onChange={(e) => onChange("preview_url", e.target.value)}
            placeholder="https://..."
          />
        </label>

        <label className="project-field">
          <span>Link GitHub</span>
          <input
            type="url"
            value={formData.github_url}
            onChange={(e) => onChange("github_url", e.target.value)}
            placeholder="https://github.com/..."
          />
        </label>

        <label className="project-field project-field-full">
          <span>Deskripsi</span>
          <textarea
            rows="4"
            value={formData.deskripsi}
            onChange={(e) => onChange("deskripsi", e.target.value)}
            placeholder="Ceritakan singkat project ini"
            required
          />
        </label>

        <label className="project-field">
          <span>Fitur (min. 3)</span>
          <textarea
            rows="3"
            value={formData.fiturInput}
            onChange={(e) => onChange("fiturInput", e.target.value)}
            placeholder="Login, Dashboard, CRUD (pisahkan koma/enter)"
          />
        </label>

        <label className="project-field">
          <span>Tools</span>
          <textarea
            rows="3"
            value={formData.toolsInput}
            onChange={(e) => onChange("toolsInput", e.target.value)}
            placeholder="React, Supabase, Bootstrap"
          />
        </label>

        <label className="project-field">
          <span>Gambar Project (Bisa Lebih dari 1)</span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
            className="file-input"
          />
        </label>

        <label className="project-field">
          <span>Status</span>
          <select
            value={formData.status}
            onChange={(e) => onChange("status", e.target.value)}
          >
            <option value="completed">Completed</option>
            <option value="in repair">In Repair</option>
            <option value="on progress">On Progress</option>
            <option value="on going">On Going</option>
          </select>
        </label>

        {totalImagesCount > 0 && (
          <div className="project-field project-field-full thumbnail-preview-container">
            <span>Preview Gambar ({totalImagesCount} dipilih — gambar pertama jadi cover)</span>
            <div className="thumbnail-preview-grid">
              {formData.existingImages.map((url, idx) => (
                <div className="thumbnail-preview-item" key={`existing-${idx}`}>
                  <img src={url} alt={`Project ${idx + 1}`} />
                  {idx === 0 && <span className="thumb-cover-badge">Cover</span>}
                  <button
                    type="button"
                    className="thumb-remove-btn"
                    onClick={() => removeExistingImage(idx)}
                    aria-label={`Remove image ${idx + 1}`}
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}

              {newPreviews.map((item, idx) => (
                <div className="thumbnail-preview-item" key={`new-${idx}`}>
                  <img src={item.url} alt={`New upload ${idx + 1}`} />
                  {formData.existingImages.length === 0 && idx === 0 && (
                    <span className="thumb-cover-badge">Cover</span>
                  )}
                  <button
                    type="button"
                    className="thumb-remove-btn"
                    onClick={() => removeNewFile(idx)}
                    aria-label={`Remove uploaded image ${idx + 1}`}
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="project-form-actions">
        <button
          type="button"
          className="btn-futuristic-secondary"
          onClick={onBack}
        >
          Back
        </button>
        <button type="submit" className="btn-futuristic-primary" disabled={saving}>
          {saving ? "Menyimpan..." : submitLabel}
        </button>
      </div>

      {submitHint && <p className="project-form-hint">{submitHint}</p>}
    </form>
  );
}

function ProjectDetailModal({ project, isAdmin, onClose, onDeleted }) {
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [slideState, setSlideState] = useState({ projectId: null, index: 0 });
  const thumbsStripRef = useRef(null);
  const thumbButtonRefs = useRef([]);

  const tools = project ? getProjectTools(project) : [];
  const features = project ? getFiturList(project) : [];
  const images = useMemo(() => (project ? getProjectImages(project) : []), [project]);
  const hasPreviewLink = hasLink(project?.preview_url);
  const hasGithubLink = hasLink(project?.github_url);

  const activeSlide =
    slideState.projectId === project?.id ? slideState.index : 0;
  const safeSlideIndex = images.length > 0 ? activeSlide % images.length : 0;

  const setSlideIndex = (nextIndex) => {
    setSlideState({ projectId: project?.id ?? null, index: nextIndex });
  };

  useEffect(() => {
    const activeThumb = thumbButtonRefs.current[safeSlideIndex];
    if (activeThumb) {
      activeThumb.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [safeSlideIndex]);

  const handleThumbsWheel = (event) => {
    const el = thumbsStripRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
      event.preventDefault();
      el.scrollLeft += event.deltaY;
    }
  };

  useEffect(() => {
    if (!project) return undefined;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const blockBackgroundScroll = (event) => {
      if (!event.target?.closest?.(".project-detail-modal")) {
        event.preventDefault();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
      if (images.length > 1) {
        if (event.key === "ArrowRight") {
          setSlideState((prev) => {
            const current = prev.projectId === project?.id ? prev.index : 0;
            return { projectId: project?.id ?? null, index: (current + 1) % images.length };
          });
        } else if (event.key === "ArrowLeft") {
          setSlideState((prev) => {
            const current = prev.projectId === project?.id ? prev.index : 0;
            return {
              projectId: project?.id ?? null,
              index: (current - 1 + images.length) % images.length,
            };
          });
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("wheel", blockBackgroundScroll, { passive: false });
    document.addEventListener("touchmove", blockBackgroundScroll, { passive: false });

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("wheel", blockBackgroundScroll);
      document.removeEventListener("touchmove", blockBackgroundScroll);
    };
  }, [project, images.length, onClose]);

  async function handleDelete(targetProject) {
    const { error } = await supabase
      .from("Project")
      .delete()
      .eq("id", targetProject.id);

    if (error) {
      console.error("Error deleting:", error);
      return;
    }

    setDeleteTarget(null);
    onDeleted?.(targetProject.id);
    onClose();
  }

  const currentStatus = project ? getProjectStatusMeta(project.status) : null;

  return (
    <AnimatePresence>
      {project && (
        <Motion.div
          className="project-modal-backdrop"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <Motion.div
            className="project-detail-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={project.nama}
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="project-modal-topbar">
              <button
                type="button"
                className="project-modal-back-btn"
                onClick={onClose}
              >
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Back to Projects</span>
              </button>

              <div className="project-modal-badges">
                <span className="project-category-pill">
                  {CATEGORY_LABELS[project.kategori] ?? "Project"}
                </span>
                {currentStatus && (
                  <span className={`project-status-pill ${currentStatus.class}`}>
                    {currentStatus.text}
                  </span>
                )}
              </div>
            </div>

            <div className="project-modal-two-col">
              {/* LEFT COLUMN: Image Carousel + Thumbnails + Project Overview */}
              <div className="project-modal-col-left">
                <div className="project-carousel-wrap">
                  <div className="project-preview-container">
                    {images.length > 0 ? (
                      <AnimatePresence mode="wait">
                        <Motion.img
                          key={images[safeSlideIndex]}
                          src={images[safeSlideIndex]}
                          alt={`${project.nama} preview ${safeSlideIndex + 1}`}
                          initial={{ opacity: 0.35 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0.35 }}
                          transition={{ duration: 0.22 }}
                        />
                      </AnimatePresence>
                    ) : (
                      <div className="project-preview-placeholder">No Preview Available</div>
                    )}

                    {images.length > 1 && (
                      <>
                        <button
                          type="button"
                          className="carousel-nav-btn is-prev"
                          onClick={() =>
                            setSlideIndex((safeSlideIndex - 1 + images.length) % images.length)
                          }
                          aria-label="Previous image"
                        >
                          <ChevronLeft size={18} />
                        </button>
                        <button
                          type="button"
                          className="carousel-nav-btn is-next"
                          onClick={() => setSlideIndex((safeSlideIndex + 1) % images.length)}
                          aria-label="Next image"
                        >
                          <ChevronRight size={18} />
                        </button>
                        <span className="carousel-counter">
                          {safeSlideIndex + 1} / {images.length}
                        </span>
                      </>
                    )}
                  </div>

                  {images.length > 0 && (
                    <div
                      ref={thumbsStripRef}
                      className="carousel-thumbs"
                      aria-label="Preview gallery thumbnails"
                      onWheel={handleThumbsWheel}
                    >
                      {images.map((imgUrl, idx) => (
                        <button
                          key={`${imgUrl}-${idx}`}
                          ref={(el) => {
                            thumbButtonRefs.current[idx] = el;
                          }}
                          type="button"
                          className={`carousel-thumb-btn ${idx === safeSlideIndex ? "is-active" : ""}`}
                          onClick={() => setSlideIndex(idx)}
                          aria-label={`View image ${idx + 1}`}
                          aria-pressed={idx === safeSlideIndex}
                        >
                          <img src={imgUrl} alt={`${project.nama} thumbnail ${idx + 1}`} />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="project-description-block">
                  <p className="modal-section-label">Project Overview</p>
                  <p className="project-modal-description">{project.deskripsi}</p>
                </div>
              </div>

              {/* RIGHT COLUMN: Title, Metrics, Tech Stack, Key Features & Action Links */}
              <div className="project-modal-col-right">
                <div className="project-title-area">
                  <h2>{project.nama}</h2>
                  <div className="project-stats-row">
                    <div className="project-stat-inline">
                      <Code2 size={15} aria-hidden="true" />
                      <span>
                        <strong>{tools.length}</strong> Technologies
                      </span>
                    </div>

                    <span className="project-stat-sep" aria-hidden="true">·</span>

                    <div className="project-stat-inline">
                      <Layers size={15} aria-hidden="true" />
                      <span>
                        <strong>{features.length}</strong> Key Features
                      </span>
                    </div>
                  </div>
                </div>

                {tools.length > 0 && (
                  <div className="project-tools-section">
                    <p className="modal-section-label">Technologies Used</p>
                    <div className="project-tools-tags">
                      {tools.map((tool, index) => (
                        <span key={index} className="tool-tag">
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {features.length > 0 && (
                  <div className="project-features-section">
                    <p className="modal-section-label">
                      <Sparkles size={14} aria-hidden="true" />
                      <span>Key Features</span>
                    </p>
                    <ul className="features-list">
                      {features.slice(0, 10).map((feature, index) => (
                        <li key={index} className="feature-item">
                          <span className="feature-bullet" aria-hidden="true" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {(hasPreviewLink || hasGithubLink || isAdmin) && (
                  <div className="project-detail-actions">
                    {hasPreviewLink && (
                      <a
                        href={project.preview_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-futuristic-primary"
                      >
                        <ExternalLink size={15} aria-hidden="true" />
                        <span>Live Demo</span>
                      </a>
                    )}

                    {hasGithubLink && (
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-futuristic-secondary"
                      >
                        <FolderGit2 size={15} aria-hidden="true" />
                        <span>GitHub</span>
                      </a>
                    )}

                    {isAdmin && (
                      <>
                        <Link
                          to={`/project/edit/${project.id}`}
                          className="btn-admin-edit"
                          onClick={() => rememberSectionTarget("project")}
                        >
                          <Pencil size={14} aria-hidden="true" />
                          <span>Edit</span>
                        </Link>

                        <button
                          type="button"
                          className="btn-admin-delete"
                          onClick={() => setDeleteTarget(project)}
                          aria-label={`Delete ${project.nama}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Motion.div>

          <DeleteConfirmModal
            project={deleteTarget}
            onCancel={() => setDeleteTarget(null)}
            onConfirm={handleDelete}
          />
        </Motion.div>
      )}
    </AnimatePresence>
  );
}

function ProjectEditorPage({ mode }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = mode === "edit";
  const { role } = useAuth();
  const isAdmin = getIsAdmin(role);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [currentProject, setCurrentProject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  async function handleDelete(project) {
    const { error } = await supabase.from("Project").delete().eq("id", project.id);
    if (error) {
      console.error("Error deleting:", error);
      return;
    }
    setDeleteTarget(null);
    navigateToProjectSection(navigate);
  }

  useEffect(() => {
    if (!isEditMode || !id) return undefined;

    let active = true;

    async function loadProject() {
      try {
        const project = await fetchProjectById(id);
        if (!active) return;

        setCurrentProject(project);
        setFormData({
          nama: project.nama ?? "",
          deskripsi: project.deskripsi ?? "",
          fiturInput: getFiturList(project).join(", "),
          toolsInput: getProjectTools(project).join(", "),
          kategori: project.kategori ?? "landing-page",
          files: [],
          existingImages: getProjectImages(project),
          status: normalizeStatus(project.status),
          preview_url: project.preview_url ?? "",
          github_url: project.github_url ?? "",
        });
      } catch (error) {
        console.error("Error fetching project:", error);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProject();
    return () => {
      active = false;
    };
  }, [id, isEditMode]);

  function updateForm(field, value) {
    setFormData((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const fiturList = parseTools(formData.fiturInput);
    if (fiturList.length < 3) {
      alert("Minimal fitur harus 3!");
      return;
    }

    setSaving(true);

    try {
      const uploadedUrls = formData.files.length
        ? await Promise.all(formData.files.map((file) => uploadProjectFile(file)))
        : [];

      const allUrls = [...formData.existingImages, ...uploadedUrls].filter(Boolean);
      const serializedFile = serializeProjectImages(allUrls);
      const payload = buildPayload(formData, serializedFile);

      if (isEditMode && currentProject) {
        const { error } = await supabase
          .from("Project")
          .update(payload)
          .eq("id", currentProject.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("Project").insert([payload]);
        if (error) throw error;
      }

      navigateToProjectSection(navigate);
    } catch (error) {
      console.error("Error saving project:", error);
      alert(error?.message || "Gagal menyimpan project.");
    } finally {
      setSaving(false);
    }
  }

  if (!isAdmin) {
    return (
      <section className="portfolio-section project-page-shell">
        <div className="portfolio-container">
          <div className="project-admin-panel">
            <div className="project-admin-header">
              <h3>Akses Ditolak</h3>
              <p>Halaman ini hanya untuk admin.</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="portfolio-section project-page-shell">
      <div className="portfolio-container">
        <div className={`project-admin-panel project-editor-panel ${isEditMode ? "edit-mode" : "add-mode"}`}>
          <div className="project-admin-header project-editor-header">
            <div>
              <span className="section-kicker">Project Editor</span>
              <h3>{isEditMode ? "Edit Project" : "Add Project"}</h3>
            </div>

            <div className="project-editor-actions">
              <button
                type="button"
                className="btn-futuristic-secondary"
                onClick={() => navigateToProjectSection(navigate)}
              >
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Back</span>
              </button>
              {isEditMode && currentProject && (
                <button
                  type="button"
                  className="btn-admin-delete"
                  onClick={() => setDeleteTarget(currentProject)}
                >
                  <Trash2 size={15} aria-hidden="true" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="project-editor-loading">
              <div className="project-loading-spinner" />
              <p>Memuat data project...</p>
            </div>
          ) : (
            <ProjectForm
              formData={formData}
              onChange={updateForm}
              onSubmit={handleSubmit}
              saving={saving}
              submitLabel={isEditMode ? "Save Changes" : "Add Project"}
              submitHint={
                isEditMode
                  ? `Sedang mengedit: ${currentProject?.nama ?? "-"}`
                  : "Form ini akan menambahkan project baru."
              }
              onBack={() => navigateToProjectSection(navigate)}
            />
          )}
        </div>
      </div>

      <DeleteConfirmModal
        project={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </section>
  );
}

export default function Project() {
  const [projects, setProjects] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const { role } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const hashTarget = location.hash.replace("#", "");

    if (isKnownSectionId(hashTarget)) {
      const timer = setTimeout(() => {
        scrollToSectionId(hashTarget, { behavior: "smooth" });
      }, 120);
      return () => clearTimeout(timer);
    }

    const rememberedTarget = consumeSectionTarget();
    if (rememberedTarget) {
      const timer = setTimeout(() => {
        scrollToSectionId(rememberedTarget, { behavior: "smooth" });
      }, 120);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [location.hash, location.pathname]);

  const isAdmin = role === "admin" && location.pathname.startsWith("/admin");

  useEffect(() => {
    let active = true;

    async function loadProjects() {
      try {
        const data = await fetchProjectsFromDb();
        if (active) setProjects(data);
      } catch (error) {
        console.error("Error fetching projects:", error);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProjects();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter]);

  const filteredProjects = useMemo(() => {
    if (activeFilter === "all") return projects;
    return projects.filter(
      (project) => (project.kategori ?? "landing-page") === activeFilter,
    );
  }, [activeFilter, projects]);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / itemsPerPage));
  const mobilePaginationPages = getMobilePaginationPages(currentPage, totalPages);

  const paginatedProjects = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProjects.slice(start, start + itemsPerPage);
  }, [filteredProjects, currentPage]);

  function goToPage(page) {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  }

  async function handleDelete(project) {
    const { error } = await supabase.from("Project").delete().eq("id", project.id);
    if (error) {
      console.error("Error deleting:", error);
      return;
    }
    setProjects((prev) => prev.filter((p) => p.id !== project.id));
    setDeleteTarget(null);
  }

  return (
    <>
      <DeleteConfirmModal
        project={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />

      <section id="project" className="portfolio-section section-shell" aria-labelledby="projects-title">
        <div className="portfolio-container">
          <div className="projects-top-bar">
            <div className="projects-heading-row">
              <Motion.div
                className="section-header-editorial projects-header"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="section-kicker">Selected Works</span>
                <h2 id="projects-title" className="section-headline">
                  Featured <span className="section-headline-accent">Projects</span>
                </h2>
                <p className="section-lead">
                  Kumpulan proyek yang dihasilkan dari pembelajaran dan eksplorasi saya di dunia
                  pengembangan web dan desain antarmuka.
                </p>
              </Motion.div>

              {isAdmin && (
                <Link
                  to="/project/add"
                  className="btn-futuristic-primary btn-add-project"
                  onClick={() => rememberSectionTarget("project")}
                >
                  <Plus size={15} aria-hidden="true" />
                  <span>Add Project</span>
                </Link>
              )}
            </div>

            <div className="projects-controls">
              <div className="card-filter" role="tablist" aria-label="Filter projects by category">
                {FILTERS.map((filter) => {
                  const isSelected = activeFilter === filter.value;
                  return (
                    <button
                      key={filter.value}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      className={`filter-btn ${isSelected ? "active" : ""}`}
                      onClick={() => setActiveFilter(filter.value)}
                    >
                      <span className="filter-btn-label">{filter.label}</span>
                      {isSelected && (
                        <Motion.span
                          layoutId="projectFilterUnderline"
                          className="filter-btn-underline"
                          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="project-loading-panel">
              <div className="project-loading-spinner" />
              <p className="project-empty">Loading projects...</p>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="project-empty-panel">
              <p className="project-empty">There are no projects in this category yet.</p>
            </div>
          ) : (
            <Motion.div
              key={`${activeFilter}-${currentPage}`}
              className="projects-uniform-grid"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              {paginatedProjects.map((project, index) => {
                const showPreview = hasLink(project.preview_url);
                const showGithub = hasLink(project.github_url);
                const statusMeta = getProjectStatusMeta(project.status);
                const tools = getProjectTools(project);
                const images = getProjectImages(project);
                const itemNumber = (currentPage - 1) * itemsPerPage + index + 1;

                return (
                  <Motion.article
                    key={project.id}
                    className="project-card"
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{
                      duration: 0.45,
                      delay: index * 0.05,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <button
                      type="button"
                      className="project-visual-trigger"
                      onClick={() => setSelectedProject(project)}
                      aria-label={`View details for ${project.nama}`}
                    >
                      <div className="project-thumb-wrap">
                        {images[0] ? (
                          <img
                            src={images[0]}
                            alt={project.nama}
                            className="project-image"
                            loading="lazy"
                          />
                        ) : (
                          <div className="project-placeholder">No Preview Image</div>
                        )}

                        {images.length > 1 && (
                          <span className="project-gallery-badge">
                            <Images size={12} aria-hidden="true" />
                            <span>{images.length}</span>
                          </span>
                        )}
                      </div>
                    </button>

                    <div className="project-card-body">
                      <div className="project-card-topline">
                        <span className="project-category-text">
                          {String(itemNumber).padStart(2, "0")} ·{" "}
                          {CATEGORY_LABELS[project.kategori] ?? "Web Project"}
                        </span>
                        <span className={`project-status-badge ${statusMeta.class}`}>
                          {statusMeta.text}
                        </span>
                      </div>

                      <h3 className="project-card-title">
                        <button
                          type="button"
                          className="project-title-trigger"
                          onClick={() => setSelectedProject(project)}
                        >
                          <span>{project.nama}</span>
                          <ArrowUpRight size={16} className="title-arrow" aria-hidden="true" />
                        </button>
                      </h3>

                      <p className="project-card-desc">{project.deskripsi}</p>

                      {tools.length > 0 && (
                        <div className="project-tech-stack">
                          {tools.slice(0, 3).map((tool, i) => (
                            <span key={i} className="project-tech-pill">
                              {tool}
                            </span>
                          ))}
                          {tools.length > 3 && (
                            <span className="project-tech-pill is-more">
                              +{tools.length - 3}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="project-card-footer">
                        <div className="project-link-actions">
                          {showPreview && (
                            <a
                              href={project.preview_url}
                              target="_blank"
                              rel="noreferrer"
                              className="project-btn project-btn-primary"
                            >
                              <ExternalLink size={13} aria-hidden="true" />
                              <span>Live</span>
                            </a>
                          )}

                          {showGithub && (
                            <a
                              href={project.github_url}
                              target="_blank"
                              rel="noreferrer"
                              className="project-btn project-btn-secondary"
                            >
                              <FolderGit2 size={13} aria-hidden="true" />
                              <span>GitHub</span>
                            </a>
                          )}

                          <button
                            type="button"
                            className="project-btn project-btn-ghost"
                            onClick={() => setSelectedProject(project)}
                          >
                            <span>Detail</span>
                          </button>
                        </div>

                        {isAdmin && (
                          <div className="project-admin-actions">
                            <Link
                              to={`/project/edit/${project.id}`}
                              className="btn-admin-icon"
                              onClick={() => rememberSectionTarget("project")}
                              aria-label={`Edit ${project.nama}`}
                              title="Edit project"
                            >
                              <Pencil size={13} />
                            </Link>
                            <button
                              type="button"
                              className="btn-admin-icon is-danger"
                              onClick={() => setDeleteTarget(project)}
                              aria-label={`Delete ${project.nama}`}
                              title="Delete project"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </Motion.article>
                );
              })}
            </Motion.div>
          )}

          <ProjectPagination
            currentPage={currentPage}
            totalPages={totalPages}
            mobilePages={mobilePaginationPages}
            onPageChange={goToPage}
            placement="bottom"
          />
        </div>
      </section>

      <ProjectDetailModal
        project={selectedProject}
        isAdmin={isAdmin}
        onClose={() => setSelectedProject(null)}
        onDeleted={(deletedId) => {
          setProjects((prev) => prev.filter((p) => p.id !== deletedId));
        }}
      />
    </>
  );
}

export function AddProjectPage() {
  return <ProjectEditorPage mode="add" />;
}

export function EditProjectPage() {
  return <ProjectEditorPage mode="edit" />;
}

export function DeleteProjectPage() {
  return <ProjectEditorPage mode="delete" />;
}

function DeleteConfirmModal({ project, onCancel, onConfirm }) {
  useEffect(() => {
    if (!project) return undefined;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, [project]);

  if (!project) return null;

  return (
    <div className="delete-modal-backdrop" onClick={onCancel}>
      <div
        className="delete-modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Delete project confirmation"
      >
        <button
          type="button"
          className="delete-close-btn"
          onClick={onCancel}
          aria-label="Close confirmation"
        >
          <X size={18} />
        </button>

        <div className="delete-modal-body">
          <h4>Delete Project</h4>
          <p>
            Yakin mau hapus project <strong>{project.nama}</strong>?
          </p>
          <span>Data yang dihapus tidak dapat dikembalikan.</span>
        </div>

        <div className="delete-modal-footer">
          <button type="button" className="btn-futuristic-secondary" onClick={onCancel}>
            Batal
          </button>
          <button
            type="button"
            className="btn-admin-delete-confirm"
            onClick={() => onConfirm(project)}
          >
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
}
