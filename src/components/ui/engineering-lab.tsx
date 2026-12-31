import * as React from "react"
import { AnimatePresence, motion, useInView } from "framer-motion"
import {
  Activity,
  Award,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Database,
  Gauge,
  Play,
  ShieldCheck,
  Sparkles,
  Workflow,
  Zap,
} from "lucide-react"
import { PROFILE } from "@/data/portfolio"
import { TechPill } from "@/components/ui/tech-icons"
import { AnimatedCounter } from "@/components/ui/motion-primitives"

type LabTab = "etl" | "agents" | "mastery"

const TRACE_STEPS = [
  { id: "ingest", label: "01 · Ingest & Clean", tool: "Airbyte + Python", ms: "140 ms", detail: "Validated structured financial & telemetry streams with zero null schema drift." },
  { id: "anomaly", label: "02 · Anomaly Detection", tool: "Isolation Forest", ms: "85 ms", detail: "Flagged threshold outliers and variance spikes across real-time windows." },
  { id: "forecast", label: "03 · Predictive Model", tool: "Random Forest + ARIMA", ms: "110 ms", detail: "Generated 30-day cash-flow and operational KPI projections with confidence bounds." },
  { id: "explain", label: "04 · Explainable Output", tool: "LangChain + XAI", ms: "210 ms", detail: "Synthesized natural-language insights and attribution scores for stakeholders." },
]

const FOCUS_PILLARS = [
  { label: "Python & ML", stack: "TensorFlow · scikit-learn · NLP", color: "#22d3ee", icon: "ml" },
  { label: "SQL & Data Eng", stack: "Airflow · Airbyte · Schemas", color: "#38bdf8", icon: "etl" },
  { label: "GenAI & LangChain", stack: "Agents · RAG · Prompt Eng", color: "#a855f7", icon: "ai" },
  { label: "APIs & Analytics", stack: "Node.js · PostgreSQL · Superset", color: "#f43f8e", icon: "api" },
]

const RADAR_AXES = [
  { label: "AI & GenAI", val: 0.9, focus: "LLMs & Agents" },
  { label: "Data Eng", val: 0.88, focus: "ETL & Airflow" },
  { label: "Automation", val: 0.85, focus: "n8n & Airbyte" },
  { label: "Backend", val: 0.86, focus: "Node & REST" },
  { label: "Databases", val: 0.84, focus: "SQL & Postgres" },
  { label: "Analytics", val: 0.87, focus: "Superset & BI" },
]

function CapabilityRadar() {
  const [hoveredAxis, setHoveredAxis] = React.useState<number | null>(null)
  const [selectedAxis, setSelectedAxis] = React.useState<number | null>(null)
  const activeAxis = hoveredAxis ?? selectedAxis
  const cx = 110
  const cy = 105
  const rMax = 72
  const n = RADAR_AXES.length

  const pointAt = (idx: number, ratio: number) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2
    return {
      x: cx + Math.cos(angle) * rMax * ratio,
      y: cy + Math.sin(angle) * rMax * ratio,
    }
  }

  const dataPts = RADAR_AXES.map((a, i) => pointAt(i, a.val))
  const polyPoints = dataPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")

  return (
    <div className="pb-radar-box">
      <div className="pb-radar-head">
        <span>6-Domain Capability Radar</span>
        <em>{activeAxis !== null ? `${RADAR_AXES[activeAxis].label} · ${RADAR_AXES[activeAxis].focus}` : "Tap or hover axis"}</em>
      </div>
      <svg viewBox="0 0 220 210" className="pb-radar-svg" aria-label="6-domain capability radar chart">
        <defs>
          <linearGradient id="radarFill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.38" />
            <stop offset="55%" stopColor="#a855f7" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#f43f8e" stopOpacity="0.3" />
          </linearGradient>
        </defs>

        {[0.33, 0.66, 1].map((ring) => {
          const pts = RADAR_AXES.map((_, i) => pointAt(i, ring))
            .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
            .join(" ")
          return <polygon key={ring} points={pts} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
        })}

        <circle cx={cx} cy={cy} r={rMax * 0.88} fill="none" stroke="rgba(34,211,238,0.22)" strokeWidth="1" strokeDasharray="4 8">
          <animateTransform attributeName="transform" type="rotate" from={`0 ${cx} ${cy}`} to={`360 ${cx} ${cy}`} dur="16s" repeatCount="indefinite" />
        </circle>
        <circle cx={cx} cy={cy} r="6" fill="none" stroke="#22d3ee" strokeWidth="1.2">
          <animate attributeName="r" values={`4;${rMax}`} dur="2.8s" repeatCount="indefinite" />
          <animate attributeName="stroke-opacity" values="0.65;0" dur="2.8s" repeatCount="indefinite" />
        </circle>
        <line x1={cx} y1={cy} x2={cx} y2={cy - rMax} stroke="rgba(34,211,238,0.42)" strokeWidth="1.4" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" from={`0 ${cx} ${cy}`} to={`360 ${cx} ${cy}`} dur="8s" repeatCount="indefinite" />
        </line>

        {RADAR_AXES.map((a, i) => {
          const edge = pointAt(i, 1)
          const lbl = pointAt(i, 1.24)
          return (
            <g key={a.label}>
              <line x1={cx} y1={cy} x2={edge.x} y2={edge.y} stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
              <text
                x={lbl.x}
                y={lbl.y + 3}
                textAnchor="middle"
                fill={activeAxis === i ? "#22d3ee" : "#a5a9c0"}
                fontSize="8.5"
                fontWeight={activeAxis === i ? "700" : "500"}
                style={{ cursor: "pointer" }}
                onClick={() => setSelectedAxis((prev) => (prev === i ? null : i))}
              >
                {a.label}
              </text>
            </g>
          )
        })}

        <motion.polygon
          points={polyPoints}
          fill="url(#radarFill)"
          stroke="#22d3ee"
          strokeWidth="1.8"
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: `${cx}px ${cy}px` }}
        />

        {dataPts.map((p, i) => (
          <motion.circle
            key={RADAR_AXES[i].label}
            cx={p.x}
            cy={p.y}
            r={activeAxis === i ? 5 : 3.4}
            fill={activeAxis === i ? "#f43f8e" : "#22d3ee"}
            stroke="#05060f"
            strokeWidth="1.2"
            animate={{ opacity: [0.78, 1, 0.78] }}
            transition={{ duration: 2.2, delay: i * 0.25, repeat: Infinity }}
            style={{ cursor: "pointer" }}
            onMouseEnter={() => setHoveredAxis(i)}
            onMouseLeave={() => setHoveredAxis(null)}
            onClick={() => setSelectedAxis((prev) => (prev === i ? null : i))}
          />
        ))}
      </svg>
      <div className="pb-radar-pills">
        {RADAR_AXES.map((a, i) => (
          <button
            key={a.label}
            type="button"
            className={"pb-radar-pill" + (activeAxis === i ? " pb-rp-on" : "")}
            aria-pressed={selectedAxis === i}
            onMouseEnter={() => setHoveredAxis(i)}
            onMouseLeave={() => setHoveredAxis(null)}
            onClick={() => setSelectedAxis((prev) => (prev === i ? null : i))}
          >
            <span>{a.label}</span>
            <em>{a.focus}</em>
          </button>
        ))}
      </div>
    </div>
  )
}

/** Interactive benchmark, multi-agent trace, and mastery radar telemetry lab. */
export function EngineeringLab({
  onInspectSkill,
}: {
  onInspectSkill?: (skill: string) => void
}) {
  const labRef = React.useRef<HTMLDivElement | null>(null)
  const inView = useInView(labRef, { amount: 0.08 })
  const [tab, setTab] = React.useState<LabTab>("etl")
  const [optimized, setOptimized] = React.useState(true)
  const [traceIdx, setTraceIdx] = React.useState(0)
  const [playing, setPlaying] = React.useState(true)

  React.useEffect(() => {
    if (tab !== "agents" || !playing || !inView) return
    const id = window.setInterval(() => {
      setTraceIdx((i) => (i + 1) % TRACE_STEPS.length)
    }, 1900)
    return () => window.clearInterval(id)
  }, [playing, tab, inView])

  return (
    <motion.div
      ref={labRef}
      className="pb-lab-panel"
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="pb-lab-head">
        <div>
          <span className="pb-chip pb-chip-glow">
            <Gauge size={13} />
            Interactive Telemetry Lab
          </span>
          <h3>Systems, Benchmarks &amp; Execution</h3>
        </div>

        <div className="pb-filter-bar" role="tablist" aria-label="Engineering lab views">
          {(
            [
              { id: "etl", label: "Sify ETL & SQL", icon: <Workflow size={14} /> },
              { id: "agents", label: "AI Agent Trace", icon: <BrainCircuit size={14} /> },
              { id: "mastery", label: "Radar & Certs", icon: <Award size={14} /> },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={"pb-filter-btn" + (tab === t.id ? " pb-on" : "")}
              onClick={() => setTab(t.id)}
            >
              {tab === t.id && (
                <motion.span
                  layoutId="labTabPill"
                  className="pb-filter-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span className="pb-filter-label">
                {t.icon}
                {t.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {tab === "etl" && (
          <motion.div
            key="etl"
            className="pb-lab-body pb-lab-etl"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24 }}
          >
            <div className="pb-lab-col">
              <div className="pb-lab-subhead">
                <span>
                  <Activity size={15} /> Sify Technologies Pipeline Optimization
                </span>
                <div className="pb-toggle-group" role="group" aria-label="Benchmark state">
                  <button type="button" className={!optimized ? "pb-tog-on" : ""} onClick={() => setOptimized(false)}>
                    Before
                  </button>
                  <button type="button" className={optimized ? "pb-tog-on" : ""} onClick={() => setOptimized(true)}>
                    After My Work
                  </button>
                </div>
              </div>

              <div className="pb-bench-list">
                {[
                  {
                    label: "Manual Data-Handling Effort",
                    val: optimized ? "~2 hrs/wk (-80%)" : "~12 hrs/wk",
                    pct: optimized ? 20 : 92,
                    colorA: optimized ? "#22d3ee" : "#f43f8e",
                    colorB: optimized ? "#34d399" : "#fb923c",
                  },
                  {
                    label: "SQL Telemetry Query Runtime",
                    val: optimized ? "55% baseline (-45%)" : "100% baseline",
                    pct: optimized ? 55 : 100,
                    colorA: optimized ? "#22d3ee" : "#f43f8e",
                    colorB: optimized ? "#a855f7" : "#fb923c",
                  },
                  {
                    label: "Automated Pipeline Coverage",
                    val: optimized ? "80% Automated" : "20% Automated",
                    pct: optimized ? 80 : 20,
                    colorA: "#a855f7",
                    colorB: "#22d3ee",
                  },
                ].map((metric) => {
                  const litCells = Math.round((metric.pct / 100) * 20)
                  return (
                    <div key={metric.label} className="pb-bench-row">
                      <div className="pb-bench-lbl">
                        <span>{metric.label}</span>
                        <strong>{metric.val}</strong>
                      </div>
                      <div className="pb-eq-track" role="img" aria-label={`${metric.label}: ${metric.val}`}>
                        {Array.from({ length: 20 }, (_, i) => {
                          const lit = i < litCells
                          const isHead = i === litCells - 1
                          return (
                            <span
                              key={i}
                              className="pb-eq-cell"
                              style={{
                                opacity: lit ? 1 : 0.22,
                                transform: `scaleY(${lit ? (isHead ? 1.25 : 1) : 0.65})`,
                                transitionDelay: `${i * 12}ms`,
                                background: lit
                                  ? `linear-gradient(180deg, ${isHead ? "#ffffff" : metric.colorA}, ${metric.colorB})`
                                  : "rgba(255,255,255,0.08)",
                                boxShadow: isHead ? `0 0 8px ${metric.colorA}` : "none",
                              }}
                            />
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="pb-lab-delta" style={{ borderColor: optimized ? "rgba(34,211,238,0.3)" : "rgba(244,63,94,0.32)", background: optimized ? "rgba(34,211,238,0.07)" : "rgba(244,63,94,0.07)" }}>
                <span style={{ color: optimized ? "#34d399" : "#fb7185" }}>
                  {optimized ? "Net gain: ~10 hrs/wk reclaimed & 45% faster queries" : "Baseline: ~12 hrs/wk manual ETL & unindexed reports"}
                </span>
              </div>
            </div>

            <div className="pb-lab-col pb-lab-cards-4">
              {(optimized
                ? [
                    { ico: <Workflow size={16} />, v: "80%", l: "ETL Pipelines Automated" },
                    { ico: <Zap size={16} />, v: "45%", l: "SQL Runtime Reduced" },
                    { ico: <Database size={16} />, v: "2 hrs/wk", l: "Manual Data Effort" },
                    { ico: <Activity size={16} />, v: "5", l: "Superset Dashboards" },
                  ]
                : [
                    { ico: <Workflow size={16} />, v: "20%", l: "Automated Coverage" },
                    { ico: <Zap size={16} />, v: "100%", l: "Baseline SQL Runtime" },
                    { ico: <Database size={16} />, v: "12 hrs/wk", l: "Manual Data Effort" },
                    { ico: <Activity size={16} />, v: "0", l: "Live BI Dashboards" },
                  ]
              ).map((kpi, idx) => (
                <motion.div
                  key={`${kpi.l}-${optimized ? "opt" : "raw"}`}
                  className="pb-lab-kpi"
                  initial={{ opacity: 0.4, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.32, delay: idx * 0.05 }}
                  whileHover={{ y: -3, scale: 1.02 }}
                >
                  {kpi.ico}
                  <strong>
                    <AnimatedCounter value={kpi.v} />
                  </strong>
                  <span>{kpi.l}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {tab === "agents" && (
          <motion.div
            key="agents"
            className="pb-lab-body pb-lab-agents"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24 }}
          >
            <div className="pb-lab-subhead">
              <span>
                <Sparkles size={15} /> Cognify &amp; Cashly Execution Pipeline
              </span>
              <div className="pb-trace-actions">
                <span className="pb-trace-total">545 ms E2E latency</span>
                <button type="button" className="pb-btn-ghost" onClick={() => setPlaying((p) => !p)}>
                  <Play size={12} />
                  {playing ? "Pause Trace" : "Auto-Play"}
                </button>
              </div>
            </div>

            <div className="pb-trace-grid">
              {TRACE_STEPS.map((st, idx) => {
                const active = traceIdx === idx
                return (
                  <motion.button
                    key={st.id}
                    type="button"
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.985 }}
                    className={"pb-trace-step" + (active ? " pb-trace-on" : "")}
                    onClick={() => {
                      setPlaying(false)
                      setTraceIdx(idx)
                    }}
                  >
                    {active && (
                      <motion.span
                        layoutId="traceActiveRing"
                        className="pb-trace-ring"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        aria-hidden="true"
                      />
                    )}
                    <div className="pb-trace-top">
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        {active && <span className="pb-live-beacon" aria-hidden="true" />}
                        {st.label}
                      </span>
                      <em>{st.ms}</em>
                    </div>
                    <strong>{st.tool}</strong>
                    <p>{st.detail}</p>
                  </motion.button>
                )
              })}
            </div>

            <div className="pb-trace-bar" aria-hidden="true">
              <motion.div
                className="pb-trace-bar-fill"
                animate={{ width: `${((traceIdx + 1) / TRACE_STEPS.length) * 100}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>

            <div className="pb-skill-pills">
              {["LangChain", "Python", "Node.js", "Random Forest", "Isolation Forest", "Explainable AI", "Supabase"].map((t) => (
                <TechPill key={t} name={t} onClick={onInspectSkill} />
              ))}
            </div>
          </motion.div>
        )}

        {tab === "mastery" && (
          <motion.div
            key="mastery"
            className="pb-lab-body pb-lab-mastery"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24 }}
          >
            <div className="pb-mastery-split">
              <CapabilityRadar />

              <div className="pb-mastery-right">
                <div className="pb-ring-grid">
                  {FOCUS_PILLARS.map((m, idx) => (
                    <motion.div
                      key={m.label}
                      className="pb-ring-card"
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.35, delay: idx * 0.06 }}
                      whileHover={{ y: -3 }}
                    >
                      <span
                        className="pb-ring-ico"
                        style={{ color: m.color, background: m.color + "1c", borderColor: m.color + "45" }}
                      >
                        {m.icon === "ml" ? (
                          <BrainCircuit size={16} />
                        ) : m.icon === "etl" ? (
                          <Database size={16} />
                        ) : m.icon === "ai" ? (
                          <Sparkles size={16} />
                        ) : (
                          <Workflow size={16} />
                        )}
                      </span>
                      <strong>{m.label}</strong>
                      <span>{m.stack}</span>
                    </motion.div>
                  ))}
                </div>

                <div className="pb-lab-cert-strip">
                  <div className="pb-lab-dsa-pill">
                    <Cpu size={16} />
                    <div>
                      <strong>1,100+ Coding Problems Solved</strong>
                      <span>Data Structures, Algorithms &amp; System Design</span>
                    </div>
                  </div>
                  <div className="pb-lab-verified">
                    <CheckCircle2 size={14} /> 7 Global Certifications Verified
                  </div>
                  <div className="pb-lab-cert-badges">
                    {PROFILE.certifications.map((c, idx) => (
                      <motion.a
                        key={c}
                        href={PROFILE.certificationsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="pb-cert-mini"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.28, delay: idx * 0.05 }}
                        whileHover={{ y: -2, scale: 1.03 }}
                      >
                        <ShieldCheck size={13} />
                        {c}
                      </motion.a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
