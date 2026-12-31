import * as React from "react"
import { AnimatePresence, motion, useInView } from "framer-motion"
import { BrainCircuit, Database, MonitorCheck, Radio, Workflow } from "lucide-react"
import { PIPELINE_STAGES } from "@/data/portfolio"
import { TechPill } from "@/components/ui/tech-icons"

function StageIcon({ id }: { id: string }) {
  if (id === "ingest") return <Radio size={18} />
  if (id === "store") return <Database size={18} />
  if (id === "reason") return <BrainCircuit size={18} />
  return <MonitorCheck size={18} />
}

/** Animated 4-stage AI & Data Engineering architecture blueprint with flowing signal pulses. */
export function ArchitectureFlow({
  onInspectSkill,
}: {
  onInspectSkill?: (skill: string) => void
}) {
  const panelRef = React.useRef<HTMLDivElement | null>(null)
  const inView = useInView(panelRef, { amount: 0.08 })
  const [activeId, setActiveId] = React.useState(PIPELINE_STAGES[0].id)
  const [paused, setPaused] = React.useState(false)

  React.useEffect(() => {
    if (paused || !inView) return
    const id = window.setInterval(() => {
      setActiveId((cur) => {
        const idx = PIPELINE_STAGES.findIndex((s) => s.id === cur)
        return PIPELINE_STAGES[(idx + 1) % PIPELINE_STAGES.length].id
      })
    }, 3000)
    return () => window.clearInterval(id)
  }, [paused, inView])

  return (
    <motion.div
      ref={panelRef}
      className="pb-arch-panel"
      style={{ position: "relative", overflow: "hidden" }}
      initial={{ opacity: 0, y: 26, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="pb-proj-accent-bar" style={{ background: "linear-gradient(90deg, var(--pb-c1), var(--pb-c2), var(--pb-c3))" }} aria-hidden="true" />
      <div className="pb-arch-head">
        <div className="pb-arch-title">
          <span className="pb-chip pb-chip-glow">
            <Workflow size={13} />
            End-to-End Blueprint
          </span>
          <h3>How I Architect AI &amp; Data Systems</h3>
        </div>
        <span className="pb-badge pb-badge-accent pb-live-pill">
          <i className="pb-live-beacon" aria-hidden="true" />
          <span className="pb-live-eq" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          Live telemetry flow
        </span>
      </div>

      <div className="pb-arch-grid">
        {PIPELINE_STAGES.map((stage, idx) => {
          const active = activeId === stage.id
          return (
            <React.Fragment key={stage.id}>
              <motion.div
                role="button"
                tabIndex={0}
                aria-pressed={active}
                className={"pb-arch-node" + (active ? " pb-arch-on" : "")}
                style={{ "--node-accent": stage.accent, cursor: "pointer" } as React.CSSProperties}
                onClick={() => setActiveId(stage.id)}
                onMouseEnter={() => setActiveId(stage.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    setActiveId(stage.id)
                  }
                }}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -4, scale: 1.01 }}
                whileTap={{ scale: 0.985 }}
              >
                {active && (
                  <>
                    <motion.span
                      layoutId="archTopBeam"
                      className="pb-proj-accent-bar"
                      style={{ background: `linear-gradient(90deg, ${stage.accent}, var(--pb-c2))` }}
                      transition={{ type: "spring", stiffness: 320, damping: 28 }}
                      aria-hidden="true"
                    />
                    <motion.span
                      layoutId="archActiveGlow"
                      className="pb-arch-glow-ring"
                      transition={{ type: "spring", stiffness: 320, damping: 28 }}
                      aria-hidden="true"
                    />
                  </>
                )}
                <div className="pb-arch-node-top">
                  <motion.span
                    className="pb-arch-ico"
                    animate={active ? { scale: [1, 1.1, 1] } : { scale: 1 }}
                    transition={{ duration: 1.6, repeat: active ? Infinity : 0, ease: "easeInOut" }}
                    style={{ color: stage.accent, background: stage.accent + "20", borderColor: stage.accent + "45" }}
                  >
                    <StageIcon id={stage.id} />
                  </motion.span>
                  <span className="pb-arch-step">{stage.step}</span>
                </div>
                <h4>{stage.title}</h4>
                <p>{stage.subtitle}</p>
                <div className="pb-skill-pills">
                  {stage.tools.map((t) => (
                    <TechPill key={t} name={t} accent={stage.accent} onClick={onInspectSkill} />
                  ))}
                </div>
              </motion.div>

              {idx < PIPELINE_STAGES.length - 1 && (
                <div className="pb-arch-link" aria-hidden="true">
                  <svg viewBox="0 0 40 16" fill="none">
                    <line x1="0" y1="8" x2="40" y2="8" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" strokeDasharray="3 3">
                      <animate attributeName="stroke-dashoffset" from="12" to="0" dur="1s" repeatCount="indefinite" />
                    </line>
                    <circle cy="8" r="3" fill={stage.accent}>
                      <animate attributeName="cx" values="2;38" dur="1.6s" begin={`${idx * 0.35}s`} repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.2;1;0.2" dur="1.6s" begin={`${idx * 0.35}s`} repeatCount="indefinite" />
                    </circle>
                    <circle cy="8" r="2.2" fill="#f43f8e">
                      <animate attributeName="cx" values="2;38" dur="1.6s" begin={`${idx * 0.35 + 0.8}s`} repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.15;0.95;0.15" dur="1.6s" begin={`${idx * 0.35 + 0.8}s`} repeatCount="indefinite" />
                    </circle>
                  </svg>
                </div>
              )}
            </React.Fragment>
          )
        })}
      </div>

      <AnimatePresence mode="wait">
        {(() => {
          const activeStage = PIPELINE_STAGES.find((s) => s.id === activeId) ?? PIPELINE_STAGES[0]
          return (
            <motion.div
              key={activeStage.id}
              className="pb-arch-status"
              style={{ "--node-accent": activeStage.accent } as React.CSSProperties}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              <div className="pb-arch-status-wrap">
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
                  <span className="pb-arch-status-tag" style={{ color: activeStage.accent, borderColor: activeStage.accent + "45", background: activeStage.accent + "18" }}>
                    Stage {activeStage.step} · {activeStage.title}
                  </span>
                  <span className="pb-arch-status-detail">
                    {activeStage.subtitle} — powered by <strong>{activeStage.tools.join(", ")}</strong>
                  </span>
                </div>
                <span className="pb-arch-applied">
                  Applied in: {activeStage.id === "ingest" || activeStage.id === "store" ? "Sify ETL & Cashly" : activeStage.id === "reason" ? "Cognify & Medical AI" : "Power BI & Superset"}
                </span>
              </div>
            </motion.div>
          )
        })()}
      </AnimatePresence>
    </motion.div>
  )
}
