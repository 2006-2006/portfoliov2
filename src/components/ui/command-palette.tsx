import * as React from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Code2,
  Command,
  Copy,
  ExternalLink,
  FileText,
  GraduationCap,
  Layers,
  Mail,
  Rocket,
  Search,
  Sparkles,
  X,
} from "lucide-react"
import { PROFILE, PROJECTS, type ProjectItem } from "@/data/portfolio"
import { TechPill } from "@/components/ui/tech-icons"

export type PaletteAction = {
  id: string
  group: "Navigate" | "Projects" | "Connect"
  title: string
  subtitle: string
  icon: React.ReactNode
  run: () => void
}

type CommandPaletteProps = {
  open: boolean
  onClose: () => void
  onJumpStage: (u: number) => void
  onJumpId: (id: string) => void
  onInspectProject: (project: ProjectItem) => void
  onCopyEmail: () => void
}

export function CommandPalette({
  open,
  onClose,
  onJumpStage,
  onJumpId,
  onInspectProject,
  onCopyEmail,
}: CommandPaletteProps) {
  const [query, setQuery] = React.useState("")
  const [cursor, setCursor] = React.useState(0)
  const inputRef = React.useRef<HTMLInputElement | null>(null)

  const actions = React.useMemo<PaletteAction[]>(() => {
    const nav: PaletteAction[] = [
      { id: "nav-hero", group: "Navigate", title: "Hero & 3D Bust", subtitle: "Top of portfolio", icon: <Sparkles size={15} />, run: () => onJumpStage(0) },
      { id: "nav-work", group: "Navigate", title: "Work Showcase", subtitle: "Framed engineering & ETL impact", icon: <Layers size={15} />, run: () => onJumpStage(1.95) },
      { id: "nav-about", group: "Navigate", title: "About Me & Microsoft Certs", subtitle: "Background, focus areas & 4x MS certs", icon: <GraduationCap size={15} />, run: () => onJumpStage(3.88) },
      { id: "nav-arsenal", group: "Navigate", title: "Technical Arsenal", subtitle: "44+ tools across 7 engineering domains", icon: <Code2 size={15} />, run: () => onJumpStage(7.05) },
      { id: "nav-projects", group: "Navigate", title: "Featured Projects", subtitle: "All 6 AI, ML & data builds", icon: <Rocket size={15} />, run: () => onJumpId("projects") },
      { id: "nav-eco", group: "Navigate", title: "Skill & Stack Ecosystem", subtitle: "Interactive 44+ tool knowledge graph", icon: <Code2 size={15} />, run: () => onJumpId("ecosystem") },
      { id: "nav-exp", group: "Navigate", title: "Telemetry Lab & Experience", subtitle: "Sify benchmarks, Radar & education", icon: <Briefcase size={15} />, run: () => onJumpId("experience") },
      { id: "nav-contact", group: "Navigate", title: "Contact & Direct Message", subtitle: PROFILE.email, icon: <Mail size={15} />, run: () => onJumpId("contact") },
    ]
    const proj: PaletteAction[] = PROJECTS.map((p) => ({
      id: "proj-" + p.id,
      group: "Projects",
      title: p.title,
      subtitle: `${p.metric} · ${p.stack.slice(0, 3).join(", ")}`,
      icon: <Rocket size={15} />,
      run: () => onInspectProject(p),
    }))
    const connect: PaletteAction[] = [
      { id: "act-copy", group: "Connect", title: "Copy Email Address", subtitle: PROFILE.email, icon: <Copy size={15} />, run: onCopyEmail },
      { id: "act-resume", group: "Connect", title: "Open Resume PDF", subtitle: "Google Drive", icon: <FileText size={15} />, run: () => window.open(PROFILE.resumeUrl, "_blank", "noreferrer") },
      { id: "act-certs", group: "Connect", title: "View 4x Microsoft Certifications", subtitle: "Credentials folder", icon: <Award size={15} />, run: () => window.open(PROFILE.certificationsUrl, "_blank", "noreferrer") },
      { id: "act-gh", group: "Connect", title: "Open GitHub Profile", subtitle: "github.com/2006-2006", icon: <ExternalLink size={15} />, run: () => window.open(PROFILE.github, "_blank", "noreferrer") },
      { id: "act-li", group: "Connect", title: "Open LinkedIn Profile", subtitle: "Yogeshwaran V", icon: <ExternalLink size={15} />, run: () => window.open(PROFILE.linkedin, "_blank", "noreferrer") },
    ]
    return [...nav, ...proj, ...connect]
  }, [onCopyEmail, onInspectProject, onJumpId, onJumpStage])

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return actions
    return actions.filter((a) => a.title.toLowerCase().includes(q) || a.subtitle.toLowerCase().includes(q) || a.group.toLowerCase().includes(q))
  }, [actions, query])

  React.useEffect(() => {
    setCursor(0)
  }, [query, open])

  React.useEffect(() => {
    if (!open) return
    setQuery("")
    const t = window.setTimeout(() => inputRef.current?.focus(), 40)
    return () => window.clearTimeout(t)
  }, [open])

  const stateRef = React.useRef({ cursor, filtered, onClose })
  stateRef.current = { cursor, filtered, onClose }

  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      const { cursor: cNow, filtered: fNow, onClose: closeNow } = stateRef.current
      if (e.key === "Escape") {
        closeNow()
      } else if (e.key === "ArrowDown") {
        e.preventDefault()
        setCursor((c) => (fNow.length ? (c + 1) % fNow.length : 0))
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setCursor((c) => (fNow.length ? (c - 1 + fNow.length) % fNow.length : 0))
      } else if (e.key === "Enter" && fNow[cNow]) {
        e.preventDefault()
        fNow[cNow].run()
        closeNow()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="pb-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            className="pb-cmd-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Quick command palette"
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pb-cmd-input-row">
              <Search size={16} />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search projects, sections, resume, certs..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search commands"
              />
              <button type="button" className="pb-cmd-esc" onClick={onClose}>
                ESC
              </button>
            </div>

            <div className="pb-cmd-list">
              {filtered.length === 0 ? (
                <div className="pb-cmd-empty">No matches for &ldquo;{query}&rdquo;</div>
              ) : (
                filtered.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    className={"pb-cmd-item" + (idx === cursor ? " pb-cmd-active" : "")}
                    onMouseEnter={() => setCursor(idx)}
                    onClick={() => {
                      item.run()
                      onClose()
                    }}
                  >
                    <span className="pb-cmd-ico">{item.icon}</span>
                    <div className="pb-cmd-text">
                      <strong>{item.title}</strong>
                      <small>{item.subtitle}</small>
                    </div>
                    <span className="pb-cmd-group">{item.group}</span>
                    <ArrowRight size={14} className="pb-cmd-go" />
                  </button>
                ))
              )}
            </div>

            <div className="pb-cmd-foot">
              <span>
                <Command size={12} /> Use ↑ ↓ to navigate · Enter to open
              </span>
              <span>Yogeshwaran V · Portfolio</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function ProjectModal({
  project,
  onClose,
  onSelectProject,
  onInspectSkill,
}: {
  project: ProjectItem | null
  onClose: () => void
  onSelectProject?: (p: ProjectItem) => void
  onInspectSkill?: (skill: string) => void
}) {
  const currentIdx = project ? PROJECTS.findIndex((p) => p.id === project.id) : -1
  const prevProject = currentIdx >= 0 ? PROJECTS[(currentIdx - 1 + PROJECTS.length) % PROJECTS.length] : null
  const nextProject = currentIdx >= 0 ? PROJECTS[(currentIdx + 1) % PROJECTS.length] : null

  React.useEffect(() => {
    if (!project) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (onSelectProject && e.key === "ArrowLeft" && prevProject) {
        e.preventDefault()
        onSelectProject(prevProject)
      }
      if (onSelectProject && e.key === "ArrowRight" && nextProject) {
        e.preventDefault()
        onSelectProject(nextProject)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [nextProject, onClose, onSelectProject, prevProject, project])

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="pb-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            className="pb-detail-modal"
            role="dialog"
            aria-modal="true"
            aria-label={project.title + " details"}
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pb-proj-accent-bar" style={{ background: `linear-gradient(90deg, ${project.accent}, var(--pb-c2))` }} />
            <div className="pb-detail-head">
              <div>
                <div className="pb-proj-cats" style={{ justifyContent: "flex-start", marginBottom: "10px" }}>
                  <span className="pb-proj-num" style={{ color: project.accent }}>
                    0{currentIdx + 1} / 0{PROJECTS.length}
                  </span>
                  <span className="pb-badge" style={{ color: project.accent, borderColor: project.accent + "55", borderWidth: "1px", borderStyle: "solid" }}>
                    {project.metric}
                  </span>
                  {project.categories.map((c) => (
                    <span key={c} className="pb-badge">
                      {c}
                    </span>
                  ))}
                </div>
                <h3>{project.title}</h3>
              </div>
              <button type="button" className="pb-detail-close" onClick={onClose} aria-label="Close project details">
                <X size={16} />
              </button>
            </div>

            <p className="pb-proj-desc">{project.summary}</p>

            <div className="pb-detail-block">
              <h4>System Architecture Flow</h4>
              <div className="pb-modal-arch">
                {project.architecture.map((node, idx) => (
                  <motion.div
                    key={node.step}
                    className="pb-modal-node"
                    style={{ borderColor: project.accent + "38" }}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.32, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{ y: -2 }}
                  >
                    <span style={{ color: project.accent }}>{node.step}</span>
                    <strong>{node.label}</strong>
                    <small>{node.detail}</small>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="pb-detail-block">
              <h4>Key Engineering Highlights</h4>
              <ul className="pb-proj-feats">
                {project.features.map((feat, fi) => (
                  <motion.li
                    key={feat}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 + fi * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <CheckCircle2 size={14} style={{ color: project.accent }} />
                    <span>{feat}</span>
                  </motion.li>
                ))}
              </ul>
            </div>

            <div className="pb-detail-block">
              <h4>Tech Stack</h4>
              <div className="pb-skill-pills">
                {project.stack.map((tech, ti) => (
                  <motion.div
                    key={tech}
                    initial={{ opacity: 0, scale: 0.88 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.24, delay: 0.16 + ti * 0.03 }}
                  >
                    <TechPill
                      name={tech}
                      accent={project.accent}
                      onClick={
                        onInspectSkill
                          ? (skill) => {
                              onClose()
                              onInspectSkill(skill)
                            }
                          : undefined
                      }
                    />
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="pb-proj-links">
              {project.codeUrl && (
                <a className="pb-btn-ghost" href={project.codeUrl} target="_blank" rel="noreferrer">
                  <ExternalLink size={14} />
                  View Source Code
                </a>
              )}
              {project.demoUrl && (
                <a className="pb-btn-glow" href={project.demoUrl} target="_blank" rel="noreferrer">
                  <ExternalLink size={14} />
                  Open Live Demo
                </a>
              )}
              {onSelectProject && prevProject && nextProject && (
                <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", marginLeft: "auto" }}>
                  <span className="pb-modal-kbd-hint">← / → switch</span>
                  <button
                    type="button"
                    className="pb-btn-ghost"
                    onClick={() => onSelectProject(prevProject)}
                    aria-label={`Previous project: ${prevProject.title}`}
                  >
                    <ArrowLeft size={14} />
                    Prev
                  </button>
                  <button
                    type="button"
                    className="pb-btn-ghost"
                    onClick={() => onSelectProject(nextProject)}
                    aria-label={`Next project: ${nextProject.title}`}
                  >
                    Next
                    <ArrowRight size={14} />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
