import {
  Activity,
  Atom,
  Award,
  Binary,
  Bot,
  Boxes,
  Braces,
  BrainCircuit,
  Calculator,
  ChartBar,
  CheckCheck,
  Cloud,
  Code2,
  Cpu,
  Database,
  FileSpreadsheet,
  Flame,
  GitBranch,
  GitMerge,
  Layers,
  LineChart,
  Network,
  RefreshCw,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Workflow,
  Zap,
} from "lucide-react"

type IconMeta = {
  color: string
  render: () => JSX.Element
}

function PySvg() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M11.9 2C7.8 2 8.1 3.8 8.1 3.8v1.9h4v.6H6.5S4 6 4 9.8s2.2 3.7 2.2 3.7h1.3v-1.8s-.1-2.2 2.2-2.2h3.8s2.1 0 2.1-2V4.1S16 2 11.9 2Zm-2 1.2a.7.7 0 1 1 0 1.4.7.7 0 0 1 0-1.4Z" fill="#38bdf8" />
      <path d="M12.1 22c4.1 0 3.8-1.8 3.8-1.8v-1.9h-4v-.6h5.6s2.5.3 2.5-3.5-2.2-3.7-2.2-3.7h-1.3v1.8s.1 2.2-2.2 2.2h-3.8s-2.1 0-2.1 2v3.4S8 22 12.1 22Zm2-1.2a.7.7 0 1 1 0-1.4.7.7 0 0 1 0 1.4Z" fill="#facc15" />
    </svg>
  )
}

function ReactSvg() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="2.1" fill="#38bdf8" />
      <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#38bdf8" strokeWidth="1.4" />
      <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#38bdf8" strokeWidth="1.4" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#38bdf8" strokeWidth="1.4" transform="rotate(120 12 12)" />
    </svg>
  )
}

function NodeSvg() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2.2 20.5 7v10L12 21.8 3.5 17V7L12 2.2Z" stroke="#34d399" strokeWidth="1.8" fill="#34d39922" />
      <circle cx="12" cy="12" r="2.4" fill="#34d399" />
    </svg>
  )
}

function SupabaseSvg() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M13.3 21.2c-.5.6-1.5.3-1.5-.5v-7.5h7.6c1 0 1.5 1.1.9 1.9l-7 6.1Z" fill="#34d399" />
      <path d="M10.7 2.8c.5-.6 1.5-.3 1.5.5v7.5H4.6c-1 0-1.5-1.1-.9-1.9l7-6.1Z" fill="#10b981" />
    </svg>
  )
}

function PowerBiSvg() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="12" width="4" height="8" rx="1" fill="#eab308" />
      <rect x="10" y="8" width="4" height="12" rx="1" fill="#facc15" />
      <rect x="16" y="4" width="4" height="16" rx="1" fill="#fde047" />
    </svg>
  )
}

const TECH_MAP: Record<string, IconMeta> = {
  python: { color: "#38bdf8", render: () => <PySvg /> },
  javascript: { color: "#facc15", render: () => <Braces size={12} /> },
  sql: { color: "#38bdf8", render: () => <Database size={12} /> },
  java: { color: "#fb923c", render: () => <Code2 size={12} /> },
  "react (vite)": { color: "#38bdf8", render: () => <ReactSvg /> },
  react: { color: "#38bdf8", render: () => <ReactSvg /> },
  "node.js": { color: "#34d399", render: () => <NodeSvg /> },
  "express.js": { color: "#a3e635", render: () => <Server size={12} /> },
  express: { color: "#a3e635", render: () => <Server size={12} /> },
  "rest apis": { color: "#22d3ee", render: () => <Network size={12} /> },
  "backend integration": { color: "#38bdf8", render: () => <Layers size={12} /> },
  supabase: { color: "#34d399", render: () => <SupabaseSvg /> },
  postgresql: { color: "#60a5fa", render: () => <Database size={12} /> },
  "database design": { color: "#fb923c", render: () => <Database size={12} /> },
  "schema design": { color: "#fb923c", render: () => <Boxes size={12} /> },
  "er modeling": { color: "#f59e0b", render: () => <GitBranch size={12} /> },
  langchain: { color: "#a855f7", render: () => <Sparkles size={12} /> },
  "generative ai": { color: "#c084fc", render: () => <Sparkles size={12} /> },
  "llm applications": { color: "#a855f7", render: () => <Bot size={12} /> },
  "ai agents": { color: "#f43f8e", render: () => <BrainCircuit size={12} /> },
  "ai recommender": { color: "#f43f8e", render: () => <Sparkles size={12} /> },
  "prompt engineering": { color: "#e879f9", render: () => <Terminal size={12} /> },
  chatgpt: { color: "#34d399", render: () => <Bot size={12} /> },
  claude: { color: "#fb923c", render: () => <Sparkles size={12} /> },
  gemini: { color: "#38bdf8", render: () => <Sparkles size={12} /> },
  "power bi": { color: "#facc15", render: () => <PowerBiSvg /> },
  "apache superset": { color: "#22d3ee", render: () => <ChartBar size={12} /> },
  airflow: { color: "#34d399", render: () => <Workflow size={12} /> },
  "apache airflow": { color: "#34d399", render: () => <Workflow size={12} /> },
  airbyte: { color: "#a855f7", render: () => <Cloud size={12} /> },
  n8n: { color: "#f43f5e", render: () => <Workflow size={12} /> },
  make: { color: "#c084fc", render: () => <Workflow size={12} /> },
  zapier: { color: "#fb923c", render: () => <Zap size={12} /> },
  "etl pipelines": { color: "#22d3ee", render: () => <Workflow size={12} /> },
  "etl automation": { color: "#34d399", render: () => <Workflow size={12} /> },
  "api automation": { color: "#38bdf8", render: () => <Zap size={12} /> },
  tensorflow: { color: "#fb923c", render: () => <Flame size={12} /> },
  "scikit-learn": { color: "#f59e0b", render: () => <BrainCircuit size={12} /> },
  nltk: { color: "#34d399", render: () => <Bot size={12} /> },
  flask: { color: "#94a3b8", render: () => <Server size={12} /> },
  plotly: { color: "#38bdf8", render: () => <LineChart size={12} /> },
  dash: { color: "#22d3ee", render: () => <Activity size={12} /> },
  pandas: { color: "#818cf8", render: () => <FileSpreadsheet size={12} /> },
  numpy: { color: "#38bdf8", render: () => <Cpu size={12} /> },
  dax: { color: "#facc15", render: () => <ChartBar size={12} /> },
  "power query": { color: "#facc15", render: () => <Database size={12} /> },
  excel: { color: "#34d399", render: () => <FileSpreadsheet size={12} /> },
  "random forest": { color: "#a855f7", render: () => <BrainCircuit size={12} /> },
  "isolation forest": { color: "#f43f8e", render: () => <Activity size={12} /> },
  "explainable ai": { color: "#22d3ee", render: () => <Sparkles size={12} /> },
  "data visualization": { color: "#22d3ee", render: () => <LineChart size={12} /> },
  "data modeling": { color: "#a855f7", render: () => <Boxes size={12} /> },
  "data pipelines": { color: "#22d3ee", render: () => <Workflow size={12} /> },
  "data integration": { color: "#38bdf8", render: () => <GitMerge size={12} /> },
  "data transformation": { color: "#a855f7", render: () => <RefreshCw size={12} /> },
  "data validation": { color: "#34d399", render: () => <CheckCheck size={12} /> },
  "machine learning": { color: "#a855f7", render: () => <BrainCircuit size={12} /> },
  "deep learning": { color: "#f43f8e", render: () => <Cpu size={12} /> },
  "computer vision": { color: "#22d3ee", render: () => <Cpu size={12} /> },
  nlp: { color: "#34d399", render: () => <Bot size={12} /> },
  "computer science (98%)": { color: "#22d3ee", render: () => <Binary size={12} /> },
  "physics (95%)": { color: "#a855f7", render: () => <Atom size={12} /> },
  mathematics: { color: "#34d399", render: () => <Calculator size={12} /> },
  "dsa (1,100+)": { color: "#22d3ee", render: () => <Binary size={12} /> },
  "system design": { color: "#a855f7", render: () => <Network size={12} /> },
  "power bi analyst": { color: "#facc15", render: () => <ShieldCheck size={12} /> },
  "fabric analytics": { color: "#38bdf8", render: () => <Award size={12} /> },
  "fabric data eng": { color: "#34d399", render: () => <Award size={12} /> },
  "sql ai dev": { color: "#f43f8e", render: () => <ShieldCheck size={12} /> },
}

export function getTechMeta(name: string, accent?: string) {
  const meta = TECH_MAP[name.toLowerCase()]
  const color = meta?.color ?? accent ?? "var(--pb-c1)"
  return {
    color,
    icon: meta ? meta.render() : <Code2 size={12} />,
  }
}

export function TechPill({
  name,
  accent,
  onClick,
  title,
}: {
  name: string
  accent?: string
  onClick?: (name: string) => void
  title?: string
}) {
  const { color, icon } = getTechMeta(name, accent)
  const borderColor = color.startsWith("var") ? "rgba(255,255,255,0.14)" : color + "38"

  if (onClick) {
    return (
      <button
        type="button"
        className="pb-skill-pill pb-tech-pill pb-tech-btn"
        style={{ borderColor }}
        title={title ?? `Explore ${name} in Skill Ecosystem`}
        onClick={(e) => {
          e.stopPropagation()
          onClick(name)
        }}
      >
        <span className="pb-tech-ico" style={{ color }}>
          {icon}
        </span>
        <span>{name}</span>
      </button>
    )
  }

  return (
    <span className="pb-skill-pill pb-tech-pill" style={{ borderColor }}>
      <span className="pb-tech-ico" style={{ color }}>
        {icon}
      </span>
      <span>{name}</span>
    </span>
  )
}
