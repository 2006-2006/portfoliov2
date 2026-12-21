import * as React from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowUpRight,
  Award,
  Code2,
  Cpu,
  Database,
  Layers,
  LineChart,
  Network,
  Server,
  Sparkles,
  Workflow,
  X,
} from "lucide-react"
import { ECOSYSTEM_CATEGORIES, JOURNEY, PROJECTS, type ProjectItem } from "@/data/portfolio"
import { TechPill } from "@/components/ui/tech-icons"
import { SpotlightCard } from "@/components/ui/motion-primitives"

function DomainIcon({ id }: { id: string }) {
  if (id === "genai") return <Sparkles size={16} />
  if (id === "data-eng") return <Layers size={16} />
  if (id === "automation") return <Workflow size={16} />
  if (id === "backend") return <Server size={16} />
  if (id === "databases") return <Database size={16} />
  if (id === "programming") return <Code2 size={16} />
  if (id === "credentials") return <Award size={16} />
  return <LineChart size={16} />
}

const SKILL_ALIASES: Record<string, string[]> = {
  "dsa (1,100+)": ["1,100+", "coding problems"],
  "system design": ["relational schemas", "architecture", "rest"],
  "power bi analyst": ["power bi"],
  "fabric analytics": ["analytics", "superset", "power bi"],
  "fabric data eng": ["etl", "data modeling", "data engineering"],
  "sql ai dev": ["sql"],
  "database design": ["relational schemas", "supabase", "data modeling"],
  "schema design": ["relational schemas", "supabase", "data modeling"],
  "er modeling": ["relational modeling", "relational schemas", "data modeling"],
  "etl automation": ["etl pipelines", "etl"],
  "api automation": ["rest", "api", "automated"],
  "rest apis": ["restful", "express", "api"],
  "backend integration": ["node.js", "express", "supabase"],
  "generative ai": ["llm", "multi-agent", "langchain", "ai-powered"],
  "llm applications": ["llm", "langchain", "nlp"],
  "ai agents": ["multi-agent", "autonomous"],
  "prompt engineering": ["langchain", "llm"],
  "data pipelines": ["etl", "airflow", "airbyte"],
  "data integration": ["airbyte", "etl"],
  "data transformation": ["etl", "power query", "pandas"],
  "data validation": ["cleaning", "schema", "etl"],
}

function matchesSkill(needle: string, haystack: string[], summary = ""): boolean {
  const n = needle.toLowerCase()
  const sum = summary.toLowerCase()
  const aliases = SKILL_ALIASES[n] ?? []
  if (sum.includes(n) || aliases.some((a) => sum.includes(a))) return true
  return haystack.some((h) => {
    const k = h.toLowerCase()
    return k === n || k.includes(n) || n.includes(k) || aliases.some((a) => k.includes(a))
  })
}

/** Interactive 7-domain technology matrix linking skills to live projects and experience. */
export function TechMatrix({
  onInspectProject,
}: {
  onInspectProject: (p: ProjectItem) => void
}) {
  const [selectedSkill, setSelectedSkill] = React.useState<string | null>("LangChain")

  const matchedProjects = React.useMemo(() => {
    if (!selectedSkill) return []
    return PROJECTS.filter((p) => matchesSkill(selectedSkill, [...p.stack, ...p.features], p.summary))
  }, [selectedSkill])

  const matchedJourney = React.useMemo(() => {
    if (!selectedSkill) return []
    return JOURNEY.filter((j) => matchesSkill(selectedSkill, [...j.tags, ...j.highlights], j.summary))
  }, [selectedSkill])

  return (
    <div className="pb-matrix-wrap" id="ecosystem">
      <motion.div
        className="pb-sec-head"
        initial={{ opacity: 0, y: 24, clipPath: "inset(0 0 18% 0)" }}
        whileInView={{ opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
      >
        <div>
          <span className="pb-chip pb-chip-glow">
            <Network size={13} />
            Interactive Knowledge Matrix · 44+ Tools
          </span>
          <h2 className="pb-sec-title">
            Skill &amp; Stack <span className="pb-grad-text">Ecosystem</span>
          </h2>
          <p className="pb-sec-sub">
            Select any technology below to inspect where I&apos;ve applied it across production builds and internships.
          </p>
        </div>
        <div className="pb-matrix-summary">
          {["8 Domains", "44+ Tools", "1,100+ DSA"].map((txt, idx) => (
            <motion.span
              key={txt}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              whileHover={{ y: -2, scale: 1.03 }}
            >
              {txt}
            </motion.span>
          ))}
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {selectedSkill && (
          <motion.div
            key={selectedSkill}
            className="pb-matrix-bar"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="pb-matrix-bar-left">
              <Cpu size={15} />
              <span>
                Applied <strong>{selectedSkill}</strong> in{" "}
                <em className="pb-matrix-count">
                  {matchedProjects.length + matchedJourney.length} {matchedProjects.length + matchedJourney.length === 1 ? "match" : "matches"}
                </em>
                :
              </span>
              {matchedProjects.length === 0 && matchedJourney.length === 0 ? (
                <span className="pb-matrix-none">Core engineering &amp; workflow automation stack</span>
              ) : (
                <div className="pb-matrix-matches">
                  {matchedProjects.map((p) => (
                    <motion.button
                      key={p.id}
                      type="button"
                      className="pb-matrix-match-btn"
                      onClick={() => onInspectProject(p)}
                      style={{ borderColor: p.accent + "55", color: p.accent }}
                      whileHover={{ scale: 1.05, y: -1 }}
                      whileTap={{ scale: 0.96 }}
                    >
                      {p.title} <ArrowUpRight size={12} />
                    </motion.button>
                  ))}
                  {matchedJourney.map((j) => (
                    <motion.a
                      key={j.id}
                      href="#experience"
                      className="pb-matrix-match-btn"
                      whileHover={{ scale: 1.05, y: -1 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={(e) => {
                        e.preventDefault()
                        document.getElementById("experience")?.scrollIntoView({ behavior: "smooth" })
                      }}
                    >
                      {j.org.split(" ")[0]} ({j.kind})
                    </motion.a>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              className="pb-matrix-clear"
              onClick={() => setSelectedSkill(null)}
              aria-label="Clear selected skill"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pb-matrix-grid">
        {ECOSYSTEM_CATEGORIES.map((cat, idx) => {
          const hasActiveSkill = !!selectedSkill && cat.skills.includes(selectedSkill)
          return (
          <SpotlightCard
            key={cat.id}
            as="div"
            className={"pb-matrix-card" + (hasActiveSkill ? " pb-mc-highlight" : "")}
            accent={cat.accent}
            delay={idx * 0.04}
          >
            <div
              className="pb-proj-accent-bar"
              style={{
                background: hasActiveSkill
                  ? `linear-gradient(90deg, ${cat.accent}, var(--pb-c1), var(--pb-c3), ${cat.accent})`
                  : `linear-gradient(90deg, ${cat.accent}, var(--pb-c2))`,
                backgroundSize: hasActiveSkill ? "220% auto" : undefined,
                animation: hasActiveSkill ? "pb-shimmer 3.2s linear infinite" : undefined,
              }}
            />
            <div className="pb-matrix-card-head">
              <span className="pb-proj-icon" style={{ background: cat.accent + "20", color: cat.accent, borderColor: cat.accent + "45" }}>
                <DomainIcon id={cat.id} />
              </span>
              <div>
                <h4>{cat.label}</h4>
                <small>Engineering Stack</small>
              </div>
              <span
                className="pb-matrix-badge"
                style={{ color: cat.accent, borderColor: cat.accent + "42", background: cat.accent + "14" }}
              >
                {cat.count} tools
              </span>
            </div>

            <div className="pb-skill-pills">
              {cat.skills.map((sk) => {
                const isSelected = selectedSkill === sk
                return (
                  <motion.button
                    key={sk}
                    type="button"
                    whileHover={{ scale: 1.05, y: -1 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: "spring", stiffness: 420, damping: 24 }}
                    className={"pb-matrix-skill-btn" + (isSelected ? " pb-ms-on" : "")}
                    onClick={() => setSelectedSkill(isSelected ? null : sk)}
                    aria-pressed={isSelected}
                  >
                    <TechPill name={sk} accent={cat.accent} />
                  </motion.button>
                )
              })}
            </div>
          </SpotlightCard>
          )
        })}
      </div>
    </div>
  )
}
