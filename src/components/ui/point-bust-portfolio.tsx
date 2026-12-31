"use client"

import * as React from "react"
import * as THREE from "three"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowUp,
  ArrowUpRight,
  Award,
  BarChart3,
  Bot,
  BrainCircuit,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Code2,
  Copy,
  Cpu,
  Database,
  ExternalLink,
  FileText,
  FolderGit2,
  Globe,
  GraduationCap,
  Layers,
  LineChart,
  Mail,
  MapPin,
  Maximize2,
  Network,
  PieChart,
  Rocket,
  Search,
  Send,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  TrendingUp,
  User,
  Users,
  Workflow,
  Zap,
} from "lucide-react"
import {
  JOURNEY,
  PROFILE,
  PROJECTS,
  SKILL_CATEGORIES,
  THEMES,
  type ProjectCategory,
  type ProjectItem,
} from "@/data/portfolio"
import { AnimatedCounter, CursorHalo, SpotlightCard } from "@/components/ui/motion-primitives"
import { getTechMeta, TechPill } from "@/components/ui/tech-icons"
import { ArchitectureFlow } from "@/components/ui/architecture-flow"
import { CommandPalette, ProjectModal } from "@/components/ui/command-palette"
import { EngineeringLab } from "@/components/ui/engineering-lab"
import { TechMatrix } from "@/components/ui/tech-matrix"
import { ContactForm } from "@/components/ui/contact-form"

const FALLBACK_BASE = "https://kedhar-components.pages.dev/point-bust-template/"

export type PointBustCard = { title: string; count: string; image: string; href?: string }

export type PointBustPortfolioProps = {
  height?: string
  headline?: string
  name?: string
  email?: string
  timeZone?: string
  points?: number
  projects?: [PointBustCard, PointBustCard]
  assetBase?: string
  className?: string
  style?: React.CSSProperties
}

const DEFAULT_CARDS: [PointBustCard, PointBustCard] = [
  { title: "Cashly AI", count: "Live", image: "cashly.svg", href: "https://cashlyai.vercel.app/" },
  { title: "Cognify XAI", count: "Agents", image: "cognify.svg", href: "https://github.com/2006-2006/cognify" },
]

const TYPED_LINES = [
  "Automated 80% of ETL pipelines with Python, Airflow & Airbyte.",
  "Reduced SQL telemetry runtime by 45% across 12 analytics reports.",
  "Shipped Cashly AI, Cognify Multi-Agent XAI & LangChain apps.",
]

const ETL_BARS = [4, 6, 5, 7, 8, 7, 9]

const useIso = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

// #region scenes
export const TRACK = 9

export function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x
}

export function seg(u: number, a: number, b: number): number {
  const t = clamp01((u - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export type SceneState = {
  heroOut: number
  pull: number
  cards: number[]
  title: number
  dolly: number
  memory: number
  burst: number
  build: number
}

export function scene(u: number): SceneState {
  const cards: number[] = []
  for (let i = 0; i < 7; i++) {
    cards.push(seg(u, 0.9 + i * 0.07, 1.38 + i * 0.07) * (1 - seg(u, 2.3 + i * 0.035, 2.8 + i * 0.035)))
  }
  return {
    heroOut: seg(u, 0.18, 0.7),
    pull: seg(u, 0.45, 1.15) * (1 - seg(u, 2.5, 3.1)),
    cards,
    title: seg(u, 0.85, 1.25) * (1 - seg(u, 2.25, 2.6)),
    dolly: seg(u, 2.65, 3.45),
    memory: clamp01((u - 3.05) / (5.6 - 3.05)),
    burst: clamp01((u - 5.35) / (6.3 - 5.35)),
    build: clamp01((u - 6.0) / (7.85 - 6.0)),
  }
}

export const ANCHORS = { work: 1.95, about: 3.88, arsenal: 7.05 } as const

export function bayer(x: number, y: number): number {
  const m = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
  return (m[(y & 3) * 4 + (x & 3)] + 0.5) / 16
}

export function headLines(text: string, narrow: boolean): string[] {
  if (!narrow) return [text.replace(/\n/g, " ")]
  if (text.includes("\n")) return text.split("\n")
  const mid = text.length / 2
  let best = -1
  for (let i = 0; i < text.length; i++) {
    if (text[i] === " " && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i
  }
  return best < 0 ? [text] : [text.slice(0, best), text.slice(best + 1)]
}

export function stride(masked: number, target: number): number {
  return Math.max(1, Math.sqrt(masked / Math.max(1, target)))
}

export function paneY(t: number, paneH: number, contentH: number, rest: boolean): number {
  const from = paneH * 0.92
  const settle = contentH <= paneH ? (paneH - contentH) / 2 : 12
  const end = contentH <= paneH ? settle : paneH - contentH
  const gone = -contentH - 24
  const ease = (x: number) => x * x * (3 - 2 * x)
  const inEnd = rest ? 0.45 : 0.32
  const readEnd = rest ? 1 : 0.72
  if (t <= inEnd) return from + (settle - from) * (1 - Math.pow(1 - t / inEnd, 3))
  if (t <= readEnd) return settle + (end - settle) * ease((t - inEnd) / (readEnd - inEnd))
  return end + (gone - end) * Math.pow((t - readEnd) / (1 - readEnd), 2)
}
// #endregion

type HeadPose = { x: number; y: number; z: number; yaw: number; far: number }

function poses(size: string, w = 1440, h = 900): { hero: HeadPose; left: HeadPose; right: HeadPose } {
  if (size === "s") {
    return {
      hero: { x: 0, y: -0.08, z: 9.6, yaw: 0, far: 1 },
      left: { x: 0, y: 1.06, z: 9.2, yaw: 0.24, far: 0.55 },
      right: { x: 0, y: 1.06, z: 9.2, yaw: -0.24, far: 0.55 },
    }
  }
  if (size === "m") {
    if (w < 920 && h > w) {
      return {
        hero: { x: 0, y: -0.22, z: 6.4, yaw: 0, far: 1 },
        left: { x: 0, y: 0.96, z: 7.4, yaw: 0.22, far: 0.5 },
        right: { x: 0, y: 0.96, z: 7.4, yaw: -0.22, far: 0.5 },
      }
    }
    return {
      hero: { x: 0, y: -0.26, z: 6.2, yaw: 0, far: 1 },
      left: { x: -0.84, y: -0.08, z: 5.1, yaw: 0.22, far: 0.45 },
      right: { x: 0.84, y: -0.08, z: 5.1, yaw: -0.22, far: 0.45 },
    }
  }
  return {
    hero: { x: 0, y: -0.3, z: 5.6, yaw: 0, far: 1 },
    left: { x: -0.88, y: -0.06, z: 4.55, yaw: 0.24, far: 0.45 },
    right: { x: 0.88, y: -0.06, z: 4.55, yaw: -0.24, far: 0.45 },
  }
}

const VERT =
  "uniform mat4 uA;uniform mat4 uB;uniform float uBurst;uniform float uDisperse;uniform float uIntro;uniform float uTime;uniform float uRipple;" +
  "uniform float uPulse;uniform vec2 uPulseOrigin;" +
  "uniform float uSize;uniform float uAspect;uniform vec2 uView;uniform vec2 uPtr;attribute vec3 aRand;attribute float aShade;" +
  "varying float vA;varying float vS;varying float vM;varying float vRim;varying float vY;" +
  "void main(){vec3 p=position;vec3 a=(uA*vec4(p,1.)).xyz;vec3 b=(uB*vec4(p,1.)).xyz;" +
  "float t=smoothstep(aRand.x*.42,.58+aRand.x*.42,uBurst);float k=sin(3.14159*t);" +
  "vec3 mid=mix(a,b,.5)+(aRand-.5)*vec3(3.6,2.6,2.4)+vec3(0.,.15,.45);" +
  "vec3 w=mix(mix(a,mid,t),mix(mid,b,t),t);" +
  "w+=vec3(sin(uTime*.8+aRand.y*40.),cos(uTime*.7+aRand.z*40.),0.)*.06*k;" +
  "w+=(aRand-.5)*vec3(2.2,1.8,2.6)*uDisperse;" +
  "w+=vec3(sin(uTime*1.2+aRand.z*25.),cos(uTime*1.1+aRand.x*25.),0.)*.08*uDisperse;" +
  "float intro=smoothstep(aRand.y*.55,.45+aRand.y*.55,uIntro);" +
  "w+=(aRand-.5)*vec3(1.6,1.6,3.)*(1.-intro);" +
  "vec4 mv=viewMatrix*vec4(w,1.);vec4 cp=projectionMatrix*mv;" +
  "vec2 nd=cp.xy/cp.w;vec2 dd=(nd-uPtr)*vec2(uAspect,1.);float d=length(dd);" +
  "float push=uRipple*exp(-d*d/.022)*(1.-k);float wave=1.+.48*sin(d*48.-uTime*7.0);" +
  "if(d>.0001){nd+=dd/d*vec2(1./uAspect,1.)*push*.045*wave;}" +
  "float pd=length((nd-uPulseOrigin)*vec2(uAspect,1.));" +
  "float ring=uPulse*exp(-pow((pd-(1.-uPulse)*1.15)*7.5,2.0));" +
  "if(pd>.0001){nd+=(nd-uPulseOrigin)/pd*vec2(1./uAspect,1.)*ring*.09;}" +
  "float pitch=uSize/-mv.z/.74;nd+=(aRand.zx-.5)*.14*clamp(k+uDisperse+push,0.,1.)*pitch/uView;" +
  "cp.xy=nd*cp.w;gl_Position=cp;" +
  "gl_PointSize=max(1.75,pitch*mix(1.36,1.18,smoothstep(1.5,2.8,pitch))*(1.-.42*k)*(1.+ring*.34));" +
  "vA=smoothstep(-1.,-.62,p.y)*intro*(1.-.4*k)*(1.-push*.3)*mix(.92,1.,smoothstep(1.5,2.4,pitch));" +
  "vS=aShade;vM=.5+.5*sin(uTime*.55+p.y*1.9+p.x*1.1);vRim=clamp(ring*1.4+(1.-aShade)*.16+k*.6+uDisperse*.5,0.,1.);vY=p.y;}"

const FRAG =
  "uniform vec3 uC1;uniform vec3 uC2;uniform vec3 uC3;uniform float uScan;uniform float uTime;" +
  "varying float vA;varying float vS;varying float vM;varying float vRim;varying float vY;" +
  "void main(){vec2 c=gl_PointCoord-.5;float r=dot(c,c);if(r>.25)discard;" +
  "float soft=1.-smoothstep(.14,.25,r);if(soft<.16)discard;" +
  "float core=smoothstep(.20,.02,r);" +
  "vec3 tint=mix(mix(uC1,uC2,vM),uC3,vRim*.25);" +
  "vec3 pearl=vec3(.94,.98,1.);" +
  "float faceMask=smoothstep(.15,.58,vS);" +
  "vec3 col=mix(tint,pearl,faceMask*.88);" +
  "float contour=1.-faceMask;" +
  "float holo=.5+.5*sin(uTime*1.5-vY*3.8);" +
  "col+=mix(uC1,uC3,holo)*contour*.24;" +
  "float tone=pow(clamp(vS,0.,1.),.82);" +
  "float lum=.10+1.08*clamp((tone-.07)*1.10,0.,1.)+core*.08;" +
  "float scanLine=uScan*exp(-pow((vY-sin(uTime*1.15)*.82)*14.0,2.0))*contour;" +
  "col=mix(col,uC1*1.25,scanLine*.22);" +
  "gl_FragColor=vec4(col*(lum+scanLine*.14),vA*soft);}"

type Cells = { cols: number; rows: number; on: Uint8Array }

// #region glyphs
const GLYPHS: Record<string, string> = {
  A: "..##../.#..#./.#..#./#....#/#....#/######/#....#/#....#/#....#/#....#",
  B: "#####./#....#/#....#/#....#/#####./#....#/#....#/#....#/#....#/#####.",
  C: ".####./#....#/#...../#...../#...../#...../#...../#...../#....#/.####.",
  D: "####../#...#./#....#/#....#/#....#/#....#/#....#/#....#/#...#./####..",
  E: "######/#...../#...../#...../#####./#...../#...../#...../#...../######",
  F: "######/#...../#...../#...../#####./#...../#...../#...../#...../#.....",
  G: ".####./#....#/#...../#...../#..###/#....#/#....#/#....#/#....#/.####.",
  H: "#....#/#....#/#....#/#....#/######/#....#/#....#/#....#/#....#/#....#",
  I: "#/#/#/#/#/#/#/#/#/#",
  J: ".....#/.....#/.....#/.....#/.....#/.....#/.....#/#....#/#....#/.####.",
  K: "#....#/#...#./#..#../#.#.../##..../##..../#.#.../#..#../#...#./#....#",
  L: "#...../#...../#...../#...../#...../#...../#...../#...../#...../######",
  M: "#....#/##..##/#.##.#/#.##.#/#....#/#....#/#....#/#....#/#....#/#....#",
  N: "#....#/##...#/##...#/#.#..#/#.#..#/#..#.#/#..#.#/#...##/#...##/#....#",
  O: ".####./#....#/#....#/#....#/#....#/#....#/#....#/#....#/#....#/.####.",
  P: "#####./#....#/#....#/#....#/#####./#...../#...../#...../#...../#.....",
  Q: ".####./#....#/#....#/#....#/#....#/#....#/#....#/#..#.#/#...#./.###.#",
  R: "#####./#....#/#....#/#....#/#####./#.#.../#..#../#...#./#....#/#....#",
  S: ".####./#....#/#...../#...../.####./.....#/.....#/.....#/#....#/.####.",
  T: "#####/..#../..#../..#../..#../..#../..#../..#../..#../..#..",
  U: "#....#/#....#/#....#/#....#/#....#/#....#/#....#/#....#/#....#/.####.",
  V: "#....#/#....#/#....#/#....#/#....#/.#..#./.#..#./.#..#./..##../..##..",
  W: "#....#/#....#/#....#/#....#/#....#/#.##.#/#.##.#/##..##/##..##/#....#",
  X: "#....#/#....#/.#..#./.#..#./..##../..##../.#..#./.#..#./#....#/#....#",
  Y: "#...#/#...#/.#.#./.#.#./..#../..#../..#../..#../..#../..#..",
  Z: "######/.....#/....#./....#./...#../..#.../.#..../.#..../#...../######",
  "0": ".####./#....#/#...##/#..#.#/#..#.#/#.#..#/#.#..#/##...#/#....#/.####.",
  "1": ".#./##./.#./.#./.#./.#./.#./.#./.#./###",
  "2": ".####./#....#/.....#/.....#/....#./...#../..#.../.#..../#...../######",
  "3": ".####./#....#/.....#/.....#/..###./.....#/.....#/.....#/#....#/.####.",
  "4": "....#./...##./..#.#./.#..#./#...#./######/....#./....#./....#./....#.",
  "5": "######/#...../#...../#####./.....#/.....#/.....#/.....#/#....#/.####.",
  "6": ".####./#...../#...../#####./#....#/#....#/#....#/#....#/#....#/.####.",
  "7": "######/.....#/....#./....#./...#../...#../..#.../..#.../..#.../..#...",
  "8": ".####./#....#/#....#/#....#/.####./#....#/#....#/#....#/#....#/.####.",
  "9": ".####./#....#/#....#/#....#/.####./.#####/.....#/.....#/.....#/.####.",
  ",": "../../../../../../../../.#/.#/#.",
  ".": "./././././././././#",
  "'": "#/#/#",
  "!": "#/#/#/#/#/#/#/./#/#",
  "?": ".####./#....#/.....#/....#./...#../..#.../..#.../....../..#.../..#...",
  "-": "..../..../..../..../..../####",
  "&": ".##.../#..#../#..#../.##.../.##..#/#..#.#/#...#./#...#./#..#.#/.##..#",
}

function layoutLine(text: string): Cells {
  const rows = 11
  const parts: string[][] = []
  for (const ch of text.toUpperCase()) parts.push(ch === " " ? ["..."] : (GLYPHS[ch] || "..").split("/"))
  const cols = Math.max(1, parts.reduce((n, g, i) => n + g[0].length + (i ? 2 : 0), 0))
  const on = new Uint8Array(cols * rows)
  let x0 = 0
  parts.forEach((g, i) => {
    if (i) x0 += 2
    g.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) if (row[x] === "#") on[y * cols + x0 + x] = 1
    })
    x0 += g[0].length
  })
  return { cols, rows, on }
}
// #endregion

function cell(i: number): number {
  const s = Math.sin(i * 12.9898) * 43758.5453
  return s - Math.floor(s)
}

const STAGE_SECTIONS = [
  { id: "work", label: "Work", note: "Cashly, Cognify & Sify ETL", u: ANCHORS.work, accent: "#22d3ee" },
  { id: "about", label: "About", note: "Focus areas & 4x MS certs", u: ANCHORS.about, accent: "#a855f7" },
  { id: "arsenal", label: "Arsenal", note: "44+ tools · 7 tech domains", u: ANCHORS.arsenal, accent: "#f43f8e" },
] as const

const PAGE_SECTIONS = [
  { id: "projects", label: "Projects", note: "All 6 AI, ML & data builds", accent: "#22d3ee" },
  { id: "ecosystem", label: "Skill Matrix", note: "44+ tool knowledge graph", accent: "#a855f7" },
  { id: "experience", label: "Experience", note: "Telemetry Lab, Sify & RMKCET", accent: "#34d399" },
] as const

function NavSectionIcon({ id, size = 13 }: { id: string; size?: number }) {
  if (id === "work") return <Layers size={size} />
  if (id === "about") return <User size={size} />
  if (id === "arsenal") return <Cpu size={size} />
  if (id === "projects") return <FolderGit2 size={size} />
  if (id === "ecosystem") return <Network size={size} />
  if (id === "experience") return <Briefcase size={size} />
  return <Mail size={size} />
}

function FocusIcon({ id }: { id: string }) {
  if (id === "ml") return <BrainCircuit size={16} />
  if (id === "data") return <BarChart3 size={16} />
  return <Cpu size={16} />
}

function SkillIcon({ id }: { id: string }) {
  if (id === "genai") return <Sparkles size={15} />
  if (id === "data-eng") return <Layers size={15} />
  if (id === "automation") return <Workflow size={15} />
  if (id === "backend") return <Server size={15} />
  if (id === "databases") return <Database size={15} />
  if (id === "programming") return <Code2 size={15} />
  return <LineChart size={15} />
}

function ProjectIcon({ id }: { id: string }) {
  if (id === "cognify") return <BrainCircuit size={18} />
  if (id === "cashly") return <TrendingUp size={18} />
  if (id === "peer-learning") return <Users size={18} />
  if (id === "medical-chatbot") return <Bot size={18} />
  if (id === "financial-viz") return <LineChart size={18} />
  return <PieChart size={18} />
}

function StatIcon({ id }: { id: string }) {
  if (id === "projects") return <Rocket size={18} />
  if (id === "skills") return <Zap size={18} />
  if (id === "dsa") return <Code2 size={18} />
  return <Award size={18} />
}

function GithubIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}

function LinkedinIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5A2.48 2.48 0 0 0 2.5 6a2.48 2.48 0 0 0 2.48 2.5A2.49 2.49 0 0 0 7.47 6a2.49 2.49 0 0 0-2.49-2.5ZM2.8 21h4.36V9.7H2.8V21ZM9.86 9.7H14v1.54h.06c.58-1.1 1.99-2.26 4.1-2.26 4.38 0 5.19 2.88 5.19 6.63V21H19v-4.82c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55V21H9.86V9.7Z" />
    </svg>
  )
}

function previewTag(id: string): string {
  if (id === "cashly") return "Live AI"
  if (id === "cognify") return "XAI Agents"
  if (id === "peer-learning") return "Peer Engine"
  if (id === "medical-chatbot") return "NLP Triage"
  if (id === "financial-viz") return "Quant Stream"
  return "BI Suite"
}

function EtlSparkChart() {
  const pts = ETL_BARS.map((v, i) => ({
    x: 8 + i * 32,
    y: Math.round(52 - ((v - 3) / 6) * 40),
  }))
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ")
  const area = `${line} L${pts[pts.length - 1].x} 58 L${pts[0].x} 58 Z`
  const last = pts[pts.length - 1]
  return (
    <svg className="pb-etl-svg" viewBox="0 0 212 60" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="etlAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#a855f7" stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id="etlLineGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="65%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#f43f8e" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#etlAreaGrad)" />
      <path className="pb-spark-draw" d={line} stroke="url(#etlLineGrad)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={i === pts.length - 1 ? 4 : 2.3} fill={i === pts.length - 1 ? "#22d3ee" : "#c084fc"} />
      ))}
      <circle cx={last.x} cy={last.y} r="7" fill="none" stroke="#22d3ee" strokeOpacity="0.55" strokeWidth="1.4">
        <animate attributeName="r" values="5.5;9.5;5.5" dur="2.2s" repeatCount="indefinite" />
        <animate attributeName="stroke-opacity" values="0.7;0.15;0.7" dur="2.2s" repeatCount="indefinite" />
      </circle>
    </svg>
  )
}

function ProjectPreviewSvg({ accent, id }: { accent: string; id: string }) {
  if (id === "cashly") {
    return (
      <svg className="pb-card-spark" viewBox="0 0 240 44" fill="none" aria-hidden="true">
        <path className="pb-spark-draw" d="M4 34 C40 30, 62 18, 96 22 C132 26, 156 10, 192 14 C210 16, 222 8, 236 6" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        <path className="pb-spark-flow" d="M4 38 C46 34, 72 26, 108 28 C144 30, 174 20, 236 16" stroke="#a855f7" strokeOpacity="0.65" strokeWidth="1.4" strokeDasharray="3 3" />
        <circle cx="192" cy="14" r="3.2" fill={accent} />
        <circle cx="236" cy="6" r="3.5" fill="#34d399">
          <animate attributeName="r" values="3;5.2;3" dur="2.1s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.7;1;0.7" dur="2.1s" repeatCount="indefinite" />
        </circle>
      </svg>
    )
  }
  if (id === "cognify") {
    return (
      <svg className="pb-card-spark" viewBox="0 0 240 44" fill="none" aria-hidden="true">
        <line className="pb-spark-flow" x1="22" y1="22" x2="88" y2="10" stroke={accent} strokeOpacity="0.65" strokeWidth="1.5" strokeDasharray="4 3" />
        <line className="pb-spark-flow" x1="22" y1="22" x2="88" y2="34" stroke="#22d3ee" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="4 3" />
        <line className="pb-spark-flow" x1="88" y1="10" x2="156" y2="22" stroke={accent} strokeOpacity="0.7" strokeWidth="1.5" strokeDasharray="4 3" />
        <line className="pb-spark-flow" x1="88" y1="34" x2="156" y2="22" stroke="#f43f8e" strokeOpacity="0.6" strokeWidth="1.5" strokeDasharray="4 3" />
        <line className="pb-spark-draw" x1="156" y1="22" x2="222" y2="22" stroke="#22d3ee" strokeOpacity="0.8" strokeWidth="1.6" />
        <circle cx="22" cy="22" r="4" fill="#22d3ee" />
        <circle cx="88" cy="10" r="3.5" fill={accent} />
        <circle cx="88" cy="34" r="3.5" fill="#f43f8e" />
        <circle cx="156" cy="22" r="5" fill="#fff">
          <animate attributeName="r" values="4;6.2;4" dur="2.4s" repeatCount="indefinite" />
        </circle>
        <circle cx="222" cy="22" r="4" fill={accent} />
      </svg>
    )
  }
  if (id === "peer-learning") {
    return (
      <svg className="pb-card-spark" viewBox="0 0 240 44" fill="none" aria-hidden="true">
        <line className="pb-spark-flow" x1="48" y1="22" x2="122" y2="22" stroke="#22d3ee" strokeOpacity="0.45" strokeWidth="1.3" strokeDasharray="3 3" />
        <line className="pb-spark-flow" x1="122" y1="22" x2="196" y2="22" stroke="#a855f7" strokeOpacity="0.45" strokeWidth="1.3" strokeDasharray="3 3" />
        <circle className="pb-spark-flow" cx="48" cy="22" r="14" fill={accent} fillOpacity="0.12" stroke={accent} strokeOpacity="0.5" strokeDasharray="3 3" />
        <circle className="pb-spark-flow" cx="122" cy="22" r="14" fill="#22d3ee" fillOpacity="0.12" stroke="#22d3ee" strokeOpacity="0.5" strokeDasharray="3 3" />
        <circle className="pb-spark-flow" cx="196" cy="22" r="14" fill="#a855f7" fillOpacity="0.12" stroke="#a855f7" strokeOpacity="0.5" strokeDasharray="3 3" />
        <circle cx="48" cy="22" r="4" fill={accent}>
          <animate attributeName="r" values="3;5.5;3" dur="2.2s" repeatCount="indefinite" />
        </circle>
        <circle cx="122" cy="22" r="4" fill="#22d3ee">
          <animate attributeName="r" values="3;5.5;3" dur="2.2s" begin="0.7s" repeatCount="indefinite" />
        </circle>
        <circle cx="196" cy="22" r="4" fill="#a855f7">
          <animate attributeName="r" values="3;5.5;3" dur="2.2s" begin="1.4s" repeatCount="indefinite" />
        </circle>
      </svg>
    )
  }
  if (id === "medical-chatbot") {
    return (
      <svg className="pb-card-spark" viewBox="0 0 240 44" fill="none" aria-hidden="true">
        <path className="pb-spark-draw" d="M8 22 L28 22 L38 10 L48 34 L58 14 L68 28 L78 22 L106 22" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="106" cy="22" r="3" fill={accent}>
          <animate attributeName="r" values="2.5;5;2.5" dur="1.8s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.6;1;0.6" dur="1.8s" repeatCount="indefinite" />
        </circle>
        <rect x="122" y="10" width="56" height="8" rx="4" fill={accent} fillOpacity="0.55" />
        <rect x="122" y="24" width="102" height="8" rx="4" fill="rgba(255,255,255,0.16)" />
        <rect x="184" y="10" width="40" height="8" rx="4" fill="#22d3ee" fillOpacity="0.55">
          <animate attributeName="opacity" values="0.35;0.95;0.35" dur="1.8s" repeatCount="indefinite" />
        </rect>
      </svg>
    )
  }
  if (id === "financial-viz") {
    return (
      <svg className="pb-card-spark" viewBox="0 0 240 44" fill="none" aria-hidden="true">
        {[14, 22, 18, 28, 24, 34, 29, 38].map((h, i) => (
          <g key={i}>
            <line x1={18 + i * 28} y1={42 - h - 4} x2={18 + i * 28} y2={42 - h + 6} stroke={accent} strokeOpacity="0.5" strokeWidth="1.2" />
            <rect x={13 + i * 28} y={42 - h} width="10" height={h * 0.55} rx="2" fill={i % 2 === 0 ? accent : "#a855f7"} fillOpacity="0.78">
              <animate attributeName="opacity" values="0.55;0.95;0.55" dur="2.4s" begin={`${i * 0.18}s`} repeatCount="indefinite" />
            </rect>
          </g>
        ))}
        <path className="pb-spark-draw" d="M18 32 L46 25 L74 28 L102 18 L130 22 L158 12 L186 16 L214 8" stroke="#fff" strokeOpacity="0.82" strokeWidth="1.6" />
        <circle cx="214" cy="8" r="3" fill="#22d3ee">
          <animate attributeName="r" values="2.5;4.8;2.5" dur="2s" repeatCount="indefinite" />
        </circle>
      </svg>
    )
  }
  return (
    <svg className="pb-card-spark" viewBox="0 0 240 44" fill="none" aria-hidden="true">
      <circle cx="28" cy="22" r="14" stroke="rgba(255,255,255,0.12)" strokeWidth="5" />
      <circle cx="28" cy="22" r="14" stroke={accent} strokeWidth="5" strokeDasharray="58 30" strokeLinecap="round" transform="rotate(0 28 22)">
        <animateTransform attributeName="transform" type="rotate" from="0 28 22" to="360 28 22" dur="7s" repeatCount="indefinite" />
      </circle>
      {[16, 26, 20, 34, 28, 38].map((h, i) => (
        <rect key={i} x={68 + i * 26} y={42 - h} width="14" height={h} rx="3" fill={accent} fillOpacity={0.35 + i * 0.1}>
          <animate attributeName="opacity" values="0.4;0.95;0.4" dur="2.6s" begin={`${i * 0.22}s`} repeatCount="indefinite" />
        </rect>
      ))}
    </svg>
  )
}

function JourneyMetrics({ id, accent }: { id: string; accent: string }) {
  const items =
    id === "sify"
      ? [
          { v: "80%", l: "ETL Automated" },
          { v: "45%", l: "Faster SQL" },
          { v: "8+", l: "Data Schemas" },
          { v: "5", l: "Superset BI" },
        ]
      : id === "rmkcet"
        ? [
            { v: "1,100+", l: "DSA Solved" },
            { v: "Final Yr", l: "2023 – 2027" },
          ]
        : [
            { v: "98%", l: "Comp. Science" },
            { v: "95%", l: "Physics" },
          ]
  return (
    <div className="pb-j-metrics" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
      {items.map((m) => (
        <div key={m.l} className="pb-j-metric">
          <strong style={{ color: accent }}>{m.v}</strong>
          <span>{m.l}</span>
        </div>
      ))}
    </div>
  )
}

function Key({ k }: { k: string }) {
  return <span className="pb-key">{k}</span>
}

export default function PointBustPortfolio({
  height = "100svh",
  headline = PROFILE.headline,
  name = PROFILE.name,
  email = PROFILE.email,
  timeZone: _timeZone = PROFILE.timeZone,
  points = 200000,
  projects = DEFAULT_CARDS,
  assetBase = "/assets/",
  className,
  style,
}: PointBustPortfolioProps) {
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const trackRef = React.useRef<HTMLDivElement | null>(null)
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const glRef = React.useRef<HTMLCanvasElement | null>(null)
  const clipRef = React.useRef<HTMLDivElement | null>(null)
  const headRef = React.useRef<HTMLCanvasElement | null>(null)
  const heroRef = React.useRef<HTMLDivElement | null>(null)
  const frameRef = React.useRef<HTMLDivElement | null>(null)
  const memRef = React.useRef<HTMLDivElement | null>(null)
  const buildRef = React.useRef<HTMLDivElement | null>(null)
  const topBarRef = React.useRef<HTMLDivElement | null>(null)

  const theme = THEMES[0]
  const themeRef = React.useRef(theme)
  themeRef.current = theme

  const [activeSec, setActiveSec] = React.useState<string>("")
  const [pageSec, setPageSec] = React.useState<string>("")
  const [belowStage, setBelowStage] = React.useState(false)
  const [toastMsg, setToastMsg] = React.useState<string | null>(null)
  const [skillTab, setSkillTab] = React.useState(SKILL_CATEGORIES[0].id)
  const [projFilter, setProjFilter] = React.useState<ProjectCategory>("All")
  const [typedIdx, setTypedIdx] = React.useState(0)
  const [typed, setTyped] = React.useState(0)
  const [menu, setMenu] = React.useState(false)
  const [cmdOpen, setCmdOpen] = React.useState(false)
  const [selectedProject, setSelectedProject] = React.useState<ProjectItem | null>(null)
  const [ecosystemSkill, setEcosystemSkill] = React.useState<string | null>("LangChain")
  const [copiedEmail, setCopiedEmail] = React.useState(false)
  const [istTime, setIstTime] = React.useState(() =>
    new Intl.DateTimeFormat("en-IN", {
      timeZone: _timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date()),
  )

  React.useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-IN", {
      timeZone: _timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    const id = window.setInterval(() => setIstTime(fmt.format(new Date())), 30000)
    return () => window.clearInterval(id)
  }, [_timeZone])

  const menuRef = React.useRef<HTMLDivElement | null>(null)
  const menuBtnRef = React.useRef<HTMLButtonElement | null>(null)
  const menuId = "pb-menu-" + React.useId().replace(/:/g, "")
  const typingRef = React.useRef({ on: false, timer: 0 })
  const gmailComposeUrl =
    "https://mail.google.com/mail/?view=cm&fs=1&to=" +
    encodeURIComponent(email) +
    "&su=" +
    encodeURIComponent("Portfolio Inquiry — Yogeshwaran V")
  const handleEmailMe = () => {
    try {
      navigator.clipboard?.writeText(email)
    } catch {}
    showToast("Opened Gmail compose · " + email + " copied")
  }

  const startTyping = React.useCallback((on: boolean) => {
    const t = typingRef.current
    if (t.on === on) return
    t.on = on
    window.clearInterval(t.timer)
    if (!on) {
      setTyped(0)
      setTypedIdx(0)
      return
    }
    let idx = 0
    let n = 0
    let pause = 0
    t.timer = window.setInterval(() => {
      const target = TYPED_LINES[idx]
      if (n < target.length) {
        n++
        setTyped(n)
      } else {
        pause++
        if (pause >= 38) {
          pause = 0
          n = 0
          idx = (idx + 1) % TYPED_LINES.length
          setTypedIdx(idx)
          setTyped(0)
        }
      }
    }, 34)
  }, [])

  useIso(() => {
    const root = rootRef.current!
    const track = trackRef.current!
    const stage = stageRef.current!
    const canvas = glRef.current!
    const clip = clipRef.current!
    const hcan = headRef.current!
    const hero = heroRef.current!
    const frame = frameRef.current!
    const mem = memRef.current!
    const build = buildRef.current!
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    let W = 1
    let H = 1
    let sz = "l"
    let k = 1
    let disposed = false

    let renderer: THREE.WebGLRenderer | null = null
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" })
    } catch {
      renderer = null
    }
    const scene3 = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 60)
    const uniforms = {
      uA: { value: new THREE.Matrix4() },
      uB: { value: new THREE.Matrix4() },
      uBurst: { value: 0 },
      uDisperse: { value: 0 },
      uIntro: { value: reduce ? 1 : 0 },
      uTime: { value: 0 },
      uRipple: { value: 0 },
      uPulse: { value: 0 },
      uPulseOrigin: { value: new THREE.Vector2(0, 0) },
      uScan: { value: 0 },
      uSize: { value: 4 },
      uAspect: { value: 1 },
      uView: { value: new THREE.Vector2(1, 1) },
      uPtr: { value: new THREE.Vector2(9, 9) },
      uC1: { value: new THREE.Color(themeRef.current.c1) },
      uC2: { value: new THREE.Color(themeRef.current.c2) },
      uC3: { value: new THREE.Color(themeRef.current.c3) },
    }
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: true,
      depthTest: true,
      blending: THREE.NormalBlending,
    })
    const geometry = new THREE.BufferGeometry()
    const cloud = new THREE.Points(geometry, material)
    cloud.frustumCulled = false
    scene3.add(cloud)

    // Deep-space outer starfield kept outside center bust zone so it never collides behind the face
    const starCount = 320
    const starPos = new Float32Array(starCount * 3)
    for (let i = 0; i < starCount; i++) {
      const ang = cell(i * 5 + 1) * Math.PI * 2
      const rad = 2.6 + cell(i * 5 + 2) * 4.4
      starPos[i * 3] = Math.cos(ang) * rad
      starPos[i * 3 + 1] = (cell(i * 5 + 3) - 0.5) * 5.4
      starPos[i * 3 + 2] = -4.2 - cell(i * 5 + 4) * 5.0
    }
    const starGeo = new THREE.BufferGeometry()
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3))
    const starMat = new THREE.PointsMaterial({
      size: 0.038,
      color: new THREE.Color(themeRef.current.c1),
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const stars = new THREE.Points(starGeo, starMat)
    scene3.add(stars)

    // Secondary subtle violet outer nebula motes (independent of head rotation)
    const dustCount = 140
    const dustPos = new Float32Array(dustCount * 3)
    for (let i = 0; i < dustCount; i++) {
      const ang = cell(i * 7 + 11) * Math.PI * 2
      const rad = 2.8 + cell(i * 7 + 12) * 4.0
      dustPos[i * 3] = Math.cos(ang) * rad
      dustPos[i * 3 + 1] = (cell(i * 7 + 13) - 0.5) * 4.6
      dustPos[i * 3 + 2] = -4.6 - cell(i * 7 + 14) * 4.5
    }
    const dustGeo = new THREE.BufferGeometry()
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3))
    const dustMat = new THREE.PointsMaterial({
      size: 0.052,
      color: new THREE.Color(themeRef.current.c2),
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const dust = new THREE.Points(dustGeo, dustMat)
    scene3.add(dust)

    let spacing = 0.01
    let loaded = false
    let introAt = 0
    let triedFallback = false

    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      if (disposed) return
      const c = document.createElement("canvas")
      c.width = img.naturalWidth
      c.height = img.naturalHeight
      const g = c.getContext("2d", { willReadFrequently: true })!
      g.drawImage(img, 0, 0)
      const d = g.getImageData(0, 0, c.width, c.height).data
      let lit = 0
      for (let i = 3; i < d.length; i += 4) if (d[i] > 127) lit++
      const sh = stage.getBoundingClientRect().height || window.innerHeight
      const cap = window.innerWidth < 700 ? Math.min(points, 85000) : Math.min(points, 145000)
      const want = Math.round(cap * Math.max(0.3, Math.min(1.5, (sh / 900) ** 2)))
      const st = stride(lit, want)
      const pos: number[] = []
      const rnd: number[] = []
      const shade: number[] = []
      const ih = c.height
      const iw = c.width
      const rowStep = st * 0.9
      let n = 0
      let row = 0
      for (let gy = 0; gy < ih; gy += rowStep) {
        const xOff = (row & 1) * st * 0.5
        row++
        for (let gx = xOff; gx < iw; gx += st) {
          const sx = Math.min(iw - 1, gx)
          const sy = Math.min(ih - 1, gy)
          const si = (Math.round(sy) * iw + Math.round(sx)) * 4
          if (d[si + 3] < 128) continue
          const jx = (cell(n * 13 + 5) - 0.5) * st * 0.52
          const jy = (cell(n * 13 + 9) - 0.5) * st * 0.52
          pos.push(((sx + jx - iw / 2) / ih) * 2, (-(sy + jy - ih / 2) / ih) * 2, (d[si] / 255 - 0.5) * 0.56)
          rnd.push(cell(n * 3 + 1), cell(n * 3 + 2), cell(n * 3 + 3))
          shade.push(d[si + 1] / 255)
          n++
        }
      }
      spacing = (st / ih) * 2
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
      geometry.setAttribute("aRand", new THREE.Float32BufferAttribute(rnd, 3))
      geometry.setAttribute("aShade", new THREE.Float32BufferAttribute(shade, 1))
      loaded = true
      introAt = performance.now()
      root.dataset.points = String(n)
      root.dataset.ready = ""
    }
    img.onerror = () => {
      if (!triedFallback && assetBase !== FALLBACK_BASE) {
        triedFallback = true
        img.src = FALLBACK_BASE + "head.webp"
        return
      }
      root.dataset.ready = ""
    }
    img.src = assetBase + (assetBase === "/assets/" ? "head.webp?v=2" : "head.webp")
    const readyTimer = window.setTimeout(() => (root.dataset.ready = ""), 2600)

    const hg = hcan.getContext("2d")!
    let lines: Cells[] = []
    let narrow = false
    let split = false
    const rest = { x: 0, y: 0, r: 0 }
    const buildLines = () => {
      narrow = sz === "s"
      const parts = headLines(headline, true)
      split = !narrow && parts.length === 2
      lines = parts.map(layoutLine)
    }

    let memH = 1
    let memInnerH = 1
    let buildH = 1
    let buildInnerH = 1
    let maxScroll = 1
    const measureLayout = () => {
      memH = mem.clientHeight || 1
      memInnerH = memInner.offsetHeight || 1
      buildH = build.clientHeight || 1
      buildInnerH = buildInner.offsetHeight || 1
      maxScroll = Math.max(1, document.documentElement.scrollHeight - H)
    }

    const resize = () => {
      const r = stage.getBoundingClientRect()
      W = Math.max(1, r.width)
      H = Math.max(1, r.height)
      const landscapePhone = H < 560 && W >= 600
      sz = W < 700 && !landscapePhone ? "s" : W < 1100 || landscapePhone ? "m" : "l"
      k =
        sz === "m"
          ? Math.max(0.78, Math.min(0.95, Math.min(W / 1180, H / 820)))
          : Math.max(0.84, Math.min(1.15, Math.min(W / 1440, H / 820)))
      root.style.setProperty("--pb-k", k.toFixed(3))
      root.dataset.size = sz
      if (H < 560) root.dataset.short = ""
      else delete root.dataset.short
      if (sz === "m" && W < 920 && H > W) root.dataset.tabport = "1"
      else delete root.dataset.tabport
      const dpr = sz === "s" ? 1 : Math.min(1.5, window.devicePixelRatio || 1)
      renderer?.setPixelRatio(dpr)
      renderer?.setSize(W, H, false)
      hcan.width = Math.round(W * dpr)
      hcan.height = Math.round(H * dpr)
      buildLines()
      measureLayout()
      lastHeadKey = ""
      root.dataset.uKey = ""
    }

    const ptr = { x: 0, y: 0, inside: false, energy: 0, lx: 0, ly: 0 }
    const look = { yaw: 0, pitch: 0 }
    let pulseVal = 0
    let lastFr = { x: 0, y: 0, w: 1, h: 1 }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      const r = stage.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      ptr.energy = Math.min(1.6, ptr.energy + Math.hypot(x - ptr.lx, y - ptr.ly) / 240)
      ptr.lx = x
      ptr.ly = y
      ptr.x = x
      ptr.y = y
      ptr.inside = true
    }
    const onLeave = () => {
      ptr.inside = false
    }
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement)?.closest("a,button,input,textarea,form")) return
      const r = stage.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      const nx = ((x - lastFr.x) / Math.max(1, lastFr.w)) * 2 - 1
      const ny = -(((y - lastFr.y) / Math.max(1, lastFr.h)) * 2 - 1)
      uniforms.uPulseOrigin.value.set(nx, ny)
      pulseVal = 1
    }

    stage.addEventListener("pointermove", onMove)
    stage.addEventListener("pointerleave", onLeave)
    stage.addEventListener("pointerdown", onDown)

    let uS = -1
    let last = performance.now()
    let raf = 0
    let visible = true
    const tmp = { m: new THREE.Matrix4(), r: new THREE.Matrix4(), e: new THREE.Euler(), v: new THREE.Vector3() }
    const headMatrix = (p: HeadPose, out: THREE.Matrix4) => {
      const pivot = 0.25
      tmp.e.set(look.pitch * (0.35 + 0.65 * p.far), p.yaw + look.yaw * (0.35 + 0.65 * p.far), 0, "YXZ")
      tmp.r.makeRotationFromEuler(tmp.e)
      out.makeTranslation(p.x, p.y + pivot, 0).multiply(tmp.r).multiply(tmp.m.makeTranslation(0, -pivot, 0))
    }
    const mix = (a: HeadPose, b: HeadPose, t: number): HeadPose => ({
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      z: a.z + (b.z - a.z) * t,
      yaw: a.yaw + (b.yaw - a.yaw) * t,
      far: a.far + (b.far - a.far) * t,
    })
    const cards = Array.from(frame.querySelectorAll<HTMLElement>("[data-card]"))
    const titleEl = frame.querySelector<HTMLElement>(".pb-ftitle")
    const memInner = mem.firstElementChild as HTMLElement
    const buildInner = build.firstElementChild as HTMLElement

    let lastHeadKey = ""
    const drawHeadline = (fade: number, hx: number, hy: number, hr: number, intro: number) => {
      const key =
        Math.round(fade * 100) +
        "|" +
        Math.round(intro * 100) +
        "|" +
        Math.round(hx * 2) +
        "|" +
        Math.round(hy * 2) +
        "|" +
        W +
        "|" +
        H +
        "|" +
        themeRef.current.c1
      if (key === lastHeadKey) return
      lastHeadKey = key
      hg.setTransform(1, 0, 0, 1, 0, 0)
      hg.clearRect(0, 0, hcan.width, hcan.height)
      if (fade <= 0.001 || !lines.length) return
      const dpr = hcan.width / W
      hg.setTransform(dpr, 0, 0, dpr, 0, 0)
      const margin = W * (narrow ? 0.05 : 0.03)
      const maxCols = Math.max(...lines.map((l) => l.cols))
      let cw = narrow ? Math.max(1, Math.min((W - 2 * margin) / maxCols, W / 56, H / 106)) : Math.max(1, (W - 2 * margin) / maxCols)
      let lefts: number[] = []
      if (split) {
        const half = rest.r * 0.98
        cw = Math.max(1, Math.min((rest.x - half - margin) / lines[0].cols, (W - margin - rest.x - half) / lines[1].cols, W / 90))
        lefts = [rest.x - half - lines[0].cols * cw, rest.x + half]
      }
      const ch = cw
      const gap = Math.max(0.6, cw * 0.18)
      const lineGap = ch * (narrow ? 1.75 : 3)
      const totalH = split ? lines[0].rows * ch : lines.reduce((s, l) => s + l.rows * ch, 0) + lineGap * (lines.length - 1)
      let top = split ? (H < 560 ? Math.max(60, H * 0.15) : rest.y - totalH / 2) : narrow ? Math.max(62, H * 0.085) : H * 0.4 - totalH / 2

      const th = themeRef.current
      const gx0 = Number.isFinite(margin) ? margin : 0
      const gy0 = Number.isFinite(top) ? top : 0
      const gx1 = Number.isFinite(W - margin) && W - margin > gx0 ? W - margin : gx0 + 100
      const gy1 = Number.isFinite(top + totalH) && totalH > 0 ? top + totalH : gy0 + 100
      const grad = hg.createLinearGradient(gx0, gy0, gx1, gy1)
      grad.addColorStop(0, th.c1)
      grad.addColorStop(0.5, th.c2)
      grad.addColorStop(1, th.c3)
      hg.globalAlpha = 0.94 * fade
      hg.fillStyle = grad

      let idx = 0
      let inkL = W
      let inkR = 0
      lines.forEach((l, li) => {
        const left = split ? lefts[li] : (W - l.cols * cw) / 2
        inkL = Math.min(inkL, left)
        inkR = Math.max(inkR, left + l.cols * cw - gap)
        for (let y = 0; y < l.rows; y++) {
          for (let x = 0; x < l.cols; x++) {
            if (!l.on[y * l.cols + x]) continue
            idx++
            if (intro < 1 && cell(idx * 7 + 3) * 0.85 > intro) continue
            const px = left + x * cw
            const py = top + y * ch
            const dx = (px - hx) / hr
            const dy = (py - hy) / (hr * 1.35)
            const f = clamp01((Math.sqrt(dx * dx + dy * dy) - 0.62) / 0.55)
            if (!narrow && f < 1 && f <= bayer(x, y)) continue
            hg.fillRect(px, py, cw - gap, ch - gap)
          }
        }
        if (!split) top += l.rows * ch + lineGap
      })
      hg.globalAlpha = 1
      root.dataset.headline = Math.round(inkL) + "," + Math.round(inkR)
    }

    const frameRect = (pull: number) => {
      let fw: number
      let fh: number
      let fy: number
      if (sz === "s") {
        fw = W - 28
        fh = Math.min(H * 0.34, 248)
        fy = Math.max(166, H * 0.31)
      } else {
        fw = Math.min(W * (sz === "m" ? 0.54 : 0.56), 1060)
        fh = H <= 760 ? H * 0.54 : H * 0.58
        fy = H <= 760 ? H * 0.22 : H * 0.235
      }
      const fx = (W - fw) / 2
      return { x: fx * pull, y: fy * pull, w: W + (fw - W) * pull, h: H + (fh - H) * pull, r: 26 * k * pull }
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const tr = track.getBoundingClientRect()
      if (tr.bottom <= 2 || tr.top >= H) return
      const u = Math.max(0, Math.min(TRACK - 1, -tr.top / H))
      uS = uS < 0 || reduce ? u : uS + (u - uS) * (1 - Math.exp(-dt * 7))
      const s = scene(uS)
      const P = poses(sz, W, H)

      const th = themeRef.current
      uniforms.uC1.value.set(th.c1)
      uniforms.uC2.value.set(th.c2)
      uniforms.uC3.value.set(th.c3)
      starMat.color.set(th.c1)
      dustMat.color.set(th.c2)

      if (pulseVal > 0.001) {
        pulseVal = Math.max(0, pulseVal - dt * 1.15)
      }
      uniforms.uPulse.value = reduce ? 0 : pulseVal
      const scanT = reduce ? 0 : 0.35 * (1 - s.burst)
      uniforms.uScan.value += (scanT - uniforms.uScan.value) * (1 - Math.exp(-dt * 6))

      const fr = frameRect(s.pull)
      lastFr = fr
      const uKey = uS.toFixed(3) + "|" + W + "|" + H
      if (root.dataset.uKey !== uKey) {
        root.dataset.uKey = uKey
        root.style.setProperty("--pb-pull", s.pull.toFixed(3))
        clip.style.clipPath =
          s.pull <= 0.001
            ? "none"
            : "inset(" +
              fr.y.toFixed(1) +
              "px " +
              (W - fr.x - fr.w).toFixed(1) +
              "px " +
              (H - fr.y - fr.h).toFixed(1) +
              "px " +
              fr.x.toFixed(1) +
              "px round " +
              fr.r.toFixed(1) +
              "px)"
        const showFrame = s.pull > 0.02
        frame.style.visibility = showFrame ? "visible" : "hidden"
        if (showFrame) {
          frame.style.transform = "translate(" + fr.x.toFixed(1) + "px," + fr.y.toFixed(1) + "px)"
          frame.style.width = fr.w.toFixed(1) + "px"
          frame.style.height = fr.h.toFixed(1) + "px"
        }
        cards.forEach((c, i) => {
          const v = s.cards[i]
          if (v <= 0.003) {
            if (c.style.visibility !== "hidden") c.style.visibility = "hidden"
            return
          }
          const o = 1 - v
          c.style.visibility = "visible"
          c.style.opacity = Math.min(1, v * 1.6).toFixed(3)
          const dxN = Number(c.dataset.dx || 0)
          const dyN = Number(c.dataset.dy || 0)
          const dx = dxN * o * (sz === "s" ? 4 : sz === "m" ? 72 * k : 220 * k)
          const dy = dyN * o * (sz === "s" ? 56 : 160 * k)
          c.style.translate = dx.toFixed(1) + "px " + dy.toFixed(1) + "px"
          c.style.scale = (1 + (sz === "s" ? 0.06 : sz === "m" ? 0.35 : 0.9) * o * o).toFixed(3)
          c.style.transform =
            o > 0.002 && !reduce
              ? "perspective(960px) rotateX(" + (-dyN * o * 14).toFixed(1) + "deg) rotateY(" + (dxN * o * 16).toFixed(1) + "deg)"
              : "none"
        })
        if (titleEl) {
          titleEl.style.opacity = s.title.toFixed(3)
          titleEl.style.translate = "0 " + ((1 - s.title) * 14).toFixed(1) + "px"
        }
        startTyping(s.cards[5] > 0.9)

        hero.style.opacity = (1 - s.heroOut).toFixed(3)
        hero.style.visibility = s.heroOut < 0.995 ? "visible" : "hidden"

        const showMem = s.memory > 0 && s.memory < 1
        mem.style.visibility = showMem ? "visible" : "hidden"
        if (showMem) {
          memInner.style.transform = "translateY(" + paneY(s.memory, memH, memInnerH, false).toFixed(1) + "px)"
        }
        const showBuild = s.build > 0
        build.style.visibility = showBuild ? "visible" : "hidden"
        if (showBuild) {
          buildInner.style.transform = "translateY(" + paneY(s.build, buildH, buildInnerH, true).toFixed(1) + "px)"
        }
      }

      if (topBarRef.current) {
        topBarRef.current.style.transform = "scaleX(" + clamp01(window.scrollY / maxScroll).toFixed(4) + ")"
      }

      const time = now / 1000
      // Background stars & nebula drift independently and never follow head look.yaw/look.pitch
      stars.rotation.set(0.04, reduce ? 0 : time * 0.014, 0)
      dust.rotation.set(0, reduce ? 0 : -time * 0.011, 0)

      ptr.energy *= Math.exp(-dt * 2.2)
      const vx = fr.w
      const vy = fr.h
      const tx = ptr.inside ? ((ptr.x - fr.x) / vx) * 2 - 1 : 9
      const ty = ptr.inside ? -(((ptr.y - fr.y) / vy) * 2 - 1) : 9
      uniforms.uPtr.value.set(tx, ty)
      const ripT = reduce || !ptr.inside ? 0 : Math.min(0.85, ptr.energy * 0.85)
      uniforms.uRipple.value += (ripT - uniforms.uRipple.value) * (1 - Math.exp(-dt * 5))
      const orbitYaw = !reduce ? Math.sin(time * 0.45) * 0.1 : 0
      const ly = ptr.inside ? Math.max(-1, Math.min(1, (ptr.x / W) * 2 - 1)) : 0
      const lp = ptr.inside ? Math.max(-1, Math.min(1, (ptr.y / H) * 2 - 1)) : 0
      const ease = reduce ? 1 : 1 - Math.exp(-dt * 3.2)
      look.yaw += ((ptr.inside ? ly * 0.5 : orbitYaw) - look.yaw) * ease
      look.pitch += (lp * 0.22 - look.pitch) * ease
      const A = mix(P.hero, P.left, s.dolly)
      headMatrix(A, uniforms.uA.value)
      headMatrix(P.right, uniforms.uB.value)
      uniforms.uBurst.value = reduce ? (s.burst > 0.5 ? 1 : 0) : s.burst
      const z = A.z + (P.right.z - A.z) * s.burst
      camera.position.set(0, 0, z)
      camera.aspect = vx / vy
      camera.updateProjectionMatrix()
      uniforms.uAspect.value = vx / vy
      uniforms.uView.value.set(vx * (renderer ? renderer.getPixelRatio() : 1), vy * (renderer ? renderer.getPixelRatio() : 1))
      uniforms.uTime.value = time
      if (loaded && !reduce) uniforms.uIntro.value = clamp01((now - introAt) / 3400)
      const intro = uniforms.uIntro.value
      const focal = vy / (2 * Math.tan((camera.fov * Math.PI) / 360))
      uniforms.uSize.value = focal * spacing * 0.74 * (renderer ? renderer.getPixelRatio() : 1)

      tmp.v.set(0, 0.42, 0).applyMatrix4(uniforms.uA.value).project(camera)
      const hx = fr.x + (tmp.v.x * 0.5 + 0.5) * vx
      const hy = fr.y + (-tmp.v.y * 0.5 + 0.5) * vy
      const hr = (0.62 * focal) / Math.max(0.5, z)
      if (s.heroOut < 0.001 || !rest.r) {
        rest.x = hx
        rest.y = hy + 0.55 * hr
        rest.r = hr
      }
      drawHeadline((1 - s.heroOut) * (loaded ? 1 : 0), hx, hy, hr, reduce ? 1 : clamp01((intro - 0.2) / 0.72))

      if (renderer && loaded) {
        renderer.setClearColor(0x000000, 0)
        if (s.pull <= 0.001) {
          renderer.setScissorTest(false)
          renderer.setViewport(0, 0, W, H)
          renderer.clear()
          renderer.render(scene3, camera)
        } else {
          renderer.setScissorTest(true)
          renderer.setViewport(0, 0, W, H)
          renderer.setScissor(0, 0, W, H)
          renderer.clear()
          renderer.setViewport(fr.x, H - fr.y - fr.h, fr.w, fr.h)
          renderer.setScissor(fr.x, H - fr.y - fr.h, fr.w, fr.h)
          renderer.render(scene3, camera)
        }
      }
      root.dataset.u = uS.toFixed(3)
      root.dataset.pitch = (uniforms.uSize.value / z / 0.74).toFixed(2)
      const sec = uS < 1.2 ? "" : uS < 3.1 ? "work" : uS < 5.75 ? "about" : "arsenal"
      if (root.dataset.sec !== sec) {
        root.dataset.sec = sec
        setActiveSec(sec)
      }
      tmp.v.set(0, 0.42, 0).applyMatrix4(s.burst > 0.5 ? uniforms.uB.value : uniforms.uA.value).project(camera)
      root.dataset.head =
        Math.round(fr.x + (tmp.v.x * 0.5 + 0.5) * vx) +
        "," +
        Math.round(fr.y + (-tmp.v.y * 0.5 + 0.5) * vy) +
        "," +
        Math.round(hr)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(stage)
    const layoutRo = new ResizeObserver(measureLayout)
    layoutRo.observe(memInner)
    layoutRo.observe(buildInner)
    layoutRo.observe(document.documentElement)
    const io = new IntersectionObserver((es) => {
      visible = es[0]?.isIntersecting ?? true
      last = performance.now()
    })
    io.observe(track)
    raf = requestAnimationFrame(loop)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      layoutRo.disconnect()
      io.disconnect()
      stage.removeEventListener("pointermove", onMove)
      stage.removeEventListener("pointerleave", onLeave)
      stage.removeEventListener("pointerdown", onDown)
      window.clearInterval(typingRef.current.timer)
      window.clearTimeout(readyTimer)
      typingRef.current.on = false
      geometry.dispose()
      material.dispose()
      starGeo.dispose()
      starMat.dispose()
      dustGeo.dispose()
      dustMat.dispose()
      renderer?.dispose()
    }
  }, [headline, points, assetBase, startTyping])

  React.useEffect(() => {
    menuRef.current?.toggleAttribute("inert", !menu)
    if (!menu) return
    const first = menuRef.current?.querySelector("a")
    const t = window.setTimeout(() => first?.focus({ preventScroll: true }), 60)
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      setMenu(false)
      menuBtnRef.current?.focus({ preventScroll: true })
    }
    const onDown = (e: PointerEvent) => {
      const n = e.target as Node
      if (menuRef.current?.contains(n) || menuBtnRef.current?.contains(n)) return
      setMenu(false)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onDown)
    return () => {
      window.clearTimeout(t)
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onDown)
    }
  }, [menu])

  React.useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setCmdOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", onShortcut)
    return () => window.removeEventListener("keydown", onShortcut)
  }, [])

  React.useEffect(() => {
    const ids = ["projects", "ecosystem", "experience", "contact"]
    let sRaf = 0
    let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    const updateSize = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    }
    const ro = new ResizeObserver(updateSize)
    ro.observe(document.documentElement)
    const updateScroll = () => {
      sRaf = 0
      const t = trackRef.current
      let isBelow = false
      if (t) {
        const rect = t.getBoundingClientRect()
        isBelow = rect.bottom <= window.innerHeight + 60
        const nearFooter = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 180
        setBelowStage(isBelow && !nearFooter)
      }
      if (topBarRef.current) {
        topBarRef.current.style.transform = "scaleX(" + clamp01(window.scrollY / maxScroll).toFixed(4) + ")"
      }
      if (!isBelow) {
        setPageSec("")
        return
      }
      const mid = window.innerHeight * 0.42
      let found = ""
      for (const id of ids) {
        const el = document.getElementById(id)
        if (!el) continue
        const r = el.getBoundingClientRect()
        if (r.top <= mid && r.bottom >= mid) {
          found = id
          break
        }
      }
      setPageSec(found)
    }
    const onScroll = () => {
      if (sRaf) return
      sRaf = requestAnimationFrame(updateScroll)
    }
    updateScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      ro.disconnect()
      window.removeEventListener("scroll", onScroll)
      cancelAnimationFrame(sRaf)
    }
  }, [])

  const scrollToStagePos = React.useCallback((u: number) => {
    const t = trackRef.current
    if (!t) return
    const top = t.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + (u * t.clientHeight) / TRACK, behavior: "smooth" })
  }, [])

  const scrollToId = React.useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
  }, [])

  const handleInspectSkill = React.useCallback(
    (skill: string) => {
      setEcosystemSkill(skill)
      scrollToId("ecosystem")
    },
    [scrollToId],
  )

  const gotoStage = (u: number) => (e: React.MouseEvent) => {
    e.preventDefault()
    scrollToStagePos(u)
  }

  const gotoId = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    scrollToId(id)
  }

  const toastTimerRef = React.useRef<number>(0)
  const copyTimerRef = React.useRef<number>(0)

  React.useEffect(() => {
    return () => {
      window.clearTimeout(toastTimerRef.current)
      window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  const showToast = React.useCallback((msg: string) => {
    window.clearTimeout(toastTimerRef.current)
    setToastMsg(msg)
    toastTimerRef.current = window.setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 2800)
  }, [])

  const handleCopyEmail = React.useCallback(() => {
    navigator.clipboard?.writeText(email)
    window.clearTimeout(copyTimerRef.current)
    setCopiedEmail(true)
    showToast(`Copied ${email} to clipboard`)
    copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 2200)
  }, [email, showToast])

  const activeCategory = SKILL_CATEGORIES.find((c) => c.id === skillTab) ?? SKILL_CATEGORIES[0]

  const filteredProjects =
    projFilter === "All" ? PROJECTS : PROJECTS.filter((p) => p.categories.includes(projFilter))

  const themeVars = {
    "--pb-c1": theme.c1,
    "--pb-c2": theme.c2,
    "--pb-c3": theme.c3,
    "--pb-ink": theme.ink,
    "--pb-page": theme.page,
    "--pb-glow1": theme.glow1,
    "--pb-glow2": theme.glow2,
    ...style,
  } as React.CSSProperties

  const navSec = belowStage && pageSec ? pageSec : activeSec

  return (
    <div ref={rootRef} className={"pb-root" + (className ? " " + className : "")} style={themeVars} id="top">
      <style>{CSS}</style>
      <div className="pb-top-progress" aria-hidden="true">
        <div ref={topBarRef} className="pb-top-progress-fill" />
      </div>
      <CursorHalo />

      <header className="pb-nav">
        <nav className="pb-pill" aria-label="Main">
          <button
            ref={menuBtnRef}
            type="button"
            className="pb-brand-btn"
            aria-label={menu ? "Close navigation hub" : "Open navigation hub"}
            aria-expanded={menu}
            aria-controls={menuId}
            onClick={() => setMenu((m) => !m)}
          >
            <span className="pb-brand-mark" aria-hidden="true">YV</span>
            <span className="pb-status pb-hide-m">
              <i />
              AI &amp; DS · Open
            </span>
            <ChevronDown size={13} className="pb-brand-chev" aria-hidden="true" />
          </button>

          <div className="pb-nav-links pb-wide">
            {STAGE_SECTIONS.map((x) => {
              const active = navSec === x.id
              return (
                <a
                  key={x.id}
                  className="pb-link"
                  data-sec={x.id}
                  aria-current={active ? "location" : undefined}
                  href={"#" + x.id}
                  onClick={gotoStage(x.u)}
                >
                  {active && (
                    <motion.span
                      layoutId="pb-nav-pill"
                      className="pb-link-active"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                  )}
                  <NavSectionIcon id={x.id} size={13} />
                  <span>{x.label}</span>
                </a>
              )
            })}
            <a
              className="pb-link"
              aria-current={navSec === "projects" || navSec === "ecosystem" ? "location" : undefined}
              href="#projects"
              onClick={gotoId("projects")}
            >
              {(navSec === "projects" || navSec === "ecosystem") && (
                <motion.span
                  layoutId="pb-nav-pill"
                  className="pb-link-active"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                />
              )}
              <NavSectionIcon id="projects" size={13} />
              <span>Projects</span>
            </a>
            <a
              className="pb-link"
              aria-current={navSec === "experience" ? "location" : undefined}
              href="#experience"
              onClick={gotoId("experience")}
            >
              {navSec === "experience" && (
                <motion.span
                  layoutId="pb-nav-pill"
                  className="pb-link-active"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                />
              )}
              <NavSectionIcon id="experience" size={13} />
              <span>Experience</span>
            </a>
          </div>

          <div className="pb-nav-right">
            <button
              type="button"
              className="pb-cmd-btn"
              onClick={() => setCmdOpen(true)}
              aria-label="Open quick command palette (Ctrl+K)"
              title="Search projects, skills & links (⌘K)"
            >
              <Search size={13} />
              <kbd>⌘K</kbd>
            </button>
            <a className="pb-cta" href="#contact" onClick={gotoId("contact")}>
              <Send size={13} />
              <span>Contact Me</span>
            </a>
          </div>
        </nav>

        <div
          id={menuId}
          ref={menuRef}
          className="pb-menu"
          role="dialog"
          aria-modal="false"
          aria-label="Navigation Hub"
          data-open={menu ? "" : undefined}
        >
          <div className="pb-proj-accent-bar" style={{ background: "linear-gradient(90deg, var(--pb-c1), var(--pb-c2), var(--pb-c3))" }} aria-hidden="true" />
          <div className="pb-menu-head">
            <div className="pb-menu-id">
              <span className="pb-brand-mark pb-brand-mark-lg" aria-hidden="true">YV</span>
              <div>
                <strong>{name}</strong>
                <span>{PROFILE.status} · RMKCET</span>
              </div>
            </div>
            <span className="pb-menu-live">
              <i aria-hidden="true" />
              Available
            </span>
          </div>

          <div className="pb-menu-grid">
            {STAGE_SECTIONS.map((x, i) => {
              const isCur = navSec === x.id
              return (
                <a
                  key={x.id}
                  data-sec={x.id}
                  className={"pb-menu-card" + (isCur ? " pb-mc-on" : "")}
                  style={{ transitionDelay: menu ? 35 + i * 28 + "ms" : "0ms", "--mc-accent": x.accent } as React.CSSProperties}
                  href={"#" + x.id}
                  onClick={(e) => {
                    setMenu(false)
                    gotoStage(x.u)(e)
                  }}
                >
                  <span className="pb-mc-ico">
                    <NavSectionIcon id={x.id} size={15} />
                  </span>
                  <div className="pb-mc-body">
                    <div className="pb-mc-top">
                      <strong>{x.label}</strong>
                      <ArrowUpRight size={13} className="pb-mc-go" aria-hidden="true" />
                    </div>
                    <span>{x.note}</span>
                  </div>
                </a>
              )
            })}
            {PAGE_SECTIONS.map((x, i) => {
              const isCur = navSec === x.id || (x.id === "projects" && navSec === "ecosystem")
              return (
                <a
                  key={x.id}
                  className={"pb-menu-card" + (isCur ? " pb-mc-on" : "")}
                  style={{ transitionDelay: menu ? 35 + (i + 3) * 28 + "ms" : "0ms", "--mc-accent": x.accent } as React.CSSProperties}
                  href={"#" + x.id}
                  onClick={(e) => {
                    setMenu(false)
                    gotoId(x.id)(e)
                  }}
                >
                  <span className="pb-mc-ico">
                    <NavSectionIcon id={x.id} size={15} />
                  </span>
                  <div className="pb-mc-body">
                    <div className="pb-mc-top">
                      <strong>{x.label}</strong>
                      <ArrowUpRight size={13} className="pb-mc-go" aria-hidden="true" />
                    </div>
                    <span>{x.note}</span>
                  </div>
                </a>
              )
            })}
          </div>

          <div className="pb-menu-actions" style={{ transitionDelay: menu ? "200ms" : "0ms" }}>
            <button
              type="button"
              className="pb-ma-btn"
              onClick={() => {
                setMenu(false)
                setCmdOpen(true)
              }}
            >
              <Search size={13} />
              <span>Command Palette</span>
              <kbd>⌘K</kbd>
            </button>
            <button
              type="button"
              className="pb-ma-btn"
              onClick={() => {
                handleCopyEmail()
                setMenu(false)
              }}
            >
              <Copy size={13} />
              <span>Copy Email</span>
            </button>
            <a
              href="#contact"
              className="pb-ma-btn pb-ma-accent"
              onClick={(e) => {
                setMenu(false)
                gotoId("contact")(e)
              }}
            >
              <Mail size={13} />
              <span>Contact</span>
            </a>
          </div>

          <div className="pb-menu-foot" style={{ transitionDelay: menu ? "240ms" : "0ms" }}>
            <a href={PROFILE.github} target="_blank" rel="noreferrer">
              <GithubIcon size={13} />
              GitHub
            </a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
              <LinkedinIcon size={13} />
              LinkedIn
            </a>
            <a href={PROFILE.resumeUrl} target="_blank" rel="noreferrer">
              <FileText size={13} />
              Resume
              <ArrowUpRight size={12} />
            </a>
            <a href={PROFILE.certificationsUrl} target="_blank" rel="noreferrer">
              <Award size={13} />
              Certs
              <ArrowUpRight size={12} />
            </a>
          </div>
        </div>
      </header>

      <div ref={trackRef} className="pb-track" style={{ height: "calc(" + TRACK + " * " + height + ")" }}>
        <div ref={stageRef} className="pb-stage" style={{ height }}>
          <div className="pb-page" aria-hidden="true" />
          <div ref={clipRef} className="pb-clip">
            <div className="pb-ink" />
            <div className="pb-orb pb-orb-1" aria-hidden="true" />
            <div className="pb-orb pb-orb-2" aria-hidden="true" />
            <svg className="pb-reticle" viewBox="0 0 600 600" fill="none" aria-hidden="true">
              <circle cx="300" cy="300" r="246" stroke="url(#retGrad)" strokeWidth="1.15" strokeDasharray="6 14" />
              <circle cx="300" cy="300" r="270" stroke="rgba(34,211,238,0.12)" strokeWidth="0.9" strokeDasharray="48 18 6 18" />
              <circle cx="300" cy="300" r="288" stroke="rgba(168,85,247,0.16)" strokeWidth="1" strokeDasharray="2 16" />
              <path
                d="M 300 14 L 300 32 M 300 568 L 300 586 M 14 300 L 32 300 M 568 300 L 586 300 M 96 96 L 108 108 M 492 492 L 504 504 M 504 96 L 492 108 M 108 492 L 96 504"
                stroke="rgba(34,211,238,0.34)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <circle cx="300" cy="54" r="2.5" fill="#22d3ee" fillOpacity="0.65" />
              <circle cx="300" cy="546" r="2.5" fill="#a855f7" fillOpacity="0.65" />
              <circle cx="54" cy="300" r="2.5" fill="#f43f8e" fillOpacity="0.55" />
              <circle cx="546" cy="300" r="2.5" fill="#22d3ee" fillOpacity="0.55" />
              <defs>
                <linearGradient id="retGrad" x1="0" y1="0" x2="600" y2="600" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#22d3ee" stopOpacity="0.32" />
                  <stop offset="0.5" stopColor="#a855f7" stopOpacity="0.22" />
                  <stop offset="1" stopColor="#f43f8e" stopOpacity="0.3" />
                </linearGradient>
              </defs>
            </svg>
            <canvas ref={headRef} className="pb-headline" aria-hidden="true" />
            <canvas ref={glRef} className="pb-gl" aria-hidden="true" />
          </div>

          <div ref={heroRef} className="pb-hero">
            <h1 className="pb-sr">
              {headline.replace(/\n/g, " ")} — {name}
            </h1>
            <div className="pb-badges">
              <span className="pb-chip pb-chip-glow">
                <GraduationCap size={13} />
                {PROFILE.status}
              </span>
              <span className="pb-meta pb-meta-icon">
                <MapPin size={12} />
                {PROFILE.college}
              </span>
            </div>
            <p className="pb-tag">
              I&apos;m {name} — I build <span className="pb-grad-text">AI applications</span>
              <br />
              <span>&amp; data pipelines that scale.</span>
            </p>
            <div className="pb-hero-metrics" aria-label="Key metrics">
              <span className="pb-hm-pill">
                <Workflow size={12} style={{ color: "#22d3ee" }} />
                <strong style={{ color: "#22d3ee" }}>80%</strong> ETL Automated
              </span>
              <span className="pb-hm-pill">
                <Zap size={12} style={{ color: "#a855f7" }} />
                <strong style={{ color: "#a855f7" }}>1,100+</strong> DSA Solved
              </span>
              <span className="pb-hm-pill">
                <Rocket size={12} style={{ color: "#f43f8e" }} />
                <strong style={{ color: "#f43f8e" }}>6</strong> Shipped AI Builds
              </span>
            </div>
            <div className="pb-hero-actions">
              <a className="pb-mini-link pb-mini-accent" href={PROFILE.certificationsUrl} target="_blank" rel="noreferrer">
                <Award size={13} />
                4x Microsoft Certs
                <ArrowUpRight size={13} />
              </a>
              <a className="pb-mini-link" href={PROFILE.resumeUrl} target="_blank" rel="noreferrer">
                <FileText size={13} />
                Resume
                <ArrowUpRight size={13} />
              </a>
              <a className="pb-mini-link" href={PROFILE.github} target="_blank" rel="noreferrer">
                <GithubIcon size={13} />
                GitHub
              </a>
              <a className="pb-mini-link" href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                <LinkedinIcon size={13} />
                LinkedIn
              </a>
            </div>
            <button type="button" className="pb-scroll-cue" onClick={gotoStage(ANCHORS.work)} aria-label="Scroll to Work">
              <span>Scroll to explore</span>
              <ChevronDown size={14} />
            </button>
          </div>

          <div ref={frameRef} className="pb-frame" id="work">
            <div className="pb-ftitle">
              <span className="pb-chip pb-chip-glow">
                <Sparkles size={13} />
                Featured Engineering
              </span>
              <h2>
                AI platforms, ETL pipelines &amp; analytics
                <br />
                <span className="pb-grad-text">I&apos;ve built end-to-end.</span>
              </h2>
            </div>

            <a className="pb-card pb-photo pb-c1" data-card data-dx="-1.2" data-dy="-0.6" href={projects[0].href} target="_blank" rel="noreferrer">
              <img src={assetBase + projects[0].image} alt={projects[0].title} width={360} height={300} loading="lazy" />
              <figcaption>
                <span>{projects[0].title}</span>
                <span>{projects[0].count} ↗</span>
              </figcaption>
            </a>

            <a className="pb-card pb-photo pb-c2" data-card data-dx="-1" data-dy="0.7" href={projects[1].href} target="_blank" rel="noreferrer">
              <img src={assetBase + projects[1].image} alt={projects[1].title} width={300} height={250} loading="lazy" />
              <figcaption>
                <span>{projects[1].title}</span>
                <span>{projects[1].count} ↗</span>
              </figcaption>
            </a>

            <a className="pb-card pb-add pb-c3" data-card data-dx="-1.5" data-dy="0.2" href={PROFILE.resumeUrl} target="_blank" rel="noreferrer">
              <FileText size={14} />
              View Resume <b aria-hidden="true">↗</b>
            </a>

            <div className="pb-card pb-tools pb-c4" data-card data-dx="1" data-dy="-0.9">
              <button type="button" className="pb-tool-jump" onClick={gotoStage(ANCHORS.about)} title="Jump to Certifications">
                <Award size={13} /> Microsoft <Key k="4x" />
              </button>
              <button type="button" className="pb-tool-jump" onClick={gotoId("experience")} title="Jump to Telemetry & Stats">
                <Zap size={13} /> DSA <Key k="1.1k+" />
              </button>
              <button type="button" className="pb-tool-jump" onClick={gotoStage(ANCHORS.arsenal)} title="Jump to Technical Arsenal">
                <Layers size={13} /> Skills <Key k="44+" />
              </button>
            </div>

            <button type="button" className="pb-card pb-focus pb-c5 pb-toast-btn" data-card data-dx="1.4" data-dy="-0.2" onClick={gotoId("experience")} title="Jump to Sify ETL & SQL Telemetry Lab">
              <div className="pb-ch">
                <span>ETL automated</span>
                <em>+80%</em>
              </div>
              <div className="pb-etl-wrap">
                <EtlSparkChart />
              </div>
              <div className="pb-axis">
                <span>Airflow · Airbyte</span>
                <span>-45% SQL ↗</span>
              </div>
            </button>

            <div className="pb-card pb-compose pb-c6" data-card data-dx="0" data-dy="1.2">
              <span className="pb-win-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <Terminal size={13} className="pb-prompt-prefix" />
              <span className="pb-compose-text">{TYPED_LINES[typedIdx].slice(0, typed)}</span>
              <i className="pb-caret" aria-hidden="true" />
            </div>

            <button type="button" className="pb-card pb-toast pb-c7 pb-toast-btn" data-card data-dx="1.2" data-dy="0.8" onClick={gotoId("experience")}>
              <b aria-hidden="true">
                <Check size={12} strokeWidth={2.5} />
              </b>
              Sify Technologies · Data Engineering Intern
            </button>
          </div>

          <div ref={memRef} className="pb-pane pb-right" id="about">
            <div className="pb-flow">
              <div className="pb-pills">
                <span className="pb-chip pb-chip-glow">
                  <GraduationCap size={13} />
                  About Me
                </span>
                <span className="pb-meta">B.Tech AI &amp; DS · RMKCET, Chennai</span>
              </div>

              <h2 className="pb-h2">
                I build <span className="pb-grad-text">AI &amp; Data Systems</span>
                <br />
                <span>from ETL pipelines to GenAI apps.</span>
              </h2>

              <p className="pb-p">{PROFILE.bio}</p>

              <div className="pb-focus-list">
                {PROFILE.focusAreas.map((f) => {
                  const tools =
                    f.id === "ml"
                      ? ["Scikit-learn", "Forecasting"]
                      : f.id === "data"
                        ? ["Power BI", "Superset"]
                        : ["TensorFlow", "Computer Vision"]
                  return (
                    <div key={f.id} className="pb-focus-item" style={{ borderColor: f.color + "38" }}>
                      <span className="pb-focus-ico" style={{ background: f.color + "22", color: f.color }}>
                        <FocusIcon id={f.id} />
                      </span>
                      <div className="pb-focus-body">
                        <div className="pb-focus-head">
                          <h4>{f.title}</h4>
                          <div className="pb-focus-tags">
                            {tools.map((t) => (
                              <span key={t} style={{ color: f.color, borderColor: f.color + "35" }}>
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                        <p>{f.note}</p>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="pb-box pb-box-spacious">
                <div className="pb-ch">
                  <span className="pb-ch-ico">
                    <Award size={15} />
                    4x Microsoft Certified · 1,100+ DSA
                  </span>
                  <span className="pb-badge pb-badge-accent">7 Global Certs</span>
                </div>
                <div className="pb-cert-grid">
                  {PROFILE.certifications.map((cert) => (
                    <a
                      key={cert}
                      href={PROFILE.certificationsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="pb-cert-tile"
                    >
                      <span className="pb-cert-ico">
                        <ShieldCheck size={14} />
                      </span>
                      <div className="pb-cert-text">
                        <small>Microsoft Verified</small>
                        <span>{cert}</span>
                      </div>
                    </a>
                  ))}
                </div>
                <div className="pb-keys">
                  <a href={PROFILE.certificationsUrl} target="_blank" rel="noreferrer">
                    <Award size={13} /> View Certifications <Key k="↗" />
                  </a>
                  <a href={PROFILE.resumeUrl} target="_blank" rel="noreferrer">
                    <FileText size={13} /> View Resume <Key k="↗" />
                  </a>
                  <button type="button" onClick={handleCopyEmail}>
                    {copiedEmail ? <Check size={13} /> : <Copy size={13} />} {copiedEmail ? "Copied!" : "Copy Email"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div ref={buildRef} className="pb-pane pb-left" id="arsenal">
            <div className="pb-flow">
              <div className="pb-pills">
                <span className="pb-chip pb-chip-glow">
                  <Code2 size={13} />
                  Technical Arsenal
                </span>
                <span className="pb-meta">44+ Tools · 7 Domains · 3+ Years</span>
              </div>

              <h2 className="pb-h2">
                Tools &amp; frameworks
                <br />
                <span className="pb-grad-text">I use to build production systems.</span>
              </h2>

              <div className="pb-box pb-box-spacious pb-arsenal-panel">
                <div className="pb-stat-aura" style={{ background: `radial-gradient(circle at 100% 0%, ${activeCategory.accent}24, transparent 70%)` }} aria-hidden="true" />
                <div className="pb-proj-accent-bar" style={{ background: `linear-gradient(90deg, ${activeCategory.accent}, ${theme.c2})` }} />
                <div className="pb-ch pb-ch-wrap">
                  <span className="pb-ch-ico" style={{ color: activeCategory.accent }}>
                    <span className="pb-arsenal-dom-ico" style={{ background: activeCategory.accent + "20", borderColor: activeCategory.accent + "48" }}>
                      <SkillIcon id={activeCategory.id} />
                    </span>
                    {activeCategory.label}
                  </span>
                  <span className="pb-badge pb-badge-accent">
                    {activeCategory.count} Production Tools
                  </span>
                </div>

                <div className="pb-seg pb-seg-wrap pb-seg-arsenal" role="tablist" aria-label="Skill categories">
                  {SKILL_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={skillTab === cat.id}
                      className={skillTab === cat.id ? "pb-on" : ""}
                      onClick={() => setSkillTab(cat.id)}
                    >
                      {skillTab === cat.id && (
                        <motion.span
                          layoutId="arsenalPill"
                          className="pb-seg-pill"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                      <span className="pb-seg-label">
                        <SkillIcon id={cat.id} />
                        <span>{cat.label}</span>
                      </span>
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCategory.id}
                    className="pb-arsenal-grid"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                  >
                    {activeCategory.skills.map((sk, i) => {
                      const meta = getTechMeta(sk, activeCategory.accent)
                      const isSpan = activeCategory.skills.length % 2 === 1 && i === activeCategory.skills.length - 1
                      return (
                        <motion.div
                          key={sk}
                          className={"pb-skill-meter" + (isSpan ? " pb-sm-span" : "")}
                          style={{ "--sm-color": meta.color } as React.CSSProperties}
                          initial={{ opacity: 0, y: 10, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: 0.28, delay: i * 0.035, ease: [0.22, 1, 0.36, 1] }}
                          whileHover={{ y: -2, scale: 1.015 }}
                        >
                          <div className="pb-sm-left">
                            <span
                              className="pb-sm-ico"
                              style={{
                                color: meta.color,
                                background: meta.color.startsWith("var") ? "rgba(255,255,255,0.08)" : meta.color + "1c",
                                borderColor: meta.color.startsWith("var") ? "rgba(255,255,255,0.14)" : meta.color + "40",
                              }}
                            >
                              {meta.icon}
                            </span>
                            <div className="pb-sm-info">
                              <span className="pb-sm-title">{sk}</span>
                            </div>
                          </div>
                          {isSpan && (
                            <span className="pb-sm-span-tag">
                              {activeCategory.label} Core
                            </span>
                          )}
                        </motion.div>
                      )
                    })}
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="pb-learning-bar">
                <span className="pb-learning-ico">
                  <Sparkles size={14} />
                </span>
                <div className="pb-learning-body">
                  <strong>Exploring Next</strong>
                  <div className="pb-learning-chips">
                    {PROFILE.learning.split(/,\s*(?:and\s+)?|\s+and\s+/i).filter(Boolean).map((topic) => (
                      <span key={topic} className="pb-learning-chip">
                        {topic.replace(/^and\s+/i, "")}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Spacious Sections Below the 3D Stage */}
      <section className="pb-section" id="projects">
        <div className="pb-wrap">
          <ArchitectureFlow onInspectSkill={handleInspectSkill} />

          <motion.div
            className="pb-sec-head"
            initial={{ opacity: 0, y: 24, clipPath: "inset(0 0 18% 0)" }}
            whileInView={{ opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
          >
            <div>
              <span className="pb-chip pb-chip-glow">
                <Rocket size={13} />
                Portfolio · 6 Builds
              </span>
              <h2 className="pb-sec-title">
                Featured <span className="pb-grad-text">Projects</span>
              </h2>
              <p className="pb-sec-sub">
                Real-world AI, Machine Learning, and Data Science systems I&apos;ve built from scratch.
              </p>
            </div>

            <div className="pb-filter-bar" role="tablist" aria-label="Filter projects">
              {(
                [
                  { id: "All", label: "All (6)", icon: <Layers size={14} /> },
                  { id: "Machine Learning", label: "Machine Learning", icon: <BrainCircuit size={14} /> },
                  { id: "Data Analysis", label: "Data Analysis", icon: <BarChart3 size={14} /> },
                  { id: "Web App", label: "Web App", icon: <Globe size={14} /> },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={projFilter === f.id}
                  className={"pb-filter-btn" + (projFilter === f.id ? " pb-on" : "")}
                  onClick={() => setProjFilter(f.id)}
                >
                  {projFilter === f.id && (
                    <motion.span
                      layoutId="projFilterPill"
                      className="pb-filter-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="pb-filter-label">
                    {f.icon}
                    {f.label}
                  </span>
                </button>
              ))}
              <span className="pb-filter-count" aria-live="polite">
                {filteredProjects.length}/{PROJECTS.length}
              </span>
            </div>
          </motion.div>

          <div className="pb-proj-grid">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((proj, idx) => (
                <motion.div
                  key={proj.id}
                  initial={{ opacity: 0, scale: 0.96, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: -8 }}
                  transition={{ duration: 0.28, delay: idx * 0.03 }}
                >
                  <SpotlightCard className="pb-proj-card" accent={proj.accent} delay={idx * 0.05}>
                    <div className="pb-stat-aura" style={{ background: `radial-gradient(circle at 100% 0%, ${proj.accent}24, transparent 70%)` }} aria-hidden="true" />
                    <div className="pb-proj-accent-bar" style={{ background: `linear-gradient(90deg, ${proj.accent}, ${theme.c2})` }} />
                    <div className="pb-proj-card-top">
                      <span className="pb-proj-icon" style={{ background: proj.accent + "20", color: proj.accent, borderColor: proj.accent + "45" }}>
                        <ProjectIcon id={proj.id} />
                      </span>
                      <div className="pb-proj-cats">
                        <span className="pb-proj-num" style={{ color: proj.accent }}>
                          0{idx + 1}
                        </span>
                        <span className="pb-badge" style={{ color: proj.accent, borderColor: proj.accent + "45", borderWidth: "1px", borderStyle: "solid" }}>
                          {proj.metric}
                        </span>
                        {proj.categories.map((c) => (
                          <span key={c} className="pb-badge">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="pb-proj-preview pb-proj-preview-btn"
                      onClick={() => setSelectedProject(proj)}
                      aria-label={`Open ${proj.title} architecture details`}
                    >
                      <span className="pb-preview-dot" style={{ background: proj.accent, boxShadow: `0 0 8px ${proj.accent}` }} aria-hidden="true" />
                      <span className="pb-preview-tag" style={{ color: proj.accent }}>
                        {previewTag(proj.id)}
                      </span>
                      <ProjectPreviewSvg accent={proj.accent} id={proj.id} />
                      <span className="pb-preview-hint" style={{ color: proj.accent }}>
                        Architecture ↗
                      </span>
                    </button>

                    <h3>
                      <button
                        type="button"
                        className="pb-proj-title-btn"
                        onClick={() => setSelectedProject(proj)}
                      >
                        {proj.title}
                      </button>
                    </h3>
                    <p className="pb-proj-desc">{proj.summary}</p>

                    <ul className="pb-proj-feats">
                      {proj.features.map((feat) => (
                        <li key={feat}>
                          <CheckCircle2 size={13} style={{ color: proj.accent }} />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pb-skill-pills">
                      {proj.stack.map((tech) => (
                        <TechPill key={tech} name={tech} accent={proj.accent} onClick={handleInspectSkill} />
                      ))}
                    </div>

                    <div className="pb-proj-links">
                      {proj.codeUrl && (
                        <a className="pb-btn-ghost" href={proj.codeUrl} target="_blank" rel="noreferrer">
                          <GithubIcon size={14} />
                          View Code
                        </a>
                      )}
                      {proj.demoUrl && (
                        <a className="pb-btn-glow" href={proj.demoUrl} target="_blank" rel="noreferrer">
                          <ExternalLink size={14} />
                          Live Demo
                        </a>
                      )}
                      <button
                        type="button"
                        className="pb-btn-ghost pb-btn-inspect"
                        onClick={() => setSelectedProject(proj)}
                        aria-label={`Inspect ${proj.title} details`}
                      >
                        <Maximize2 size={13} />
                        Details
                      </button>
                    </div>
                  </SpotlightCard>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <TechMatrix
            onInspectProject={setSelectedProject}
            selectedSkill={ecosystemSkill}
            onSelectSkill={setEcosystemSkill}
          />
        </div>
      </section>

      <section className="pb-section pb-section-alt" id="experience">
        <div className="pb-wrap">
          <EngineeringLab onInspectSkill={handleInspectSkill} />

          <motion.div
            className="pb-sec-head"
            initial={{ opacity: 0, y: 24, clipPath: "inset(0 0 18% 0)" }}
            whileInView={{ opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
          >
            <div>
              <span className="pb-chip pb-chip-glow">
                <Briefcase size={13} />
                Journey
              </span>
              <h2 className="pb-sec-title">
                Experience &amp; <span className="pb-grad-text">Education</span>
              </h2>
              <p className="pb-sec-sub">
                My industry internship experience and academic foundation in AI &amp; Data Science.
              </p>
            </div>
          </motion.div>

          <div className="pb-timeline-wrap">
            <div className="pb-timeline-nodes">
              {[
                { id: "journey-school", color: "#34d399", period: "2020 – 2022", title: "Higher Secondary (98% CS)" },
                { id: "journey-rmkcet", color: "#a855f7", period: "2023 – 2027", title: "RMKCET B.Tech AI & DS" },
                { id: "journey-sify", color: "#22d3ee", period: "Jun – Jul 2026", title: "Sify Technologies Intern" },
              ].map((node, idx) => (
                <motion.button
                  key={node.id}
                  type="button"
                  onClick={gotoId(node.id)}
                  style={{ "--tl-c": node.color } as React.CSSProperties}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.42, delay: idx * 0.09, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <i />
                  <strong>{node.period}</strong> · {node.title}
                </motion.button>
              ))}
            </div>
            <div className="pb-timeline-beam-track" aria-hidden="true">
              <motion.div
                className="pb-timeline-beam"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
              <span className="pb-timeline-photon" />
            </div>
          </div>

          <div className="pb-journey-grid">
            {JOURNEY.map((item, idx) => (
              <SpotlightCard key={item.id} id={"journey-" + item.id} className="pb-journey-card" accent={item.accent} delay={idx * 0.08}>
                <div className="pb-stat-aura" style={{ background: `radial-gradient(circle at 100% 0%, ${item.accent}24, transparent 70%)` }} aria-hidden="true" />
                <div className="pb-proj-accent-bar" style={{ background: `linear-gradient(90deg, ${item.accent}, ${theme.c2})` }} />
                <div className="pb-journey-top">
                  <span className="pb-proj-icon" style={{ background: item.accent + "20", color: item.accent, borderColor: item.accent + "45" }}>
                    {item.kind === "Experience" ? <Briefcase size={18} /> : item.id === "rmkcet" ? <GraduationCap size={18} /> : <Award size={18} />}
                  </span>
                  <span className="pb-badge" style={{ color: item.accent, borderColor: item.accent + "45", borderWidth: "1px", borderStyle: "solid" }}>
                    {item.badge}
                  </span>
                </div>

                <h3>{item.title}</h3>
                <div className="pb-journey-org">{item.org}</div>

                <div className="pb-journey-meta">
                  <span>
                    <MapPin size={12} /> {item.location}
                  </span>
                  <span>
                    <Calendar size={12} /> {item.period}
                  </span>
                </div>

                <JourneyMetrics id={item.id} accent={item.accent} />

                <p className="pb-proj-desc">{item.summary}</p>

                <ul className="pb-proj-feats">
                  {item.highlights.map((h) => (
                    <li key={h}>
                      <CheckCircle2 size={13} style={{ color: item.accent }} />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <div className="pb-skill-pills">
                  {item.tags.map((t) => (
                    <TechPill key={t} name={t} accent={item.accent} onClick={handleInspectSkill} />
                  ))}
                </div>
              </SpotlightCard>
            ))}
          </div>

          <div className="pb-stats-grid" id="stats">
            {PROFILE.stats.map((st, idx) => (
              <SpotlightCard key={st.id} as="div" className="pb-stat-card" accent={st.accent} delay={idx * 0.06}>
                <div className="pb-proj-accent-bar" style={{ background: `linear-gradient(90deg, ${st.accent}, ${theme.c2})` }} />
                <div className="pb-stat-aura" style={{ background: `radial-gradient(circle at 100% 0%, ${st.accent}26, transparent 70%)` }} aria-hidden="true" />
                <span className="pb-proj-icon" style={{ background: st.accent + "20", color: st.accent, borderColor: st.accent + "45" }}>
                  <StatIcon id={st.id} />
                </span>
                <div className="pb-stat-val">
                  <AnimatedCounter value={st.value} />
                </div>
                <div className="pb-stat-lbl">{st.label}</div>
                <div className="pb-stat-sub">{st.sub}</div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      <footer className="pb-footer" id="contact">
        <div className="pb-wrap">
          <div className="pb-fmain">
            <motion.div
              className="pb-fcall"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55 }}
            >
              <span className="pb-chip pb-chip-glow">
                <Mail size={13} />
                Get In Touch
              </span>
              <h2 className="pb-sec-title">
                Let&apos;s <span className="pb-grad-text">connect.</span>
              </h2>
              <p className="pb-sec-sub">
                I&apos;m an AI &amp; Data Science undergraduate open to AI Engineering, Machine Learning, and Data Science internships, opportunities, and technical collaborations.
              </p>

              <div className="pb-contact-cards">
                <motion.div
                  className="pb-contact-tile"
                  initial={{ opacity: 0, x: -14 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.42, delay: 0.05 }}
                >
                  <Mail size={16} />
                  <div>
                    <small>Email</small>
                    <a href={gmailComposeUrl} target="_blank" rel="noreferrer" onClick={handleEmailMe}>
                      {email}
                    </a>
                  </div>
                  <button type="button" className="pb-copy-btn" onClick={handleCopyEmail} aria-label="Copy email address">
                    {copiedEmail ? <Check size={14} /> : <Copy size={14} />}
                  </button>
                </motion.div>
                <motion.div
                  className="pb-contact-tile"
                  initial={{ opacity: 0, x: -14 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.42, delay: 0.13 }}
                >
                  <MapPin size={16} />
                  <div>
                    <small>Location &amp; Timezone</small>
                    <span>{PROFILE.location} · {istTime} IST (UTC+5:30)</span>
                  </div>
                </motion.div>
                <motion.div
                  className="pb-contact-tile pb-contact-avail"
                  initial={{ opacity: 0, x: -14 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.42, delay: 0.21 }}
                >
                  <Sparkles size={16} />
                  <div>
                    <small>
                      Availability <b className="pb-avail-dot" aria-hidden="true" />
                    </small>
                    <span>AI &amp; DS Student · Open to Internships &amp; Roles (AI · ML · Data Science)</span>
                  </div>
                </motion.div>
              </div>

              <div className="pb-factions">
                <a className="pb-mini-cta" href={PROFILE.github} target="_blank" rel="noreferrer">
                  <GithubIcon size={15} />
                  GitHub
                </a>
                <a className="pb-mini-cta" href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                  <LinkedinIcon size={15} />
                  LinkedIn
                </a>
                <a className="pb-mini-cta" href={PROFILE.resumeUrl} target="_blank" rel="noreferrer">
                  <FileText size={15} />
                  Resume
                </a>
                <a className="pb-mini-cta" href={PROFILE.certificationsUrl} target="_blank" rel="noreferrer">
                  <Award size={15} />
                  Certifications
                </a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.1 }}
            >
              <ContactForm recipientEmail={email} onToast={showToast} />
            </motion.div>
          </div>

          <div className="pb-fbar">
            <span>
              © 2026 <strong style={{ color: "#f3f4fa" }}>{name}</strong> · AI &amp; Data Science Portfolio
            </span>
            <a href="#top" className="pb-backtop" onClick={gotoStage(0)}>
              Back to top <ArrowUp size={14} />
            </a>
          </div>
        </div>
      </footer>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onJumpStage={scrollToStagePos}
        onJumpId={scrollToId}
        onInspectProject={(p) => {
          scrollToId("projects")
          setSelectedProject(p)
        }}
        onCopyEmail={handleCopyEmail}
      />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onSelectProject={setSelectedProject}
        onInspectSkill={handleInspectSkill}
      />

      <AnimatePresence>
        {belowStage && (
          <motion.button
            type="button"
            className="pb-top-fab"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Scroll back to top"
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.9 }}
            transition={{ duration: 0.22 }}
          >
            <ArrowUp size={16} />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toastMsg && (
          <motion.div
            className="pb-copy-toast"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
          >
            <Check size={14} />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const SANS = "'Plus Jakarta Sans', Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
const DISPLAY = "'Space Grotesk', 'Plus Jakarta Sans', Inter, ui-sans-serif, system-ui, sans-serif"
const MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"

const CSS =
  ".pb-root{--pb-c1:#22d3ee;--pb-c2:#a855f7;--pb-c3:#f43f8e;--pb-ink:#04050c;--pb-page:#0a0d20;--pb-glow1:rgba(34,211,238,.24);--pb-glow2:rgba(168,85,247,.26);--pb-text:#f3f4fa;--pb-mute:#9ca1ba;--pb-card:rgba(12,15,32,.88);--pb-line:rgba(255,255,255,.11);--pb-k:1;--pb-pull:0;" +
  "position:relative;width:100%;background:var(--pb-ink);color:var(--pb-text);font-family:" +
  SANS +
  ";-webkit-font-smoothing:antialiased;overflow-x:clip}" +
  ".pb-root *{box-sizing:border-box}" +
  ".pb-root img{max-width:none;display:block}" +
  ".pb-root :where(a,button){color:inherit;text-decoration:none;font:inherit;background:none;border:0;padding:0;cursor:pointer}" +
  ".pb-root :where(h1,h2,h3,h4,p,figure,ul){margin:0}" +
  ".pb-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
  ".pb-track{position:relative}" +
  ".pb-stage{position:sticky;top:0;overflow:hidden;width:100%}" +
  ".pb-page{position:absolute;inset:0;background:radial-gradient(90% 80% at 15% 15%,var(--pb-glow1),transparent 55%),radial-gradient(85% 80% at 85% 85%,var(--pb-glow2),transparent 55%),var(--pb-page);opacity:var(--pb-pull)}" +
  ".pb-page::after{content:'';position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.038) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.038) 1px,transparent 1px);background-size:48px 48px}" +
  ".pb-clip{position:absolute;inset:0;overflow:hidden}" +
  ".pb-ink{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,transparent 48%,rgba(2,3,8,.68) 100%),radial-gradient(55% 60% at 18% 18%,rgba(34,211,238,.11),transparent 62%),radial-gradient(55% 60% at 82% 78%,rgba(168,85,247,.12),transparent 62%),radial-gradient(120% 90% at 50% 70%,#0d1128 0%,var(--pb-ink) 66%)}" +
  ".pb-ink::after{content:'';position:absolute;inset:0;background-image:radial-gradient(rgba(34,211,238,.13) 1px,transparent 1px),linear-gradient(rgba(255,255,255,.022) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.022) 1px,transparent 1px);background-size:48px 48px,48px 48px,48px 48px;mask-image:radial-gradient(circle at 50% 50%,#000 26%,transparent 82%);-webkit-mask-image:radial-gradient(circle at 50% 50%,#000 26%,transparent 82%)}" +
  ".pb-orb{position:absolute;border-radius:50%;pointer-events:none;opacity:.68;transition:background .6s ease}" +
  ".pb-orb-1{width:56vw;height:56vw;left:-16vw;top:-18vw;background:radial-gradient(circle,var(--pb-glow1) 0%,transparent 68%)}" +
  ".pb-orb-2{width:58vw;height:58vw;right:-18vw;bottom:-20vw;background:radial-gradient(circle,var(--pb-glow2) 0%,transparent 68%)}" +
  ".pb-reticle{position:absolute;left:50%;top:50%;width:min(82vmin,740px);height:min(82vmin,740px);transform:translate(-50%,-50%);pointer-events:none;opacity:calc(.56 * (1 - var(--pb-pull)));animation:pb-spin 72s linear infinite}" +
  ".pb-headline,.pb-gl{position:absolute;inset:0;width:100%;height:100%;display:block}" +
  ".pb-grad-text{background:linear-gradient(95deg,#38e8ff,#b77bff,#ff5aa5);-webkit-background-clip:text;background-clip:text;color:transparent}" +
  /* cursor halo, nanotech stealth pointer & spotlight cards */
  "html.pb-nanocur,html.pb-nanocur *{cursor:none !important}" +
  "html.pb-nanocur input,html.pb-nanocur textarea,html.pb-nanocur [contenteditable='true']{cursor:text !important}" +
  "html.pb-nanocur select{cursor:pointer !important}" +
  "html.pb-nanocur button:disabled,html.pb-nanocur input:disabled,html.pb-nanocur textarea:disabled{cursor:not-allowed !important}" +
  ".pb-cursor-halo{position:fixed;left:0;top:0;width:320px;height:320px;margin:-160px 0 0 -160px;border-radius:50%;pointer-events:none;z-index:2;background:radial-gradient(circle,var(--pb-glow1) 0%,var(--pb-glow2) 32%,transparent 68%);transition:opacity .22s}" +
  ".pb-cur-ring,.pb-cur-core{position:fixed;left:0;top:0;pointer-events:none;opacity:0;will-change:transform,opacity}" +
  ".pb-cur-ring{z-index:9998;width:32px;height:32px;margin:-11px 0 0 -11px;transition:opacity .16s ease}" +
  ".pb-cur-ring svg{width:100%;height:100%;display:block;transition:transform .2s cubic-bezier(.22,1,.36,1)}" +
  ".pb-cur-ring .pb-cur-orbit{transform-origin:16px 16px;animation:pb-cur-spin 10s linear infinite}" +
  ".pb-cur-ring .pb-cur-ticks{opacity:.38;transition:opacity .2s}" +
  ".pb-cur-ring[data-vis='1']{opacity:.78}" +
  ".pb-cur-ring[data-state='link'] svg{transform:scale(.82)}" +
  ".pb-cur-ring[data-state='link'] .pb-cur-ticks{opacity:.95}" +
  ".pb-cur-ring[data-state='card'] svg{transform:scale(1.18)}" +
  ".pb-cur-ring[data-state='canvas'] svg{transform:scale(1.08)}" +
  ".pb-cur-ring[data-state='canvas'] .pb-cur-ticks{opacity:.9}" +
  ".pb-cur-ring[data-state='text']{opacity:0}" +
  ".pb-cur-ring[data-down='1'] svg{transform:scale(.68) !important}" +
  ".pb-cur-core{z-index:9999;width:22px;height:22px;margin:-1.5px 0 0 -1.5px;transition:opacity .12s ease}" +
  ".pb-cur-core[data-vis='1']{opacity:1}" +
  ".pb-cur-core[data-state='text']{opacity:0}" +
  ".pb-cur-arrow{display:block;transform-origin:1.5px 1.5px;transition:transform .16s cubic-bezier(.22,1,.36,1),opacity .14s ease}" +
  ".pb-cur-core[data-state='link'] .pb-cur-arrow{transform:scale(1.08)}" +
  ".pb-cur-core[data-down='1'] .pb-cur-arrow{transform:scale(.86)}" +
  ".pb-cur-ibeam{display:none}" +
  ".pb-cur-ripple{position:fixed;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;pointer-events:none;z-index:9997;border:1.5px solid var(--pb-c1);animation:pb-cur-ripple .42s cubic-bezier(.22,1,.36,1) forwards}" +
  ".pb-spot-card{--mx:50%;--my:50%;--rx:0deg;--ry:0deg;contain:layout style;transform:perspective(900px) rotateX(var(--rx)) rotateY(var(--ry));transition:transform .22s cubic-bezier(.2,.8,.2,1),border-color .25s,box-shadow .25s;height:100%}" +
  ".pb-spot-card::before,.pb-spot-card::after{content:'';position:absolute;width:12px;height:12px;pointer-events:none;opacity:0;z-index:3;transition:opacity .25s,transform .25s cubic-bezier(.22,1,.36,1)}" +
  ".pb-spot-card::before{top:8px;left:8px;border-top:2px solid var(--spot-accent,var(--pb-c1));border-left:2px solid var(--spot-accent,var(--pb-c1));border-top-left-radius:4px;transform:translate(-3px,-3px)}" +
  ".pb-spot-card::after{bottom:8px;right:8px;border-bottom:2px solid var(--spot-accent,var(--pb-c1));border-right:2px solid var(--spot-accent,var(--pb-c1));border-bottom-right-radius:4px;transform:translate(3px,3px)}" +
  ".pb-spot-card[data-hover]::before,.pb-spot-card[data-hover]::after{opacity:.9;transform:none}" +
  ".pb-spot-card[data-hover]{transform:perspective(900px) rotateX(var(--rx)) rotateY(var(--ry)) translateY(-4px);border-color:color-mix(in srgb,var(--spot-accent,var(--pb-c1)) 55%,rgba(255,255,255,.22));box-shadow:0 24px 56px -22px rgba(0,0,0,.84),0 0 32px -14px var(--spot-accent,var(--pb-glow1))}" +
  ".pb-spot-glow{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .25s;background:radial-gradient(320px circle at var(--mx) var(--my),color-mix(in srgb,var(--spot-accent,var(--pb-c1)) 14%,transparent),transparent 65%)}" +
  ".pb-spot-card[data-hover] .pb-spot-glow{opacity:1}" +
  ".pb-scroll-cue{display:inline-flex;align-items:center;gap:6px;margin-top:calc(16px * var(--pb-k));font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--pb-mute);animation:pb-bounce 2.2s ease-in-out 3.6s infinite;transition:color .2s,opacity 1.2s cubic-bezier(.16,1,.3,1)}" +
  ".pb-scroll-cue:hover{color:var(--pb-c1)}" +
  ".pb-seg button{position:relative;display:inline-flex;align-items:center;gap:6px;height:calc(30px * var(--pb-k));padding:0 calc(11px * var(--pb-k));border-radius:calc(8px * var(--pb-k));font-size:calc(12px * var(--pb-k));color:var(--pb-mute);transition:color .25s}" +
  ".pb-seg button.pb-on{color:#fff}" +
  ".pb-seg-pill,.pb-filter-pill{position:absolute;inset:0;border-radius:inherit;background:linear-gradient(135deg,color-mix(in srgb,var(--pb-c1) 26%,transparent),color-mix(in srgb,var(--pb-c2) 26%,transparent));box-shadow:inset 0 0 0 1px rgba(255,255,255,.22);z-index:0}" +
  ".pb-seg-label,.pb-filter-label{position:relative;z-index:1;display:inline-flex;align-items:center;gap:6px}" +
  ".pb-filter-btn{position:relative;display:inline-flex;align-items:center;gap:7px;padding:9px 14px;border-radius:10px;font-size:13px;color:var(--pb-mute);transition:color .2s}" +
  ".pb-filter-btn.pb-on{color:#fff}" +
  ".pb-hero-metrics{display:flex;flex-wrap:wrap;gap:calc(8px * var(--pb-k));margin-top:calc(12px * var(--pb-k))}" +
  ".pb-hm-pill{display:inline-flex;align-items:center;gap:calc(6px * var(--pb-k));padding:calc(4px * var(--pb-k)) calc(10px * var(--pb-k));border-radius:calc(8px * var(--pb-k));background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.09);font-size:max(11px,calc(11.5px * var(--pb-k)));color:#cfd4ea;white-space:nowrap;transition:transform .2s,border-color .2s,background .2s}" +
  ".pb-hm-pill:hover{transform:translateY(-1px);background:rgba(255,255,255,.08);border-color:rgba(34,211,238,.36)}" +
  ".pb-hm-pill strong{font-weight:700}" +
  ".pb-tool-jump{display:inline-flex;align-items:center;gap:calc(7px * var(--pb-k));height:calc(30px * var(--pb-k));padding:0 calc(8px * var(--pb-k)) 0 calc(10px * var(--pb-k));border-radius:calc(9px * var(--pb-k));background:rgba(255,255,255,.06);color:#ecebf1;transition:background .2s,transform .2s}" +
  ".pb-tool-jump:hover{background:rgba(255,255,255,.13);transform:translateY(-1px)}" +
  ".pb-toast-btn{cursor:pointer;transition:transform .2s,border-color .2s,box-shadow .2s}" +
  ".pb-toast-btn:hover{transform:translateY(-2px);border-color:var(--pb-c1);box-shadow:0 18px 40px -16px var(--pb-glow1)}" +
  ".pb-timeline-wrap{display:flex;flex-direction:column;gap:12px;margin-bottom:24px}" +
  ".pb-timeline-nodes{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px}" +
  ".pb-timeline-nodes button{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:99px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09);font-size:12px;color:#cfd4eb;transition:transform .2s,border-color .2s,background .2s}" +
  ".pb-timeline-nodes button:hover{transform:translateY(-2px);background:rgba(255,255,255,.09);border-color:color-mix(in srgb,var(--tl-c,var(--pb-c1)) 55%,transparent);color:#fff}" +
  ".pb-timeline-nodes i{width:7px;height:7px;border-radius:50%;background:var(--tl-c,var(--pb-c1));box-shadow:0 0 8px var(--tl-c,var(--pb-c1))}" +
  ".pb-timeline-nodes strong{color:#fff;font-weight:600}" +
  ".pb-timeline-beam-track{position:relative;height:2px;width:100%;border-radius:99px;background:rgba(255,255,255,.06);overflow:hidden}" +
  ".pb-timeline-beam{height:100%;width:100%;border-radius:99px;transform-origin:left;background:linear-gradient(90deg,#34d399,var(--pb-c2),var(--pb-c1))}" +
  ".pb-timeline-photon{position:absolute;top:0;left:0;width:84px;height:100%;border-radius:99px;background:linear-gradient(90deg,transparent,#fff,var(--pb-c1),transparent);animation:pb-photon 3.2s cubic-bezier(.4,0,.2,1) infinite}" +
  ".pb-timeline-nodes i{animation:pb-blink 2.4s ease-in-out infinite}" +
  ".pb-arch-status{margin-top:16px;padding:12px 16px;border-radius:12px;background:rgba(255,255,255,.035);border:1px solid color-mix(in srgb,var(--node-accent,var(--pb-c1)) 36%,rgba(255,255,255,.1));display:flex;flex-wrap:wrap;align-items:center;gap:12px}" +
  ".pb-arch-status-tag{padding:4px 10px;border-radius:7px;border:1px solid;font-size:11.5px;font-weight:700;white-space:nowrap}" +
  ".pb-arch-status-detail{font-size:13px;color:#cdd2e8}" +
  ".pb-arch-status-detail strong{color:#fff}" +
  ".pb-matrix-summary{display:flex;flex-wrap:wrap;gap:8px}" +
  ".pb-matrix-summary span{padding:7px 13px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);font-size:12.5px;font-weight:600;color:#e6e9f8}" +
  ".pb-matrix-card.pb-mc-highlight{border-color:color-mix(in srgb,var(--spot-accent,var(--pb-c1)) 46%,rgba(255,255,255,.16));box-shadow:0 20px 54px -22px var(--spot-accent,var(--pb-glow1))}" +
  ".pb-filter-count{display:inline-flex;align-items:center;padding:0 11px;border-radius:8px;background:rgba(255,255,255,.06);font-size:12px;font-weight:700;color:var(--pb-c1)}" +
  ".pb-win-dots{display:inline-flex;align-items:center;gap:5px;margin-right:4px}" +
  ".pb-win-dots i{width:8px;height:8px;border-radius:50%;display:block;background:#ff5f56}" +
  ".pb-win-dots i:nth-child(2){background:#ffbd2e}" +
  ".pb-win-dots i:nth-child(3){background:#27c93f}" +
  ".pb-tech-pill{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:8px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.11);font-size:12px;color:#e8eaf8;transition:background .2s,transform .2s}" +
  ".pb-tech-pill:hover{background:rgba(255,255,255,.1);transform:translateY(-1px)}" +
  ".pb-tech-ico{display:inline-flex;align-items:center;justify-content:center;flex:none}" +
  ".pb-cert-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}" +
  ".pb-cert-tile{position:relative;overflow:hidden;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:11px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.09);color:#e8eaf6;transition:transform .22s,border-color .22s,background .22s,box-shadow .22s}" +
  ".pb-cert-tile::after{content:'';position:absolute;top:0;bottom:0;left:0;width:45%;background:linear-gradient(105deg,transparent 20%,rgba(255,255,255,.16) 50%,transparent 80%);transform:translateX(-170%) skewX(-18deg);pointer-events:none;transition:transform .6s cubic-bezier(.2,.8,.2,1)}" +
  ".pb-cert-tile:hover::after{transform:translateX(320%) skewX(-18deg)}" +
  ".pb-cert-tile:hover{transform:translateY(-2px);background:rgba(255,255,255,.085);border-color:rgba(34,211,238,.42);box-shadow:0 12px 26px -16px var(--pb-glow1)}" +
  ".pb-cert-ico{width:28px;height:28px;border-radius:8px;background:rgba(34,211,238,.12);border:1px solid rgba(34,211,238,.28);color:var(--pb-c1);display:grid;place-items:center;flex:none;transition:transform .22s,box-shadow .22s}" +
  ".pb-cert-tile:hover .pb-cert-ico{transform:scale(1.08);box-shadow:0 0 12px -3px var(--pb-c1)}" +
  ".pb-cert-text{display:flex;flex-direction:column;gap:1px;min-width:0}" +
  ".pb-cert-text small{font-size:10px;font-weight:600;letter-spacing:.04em;color:var(--pb-c1);text-transform:uppercase}" +
  ".pb-cert-text span{font-size:12px;font-weight:600;color:#eef0fa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".pb-proj-preview{position:relative;width:100%;height:48px;border-radius:11px;background-color:rgba(255,255,255,.03);background-image:linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px);background-size:14px 14px;border:1px solid rgba(255,255,255,.08);padding:5px 12px;display:flex;align-items:center;gap:10px;overflow:hidden;transition:border-color .2s,background-color .2s,box-shadow .2s}" +
  ".pb-proj-preview-btn:hover{border-color:rgba(34,211,238,.42);background-color:rgba(255,255,255,.055);box-shadow:inset 0 0 22px -12px var(--pb-glow1)}" +
  ".pb-preview-tag{font-size:10.5px;font-weight:700;letter-spacing:.04em;white-space:nowrap;flex:none}" +
  ".pb-preview-hint{position:absolute;right:8px;padding:2px 8px;border-radius:6px;background:rgba(9,11,22,.88);border:1px solid rgba(255,255,255,.14);font-size:10.5px;font-weight:600;opacity:0;transform:translateX(4px);transition:opacity .2s,transform .2s;pointer-events:none}" +
  ".pb-proj-preview-btn:hover .pb-preview-hint{opacity:1;transform:none}" +
  ".pb-preview-dot{width:7px;height:7px;border-radius:50%;flex:none;animation:pb-blink 2.2s ease-in-out infinite}" +
  ".pb-card-spark{width:100%;height:100%;transition:transform .28s cubic-bezier(.22,1,.36,1)}" +
  ".pb-proj-preview-btn:hover .pb-card-spark{transform:scale(1.03)}" +
  ".pb-spark-draw{stroke-dasharray:320;stroke-dashoffset:0;animation:pb-spark-draw 4.5s ease-in-out infinite}" +
  ".pb-spark-flow{animation:pb-dash 3s linear infinite}" +
  ".pb-j-metrics{display:grid;gap:8px}" +
  ".pb-j-metric{padding:9px 10px;border-radius:10px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);display:flex;flex-direction:column;gap:2px;transition:transform .22s,border-color .22s,background .22s}" +
  ".pb-j-metric:hover{transform:translateY(-2px);background:rgba(255,255,255,.075);border-color:rgba(34,211,238,.36)}" +
  ".pb-j-metric strong{font-size:16px;font-weight:700;line-height:1.1}" +
  ".pb-j-metric span{font-size:10.5px;color:var(--pb-mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  /* nav */
  ".pb-nav{position:fixed;top:calc(14px * var(--pb-k) + env(safe-area-inset-top,0px));left:0;right:0;display:flex;justify-content:center;padding:0 env(safe-area-inset-right,0px) 0 env(safe-area-inset-left,0px);z-index:40;pointer-events:none}" +
  ".pb-pill{pointer-events:auto;display:flex;align-items:center;gap:calc(10px * var(--pb-k));min-height:44px;height:calc(48px * var(--pb-k));padding:0 7px;border-radius:15px;background:rgba(12,15,32,.92);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 20px 52px -14px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,255,255,.14);font-size:max(12.5px,calc(13px * var(--pb-k)));white-space:nowrap;max-width:calc(100vw - 20px)}" +
  ".pb-brand-btn{display:inline-flex;align-items:center;gap:calc(8px * var(--pb-k));min-height:34px;height:calc(36px * var(--pb-k));padding:0 calc(10px * var(--pb-k)) 0 5px;border-radius:11px;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.11);color:#eef0fa;transition:all .25s}" +
  ".pb-brand-btn:hover,.pb-brand-btn[aria-expanded=true]{background:rgba(255,255,255,.1);border-color:color-mix(in srgb,var(--pb-c1) 45%,transparent);box-shadow:0 0 18px -6px var(--pb-glow1)}" +
  ".pb-brand-mark{font-family:" + DISPLAY + ";display:grid;place-items:center;width:calc(27px * var(--pb-k));height:calc(27px * var(--pb-k));border-radius:calc(8px * var(--pb-k));background:linear-gradient(135deg,var(--pb-c1),var(--pb-c2),var(--pb-c3));color:#05060f;font-size:calc(11px * var(--pb-k));font-weight:800;letter-spacing:.02em;box-shadow:0 4px 14px -2px var(--pb-glow1);flex:none}" +
  ".pb-brand-mark-lg{width:38px;height:38px;border-radius:11px;font-size:14px}" +
  ".pb-brand-chev{color:var(--pb-mute);transition:transform .25s}" +
  ".pb-brand-btn[aria-expanded=true] .pb-brand-chev{transform:rotate(180deg);color:var(--pb-c1)}" +
  ".pb-nav-links{display:flex;align-items:center;gap:calc(2px * var(--pb-k));padding:calc(3px * var(--pb-k));border-radius:calc(12px * var(--pb-k));background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.06)}" +
  ".pb-nav-right{display:flex;align-items:center;gap:calc(7px * var(--pb-k))}" +
  ".pb-cmd-btn{display:inline-flex;align-items:center;gap:6px;min-height:34px;height:calc(35px * var(--pb-k));padding:0 10px;border-radius:10px;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.12);color:#d7daf0;font-size:12px;font-weight:500;transition:all .2s}" +
  ".pb-cmd-btn:hover{background:rgba(255,255,255,.11);border-color:rgba(34,211,238,.42);color:#fff;transform:translateY(-1px)}" +
  ".pb-cmd-btn kbd{padding:1px 5px;border-radius:4px;background:rgba(255,255,255,.1);font-size:10px;color:var(--pb-c1)}" +
  ".pb-tech-btn{cursor:pointer;transition:transform .18s,background .2s,border-color .2s,box-shadow .2s}" +
  ".pb-tech-btn:hover{border-color:rgba(34,211,238,.52) !important;box-shadow:0 8px 18px -10px var(--pb-glow1)}" +
  ".pb-topic-chips{display:flex;flex-wrap:wrap;gap:6px}" +
  ".pb-topic-chip{padding:3px 9px;border-radius:7px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);font-size:11px;font-weight:500;color:#c7cce3;transition:all .18s}" +
  ".pb-topic-chip:hover{background:rgba(255,255,255,.11);color:#fff}" +
  ".pb-topic-chip.pb-tc-on{background:rgba(34,211,238,.16);border-color:rgba(34,211,238,.48);color:var(--pb-c1);font-weight:600}" +
  ".pb-lab-delta{padding:9px 13px;border-radius:10px;border:1px solid;font-size:12px;font-weight:600;transition:all .25s}" +
  ".pb-modal-kbd-hint{font-size:11px;color:var(--pb-mute);padding:0 4px}" +
  "@media (max-width:640px){.pb-cmd-btn kbd,.pb-modal-kbd-hint{display:none}.pb-cmd-btn{padding:0 9px}}" +
  "@media (hover:none),(pointer:coarse){.pb-cmd-btn kbd,.pb-modal-kbd-hint{display:none}}" +
  ".pb-top-fab{position:fixed;right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:35;width:40px;height:40px;border-radius:11px;display:grid;place-items:center;background:rgba(13,16,32,.94);border:1px solid rgba(255,255,255,.16);color:var(--pb-c1);box-shadow:0 14px 36px -10px rgba(0,0,0,.85);transition:transform .2s,border-color .2s}" +
  ".pb-top-fab:hover{transform:translateY(-3px);border-color:var(--pb-c1)}" +
  ".pb-copy-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));max-width:calc(100vw - 28px);transform:translateX(-50%);z-index:65;display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:12px;background:rgba(13,16,32,.95);border:1px solid rgba(52,211,153,.45);color:#e8faf2;font-size:13px;box-shadow:0 20px 50px -12px rgba(0,0,0,.85)}" +
  ".pb-copy-toast svg{color:#34d399}" +
  ".pb-brand-btn:focus-visible,.pb-root a:focus-visible,.pb-root button:focus-visible{outline:2px solid var(--pb-c1);outline-offset:2px}" +
  ".pb-root input:focus-visible,.pb-root textarea:focus-visible{outline:none}" +
  ".pb-top-progress{position:fixed;top:0;left:0;right:0;height:2.5px;z-index:50;pointer-events:none;background:rgba(255,255,255,.04)}" +
  ".pb-top-progress-fill{width:100%;height:100%;transform-origin:left;transform:scaleX(0);background:linear-gradient(90deg,var(--pb-c1),var(--pb-c2),var(--pb-c3))}" +
  /* Engineering Telemetry Lab */
  ".pb-lab-panel{contain:layout style;padding:30px;border-radius:24px;margin-bottom:68px;background:linear-gradient(165deg,rgba(18,22,44,.94),rgba(7,9,19,.98));border:1px solid rgba(255,255,255,.14);box-shadow:0 32px 90px -24px rgba(0,0,0,.88),inset 0 1px 0 rgba(255,255,255,.14)}" +
  ".pb-lab-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:18px;margin-bottom:24px}" +
  ".pb-lab-head h3{font-family:" + DISPLAY + ";font-size:25px;font-weight:600;color:#fff;letter-spacing:-.025em;margin-top:10px}" +
  ".pb-lab-body{display:flex;flex-direction:column;gap:20px}" +
  ".pb-lab-etl{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:24px;align-items:center}" +
  ".pb-lab-col{display:flex;flex-direction:column;gap:16px}" +
  ".pb-lab-subhead{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;font-size:14px;font-weight:600;color:#e8eaf6}" +
  ".pb-lab-subhead span{display:inline-flex;align-items:center;gap:8px;color:var(--pb-c1)}" +
  ".pb-toggle-group{display:inline-flex;padding:3px;border-radius:9px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1)}" +
  ".pb-toggle-group button{padding:6px 12px;border-radius:7px;font-size:12px;color:var(--pb-mute);transition:all .2s}" +
  ".pb-toggle-group button.pb-tog-on{background:linear-gradient(135deg,var(--pb-c1),var(--pb-c2));color:#05060f;font-weight:700}" +
  ".pb-bench-list{display:flex;flex-direction:column;gap:14px}" +
  ".pb-bench-row{display:flex;flex-direction:column;gap:8px}" +
  ".pb-bench-lbl{display:flex;justify-content:space-between;font-size:12.5px;color:#cbd0e4}" +
  ".pb-bench-lbl strong{color:#fff}" +
  ".pb-eq-track{display:grid;grid-template-columns:repeat(20,minmax(0,1fr));gap:4px;height:14px;padding:3px 4px;border-radius:8px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07)}" +
  ".pb-eq-cell{border-radius:2.5px;transition:transform .24s cubic-bezier(.22,1,.36,1),opacity .22s}" +
  ".pb-lab-cards-4{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}" +
  ".pb-lab-kpi{padding:16px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09);display:flex;flex-direction:column;gap:6px;transition:border-color .22s,background .22s,box-shadow .22s}" +
  ".pb-lab-kpi:hover{background:rgba(255,255,255,.075);border-color:rgba(34,211,238,.4);box-shadow:0 16px 36px -18px var(--pb-glow1)}" +
  ".pb-lab-kpi svg{color:var(--pb-c1)}" +
  ".pb-lab-kpi strong{font-size:26px;font-weight:700;color:#fff;line-height:1}" +
  ".pb-lab-kpi span{font-size:12px;color:var(--pb-mute)}" +
  ".pb-trace-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}" +
  ".pb-trace-step{position:relative;overflow:hidden;text-align:left;padding:16px;border-radius:14px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.09);display:flex;flex-direction:column;gap:8px;transition:all .25s}" +
  ".pb-trace-step.pb-trace-on{background:rgba(34,211,238,.08);border-color:rgba(34,211,238,.45);box-shadow:0 16px 36px -18px var(--pb-glow1)}" +
  ".pb-trace-ring{position:absolute;inset:0;border-radius:inherit;border:1.5px solid rgba(34,211,238,.6);pointer-events:none;box-shadow:inset 0 0 24px -10px rgba(34,211,238,.35)}" +
  ".pb-trace-top{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--pb-c1);font-weight:700}" +
  ".pb-trace-top em{font-style:normal;color:var(--pb-mute);font-family:ui-monospace,monospace}" +
  ".pb-trace-step strong{font-size:14px;color:#fff}" +
  ".pb-trace-step p{font-size:12px;line-height:1.45;color:#a9adc4}" +
  ".pb-ring-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}" +
  ".pb-mastery-split{display:grid;grid-template-columns:minmax(0,0.85fr) minmax(0,1.45fr);gap:20px;align-items:stretch}" +
  ".pb-mastery-right{display:flex;flex-direction:column;gap:14px;justify-content:space-between}" +
  ".pb-radar-box{padding:16px 18px;border-radius:16px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09);display:flex;flex-direction:column;align-items:center;gap:8px}" +
  ".pb-radar-head{width:100%;display:flex;justify-content:space-between;align-items:center;font-size:12.5px;font-weight:600;color:#e8eaf6}" +
  ".pb-radar-head em{font-style:normal;color:var(--pb-c1)}" +
  ".pb-radar-svg{width:100%;max-width:240px;height:auto}" +
  ".pb-radar-pills{width:100%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:4px}" +
  ".pb-radar-pill{display:flex;justify-content:space-between;align-items:center;padding:5px 8px;border-radius:7px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);font-size:11px;color:#cfd4eb;transition:all .18s}" +
  ".pb-radar-pill em{font-style:normal;color:var(--pb-c1);font-weight:700}" +
  ".pb-radar-pill.pb-rp-on,.pb-radar-pill:hover{background:rgba(34,211,238,.12);border-color:rgba(34,211,238,.45);color:#fff}" +
  ".pb-root[data-size=m] .pb-mastery-split,.pb-root[data-size=s] .pb-mastery-split{grid-template-columns:1fr}" +
  ".pb-ring-card{position:relative;padding:16px;border-radius:16px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09);display:flex;flex-direction:column;align-items:flex-start;gap:8px;text-align:left;transition:transform .2s,border-color .2s,background .2s}" +
  ".pb-ring-card:hover{background:rgba(255,255,255,.07);border-color:rgba(34,211,238,.36)}" +
  ".pb-ring-ico{width:34px;height:34px;border-radius:10px;border:1px solid;display:grid;place-items:center}" +
  ".pb-ring-card strong{font-size:13.5px;font-weight:600;color:#fff}" +
  ".pb-ring-card span{font-size:11.5px;color:var(--pb-mute);line-height:1.4}" +
  ".pb-lab-cert-strip{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;padding:16px 18px;border-radius:14px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.09)}" +
  ".pb-lab-dsa-pill{display:flex;align-items:center;gap:12px}" +
  ".pb-lab-dsa-pill svg{color:var(--pb-c1);flex:none}" +
  ".pb-lab-dsa-pill strong{display:block;font-size:14px;color:#fff}" +
  ".pb-lab-dsa-pill span{font-size:12px;color:var(--pb-mute)}" +
  ".pb-lab-cert-badges{display:flex;flex-wrap:wrap;gap:8px}" +
  ".pb-cert-mini{display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:8px;background:rgba(168,85,247,.12);border:1px solid rgba(168,85,247,.32);font-size:11.5px;color:#e8def8}" +
  ".pb-cert-mini svg{color:var(--pb-c1)}" +
  ".pb-lab-verified{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:#34d399}" +
  ".pb-root[data-size=m] .pb-lab-etl{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:18px}" +
  ".pb-root[data-size=s] .pb-lab-etl{grid-template-columns:1fr}" +
  ".pb-root[data-size=m] .pb-trace-grid,.pb-root[data-size=m] .pb-ring-grid{grid-template-columns:repeat(2,minmax(0,1fr))}" +
  ".pb-root[data-size=s] .pb-trace-grid,.pb-root[data-size=s] .pb-ring-grid{grid-template-columns:1fr}" +
  ".pb-root[data-size=s] .pb-lab-cards-4{grid-template-columns:1fr}" +
  ".pb-trace-bar{width:100%;height:3px;border-radius:99px;background:rgba(255,255,255,.07);overflow:hidden}" +
  ".pb-trace-bar-fill{height:100%;border-radius:99px;background:linear-gradient(90deg,var(--pb-c1),var(--pb-c2),var(--pb-c3))}" +
  ".pb-btn-inspect{margin-left:0}" +
  ".pb-proj-title-btn{font:inherit;color:inherit;text-align:left;cursor:pointer;transition:color .2s}" +
  ".pb-proj-title-btn:hover{color:var(--pb-c1)}" +
  "@media (hover:none),(pointer:coarse){.pb-menu-actions kbd{display:none}}" +
  /* Architecture flow blueprint */
  ".pb-arch-panel{padding:28px;border-radius:24px;margin-bottom:64px;background:linear-gradient(165deg,rgba(18,22,44,.92),rgba(7,9,19,.97));border:1px solid rgba(255,255,255,.14);box-shadow:0 28px 76px -24px rgba(0,0,0,.86),inset 0 1px 0 rgba(255,255,255,.14)}" +
  ".pb-arch-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:14px;margin-bottom:24px}" +
  ".pb-arch-title{display:flex;flex-direction:column;align-items:flex-start;gap:10px}" +
  ".pb-arch-title h3{font-family:" + DISPLAY + ";font-size:23px;font-weight:600;color:#fff;letter-spacing:-.02em}" +
  ".pb-live-pill{gap:7px}" +
  ".pb-live-beacon{width:6px;height:6px;border-radius:50%;background:var(--pb-c1);box-shadow:0 0 8px var(--pb-c1);animation:pb-blink 1.8s ease-in-out infinite}" +
  ".pb-arch-grid{display:grid;grid-template-columns:minmax(0,1fr) 28px minmax(0,1fr) 28px minmax(0,1fr) 28px minmax(0,1fr);gap:8px;align-items:stretch}" +
  ".pb-arch-node{position:relative;overflow:hidden;text-align:left;padding:16px;border-radius:16px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.09);display:flex;flex-direction:column;gap:10px;transition:border-color .25s,background .25s,box-shadow .25s}" +
  ".pb-arch-node.pb-arch-on{background:rgba(255,255,255,.065);border-color:color-mix(in srgb,var(--node-accent) 55%,rgba(255,255,255,.2));box-shadow:0 18px 40px -18px var(--node-accent)}" +
  ".pb-arch-glow-ring{position:absolute;inset:0;border-radius:inherit;border:1.5px solid color-mix(in srgb,var(--node-accent) 68%,transparent);box-shadow:inset 0 0 26px -12px var(--node-accent);pointer-events:none}" +
  ".pb-arch-node-top{display:flex;justify-content:space-between;align-items:center}" +
  ".pb-arch-ico{width:34px;height:34px;border-radius:10px;border:1px solid;display:grid;place-items:center}" +
  ".pb-arch-step{font-family:" + MONO + ";font-size:11px;font-weight:600;letter-spacing:.12em;color:var(--pb-mute)}" +
  ".pb-arch-node h4{font-size:15px;font-weight:600;color:#fff}" +
  ".pb-arch-node p{font-size:12.5px;line-height:1.45;color:#a5a9c0}" +
  ".pb-arch-link{display:flex;align-items:center;justify-content:center}" +
  ".pb-arch-link svg{width:28px;height:16px}" +
  /* Command Palette & Project Modal */
  ".pb-modal-backdrop{position:fixed;inset:0;z-index:60;background:rgba(4,5,12,.76);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:grid;place-items:center;padding:20px}" +
  ".pb-cmd-panel{width:min(100%,580px);border-radius:20px;background:rgba(13,16,32,.96);border:1px solid rgba(255,255,255,.16);box-shadow:0 32px 90px -16px rgba(0,0,0,.9);overflow:hidden}" +
  ".pb-cmd-input-row{display:flex;align-items:center;gap:12px;padding:14px 18px;border-bottom:1px solid var(--pb-line);color:var(--pb-c1)}" +
  ".pb-cmd-input-row input{flex:1;min-width:0;background:none;border:0;color:#fff;font:inherit;font-size:15px;outline:none}" +
  ".pb-cmd-input-row input::placeholder{color:#7c8098}" +
  ".pb-cmd-esc{padding:4px 8px;border-radius:6px;background:rgba(255,255,255,.08);font-size:11px;color:var(--pb-mute)}" +
  ".pb-cmd-list{max-height:360px;overflow-y:auto;padding:8px;display:flex;flex-direction:column;gap:4px}" +
  ".pb-cmd-empty{padding:28px;text-align:center;color:var(--pb-mute);font-size:13.5px}" +
  ".pb-cmd-item{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;text-align:left;transition:background .15s}" +
  ".pb-cmd-item.pb-cmd-active{background:linear-gradient(135deg,color-mix(in srgb,var(--pb-c1) 16%,transparent),color-mix(in srgb,var(--pb-c2) 16%,transparent));box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}" +
  ".pb-cmd-ico{width:30px;height:30px;border-radius:8px;background:rgba(255,255,255,.07);display:grid;place-items:center;color:var(--pb-c1);flex:none}" +
  ".pb-cmd-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}" +
  ".pb-cmd-text strong{font-size:13.5px;color:#fff;font-weight:600}" +
  ".pb-cmd-text small{font-size:11.5px;color:var(--pb-mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".pb-cmd-group{font-size:10.5px;text-transform:uppercase;letter-spacing:.08em;color:var(--pb-mute);padding:3px 7px;border-radius:6px;background:rgba(255,255,255,.05)}" +
  ".pb-cmd-go{color:var(--pb-c1);opacity:.7}" +
  ".pb-cmd-foot{display:flex;justify-content:space-between;align-items:center;padding:10px 16px;border-top:1px solid var(--pb-line);font-size:11.5px;color:var(--pb-mute)}" +
  ".pb-cmd-foot span{display:inline-flex;align-items:center;gap:6px}" +
  ".pb-detail-modal{position:relative;overflow-y:auto;max-height:90dvh;overscroll-behavior:contain;width:min(100%,640px);padding:28px;border-radius:22px;background:linear-gradient(165deg,rgba(18,22,44,.97),rgba(9,11,22,.98));border:1px solid rgba(255,255,255,.16);box-shadow:0 36px 96px -16px rgba(0,0,0,.92);display:flex;flex-direction:column;gap:18px}" +
  ".pb-detail-head{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}" +
  ".pb-detail-head h3{font-size:24px;font-weight:600;color:#fff}" +
  ".pb-detail-close{width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,.08);color:#e4e6f2;display:grid;place-items:center;flex:none}" +
  ".pb-detail-close:hover{background:rgba(255,255,255,.16);color:#fff}" +
  ".pb-detail-block{display:flex;flex-direction:column;gap:10px}" +
  ".pb-detail-block h4{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--pb-mute)}" +
  ".pb-modal-arch{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:10px}" +
  ".pb-modal-node{padding:11px;border-radius:12px;background:rgba(255,255,255,.04);border:1px solid;display:flex;flex-direction:column;gap:4px}" +
  ".pb-modal-node span{font-size:10.5px;font-weight:700;letter-spacing:.1em}" +
  ".pb-modal-node strong{font-size:12.5px;color:#fff}" +
  ".pb-modal-node small{font-size:11px;line-height:1.35;color:var(--pb-mute)}" +
  /* Interactive Tech Ecosystem Matrix */
  ".pb-matrix-wrap{scroll-margin-top:82px;margin-top:88px}" +
  ".pb-matrix-bar{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:13px 18px;border-radius:14px;margin-bottom:22px;background:linear-gradient(135deg,rgba(34,211,238,.12),rgba(168,85,247,.12));border:1px solid rgba(34,211,238,.35)}" +
  ".pb-matrix-bar-left{display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:13.5px;color:#e8eaf8}" +
  ".pb-matrix-count{font-style:normal;color:var(--pb-c1);font-weight:700}" +
  ".pb-matrix-bar-left>svg{color:var(--pb-c1);flex:none}" +
  ".pb-matrix-none{font-size:12.5px;color:var(--pb-mute)}" +
  ".pb-matrix-matches{display:flex;flex-wrap:wrap;gap:8px}" +
  ".pb-matrix-match-btn{display:inline-flex;align-items:center;gap:5px;padding:5px 11px;border-radius:8px;background:rgba(5,6,15,.72);border:1px solid rgba(255,255,255,.16);font-size:12px;font-weight:600;color:#fff;transition:transform .15s,background .15s}" +
  ".pb-matrix-match-btn:hover{transform:translateY(-1px);background:rgba(255,255,255,.12)}" +
  ".pb-matrix-clear{width:28px;height:28px;border-radius:8px;background:rgba(255,255,255,.08);color:#d8daeb;display:grid;place-items:center;flex:none}" +
  ".pb-matrix-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}" +
  ".pb-matrix-card{position:relative;overflow:hidden;padding:22px;border-radius:20px;background:linear-gradient(168deg,rgba(18,22,44,.9),rgba(8,10,20,.96));border:1px solid rgba(255,255,255,.12);box-shadow:0 20px 52px -24px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,255,255,.12);display:flex;flex-direction:column;gap:14px}" +
  ".pb-matrix-card-head{display:flex;align-items:center;gap:12px}" +
  ".pb-matrix-card-head h4{font-size:15.5px;font-weight:600;color:#fff}" +
  ".pb-matrix-card-head small{font-size:12px;color:var(--pb-mute)}" +
  ".pb-matrix-badge{margin-left:auto;padding:4px 9px;border-radius:8px;border:1px solid;font-size:11px;font-weight:600;white-space:nowrap;flex:none}" +
  ".pb-matrix-skill-btn{border-radius:8px;transition:transform .15s}" +
  ".pb-matrix-skill-btn.pb-ms-on .pb-tech-pill{background:rgba(34,211,238,.18);border-color:var(--pb-c1);box-shadow:0 0 18px -6px var(--pb-c1)}" +
  ".pb-root[data-size=m] .pb-matrix-grid{grid-template-columns:repeat(2,minmax(0,1fr))}" +
  ".pb-root[data-size=s] .pb-matrix-grid,.pb-root[data-size=s] .pb-modal-arch{grid-template-columns:repeat(2,minmax(0,1fr))}" +
  ".pb-root[data-size=s] .pb-matrix-grid{grid-template-columns:1fr}" +
  ".pb-root[data-size=m] .pb-arch-grid,.pb-root[data-size=s] .pb-arch-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}" +
  ".pb-root[data-size=s] .pb-arch-grid{grid-template-columns:1fr}" +
  ".pb-root[data-size=m] .pb-arch-link,.pb-root[data-size=s] .pb-arch-link{display:none}" +
  /* menu hub */
  ".pb-menu{position:absolute;top:calc(58px * var(--pb-k));left:50%;width:min(calc(100vw - 24px),580px);max-height:calc(100dvh - 84px - env(safe-area-inset-top,0px));overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;transform:translate(-50%,-10px) scale(.97);transform-origin:50% 0;opacity:0;visibility:hidden;pointer-events:auto;padding:16px;border-radius:20px;background:linear-gradient(165deg,rgba(18,22,44,.97),rgba(8,10,20,.98));border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);box-shadow:0 32px 84px -18px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.1);display:flex;flex-direction:column;gap:12px;transition:transform .38s cubic-bezier(.2,.8,.2,1),opacity .26s,visibility 0s .38s}" +
  ".pb-menu[data-open]{transform:translate(-50%,0) scale(1);opacity:1;visibility:visible;transition:transform .38s cubic-bezier(.2,.8,.2,1),opacity .26s,visibility 0s}" +
  ".pb-menu-head{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:11px 13px;border-radius:14px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.09)}" +
  ".pb-menu-id{display:flex;align-items:center;gap:12px}" +
  ".pb-menu-id strong{display:block;font-size:14.5px;font-weight:600;color:#fff}" +
  ".pb-menu-id>div span{display:block;font-size:11.5px;color:var(--pb-mute)}" +
  ".pb-menu-live{display:inline-flex;align-items:center;gap:7px;padding:5px 11px;border-radius:99px;background:rgba(52,211,153,.1);border:1px solid rgba(52,211,153,.32);font-size:11px;font-weight:600;color:#6ee7b7}" +
  ".pb-menu-live i{position:relative;width:6px;height:6px;border-radius:50%;background:#34d399;box-shadow:0 0 8px #34d399;animation:pb-blink 2.2s ease-in-out infinite}" +
  ".pb-menu-live i::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:1.5px solid #34d399;animation:pb-sonar 2.2s cubic-bezier(.16,1,.3,1) infinite}" +
  ".pb-menu-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}" +
  ".pb-menu-card{position:relative;overflow:hidden;display:flex;align-items:center;gap:11px;padding:11px 12px;border-radius:13px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.07);opacity:0;transform:translateY(6px);transition:opacity .3s,transform .35s cubic-bezier(.2,.8,.2,1),background .2s,border-color .2s,box-shadow .2s}" +
  ".pb-menu-card::after{content:'';position:absolute;top:0;bottom:0;left:0;width:45%;background:linear-gradient(105deg,transparent 20%,rgba(255,255,255,.14) 50%,transparent 80%);transform:translateX(-170%) skewX(-18deg);pointer-events:none;transition:transform .55s cubic-bezier(.2,.8,.2,1)}" +
  ".pb-menu-card:hover::after{transform:translateX(320%) skewX(-18deg)}" +
  ".pb-menu[data-open] .pb-menu-card,.pb-menu[data-open] .pb-menu-actions,.pb-menu[data-open] .pb-menu-foot{opacity:1;transform:none}" +
  ".pb-menu-card:hover,.pb-menu-card.pb-mc-on{transform:translateY(-2px);background:rgba(255,255,255,.075);border-color:color-mix(in srgb,var(--mc-accent,var(--pb-c1)) 48%,rgba(255,255,255,.15));box-shadow:0 12px 28px -16px color-mix(in srgb,var(--mc-accent,var(--pb-c1)) 55%,transparent)}" +
  ".pb-mc-ico{width:34px;height:34px;border-radius:10px;background:color-mix(in srgb,var(--mc-accent,var(--pb-c1)) 14%,rgba(255,255,255,.04));border:1px solid color-mix(in srgb,var(--mc-accent,var(--pb-c1)) 38%,transparent);color:var(--mc-accent,var(--pb-c1));display:grid;place-items:center;flex:none;transition:transform .24s cubic-bezier(.22,1,.36,1)}" +
  ".pb-menu-card:hover .pb-mc-ico{transform:scale(1.08) rotate(-4deg)}" +
  ".pb-mc-body{min-width:0;flex:1;display:flex;flex-direction:column;gap:2px}" +
  ".pb-mc-top{display:flex;justify-content:space-between;align-items:center;gap:6px}" +
  ".pb-mc-top strong{font-size:13.5px;font-weight:600;color:#fff}" +
  ".pb-mc-go{color:var(--mc-accent,var(--pb-c1));opacity:.45;transition:transform .22s,opacity .22s}" +
  ".pb-menu-card:hover .pb-mc-go,.pb-menu-card.pb-mc-on .pb-mc-go{opacity:1;transform:translate(2px,-2px)}" +
  ".pb-mc-body span{font-size:11.5px;color:var(--pb-mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".pb-menu-actions{display:grid;grid-template-columns:1.25fr 1fr .85fr;gap:8px;opacity:0;transform:translateY(6px);transition:opacity .3s,transform .35s}" +
  ".pb-ma-btn{position:relative;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:36px;padding:0 10px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);font-size:12px;font-weight:500;color:#e6e8f6;transition:all .2s}" +
  ".pb-ma-btn:hover{transform:translateY(-1px);background:rgba(255,255,255,.11);border-color:rgba(34,211,238,.4)}" +
  ".pb-ma-btn kbd{padding:1px 5px;border-radius:4px;background:rgba(255,255,255,.1);font-size:10px;color:var(--pb-c1)}" +
  ".pb-ma-accent{background:linear-gradient(135deg,color-mix(in srgb,var(--pb-c1) 24%,transparent),color-mix(in srgb,var(--pb-c2) 24%,transparent));border-color:rgba(34,211,238,.42);color:#fff;font-weight:600}" +
  ".pb-menu-foot{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:10px 6px 2px;border-top:1px solid var(--pb-line);font-size:12px;color:var(--pb-mute);opacity:0;transform:translateY(6px);transition:opacity .3s,transform .35s}" +
  ".pb-menu-foot a{display:inline-flex;align-items:center;gap:6px;color:#dfe2f4;padding:5px 9px;border-radius:8px;transition:background .2s,color .2s,transform .2s}" +
  ".pb-menu-foot a:hover{transform:translateY(-1px);background:rgba(255,255,255,.08);color:#fff}" +
  ".pb-root[data-size=s] .pb-menu-grid,.pb-root[data-size=s] .pb-menu-actions{grid-template-columns:1fr}" +
  ".pb-status{display:inline-flex;align-items:center;gap:7px;font-size:calc(12px * var(--pb-k));font-weight:500;color:#d6d9ec}" +
  ".pb-status i{width:6px;height:6px;border-radius:50%;background:#34d399;box-shadow:0 0 8px #34d399,0 0 0 3px rgba(52,211,153,.18);animation:pb-blink 2.4s ease-in-out infinite}" +
  ".pb-link{position:relative;display:inline-flex;align-items:center;gap:6px;min-height:31px;height:calc(30px * var(--pb-k));padding:0 10px;border-radius:9px;color:#bfc4da;font-weight:500;transition:color .2s}" +
  ".pb-link svg,.pb-link span{position:relative;z-index:1}" +
  ".pb-link svg{opacity:.78;transition:opacity .2s,color .2s}" +
  ".pb-link[aria-current]{color:#fff}" +
  ".pb-link[aria-current] svg{opacity:1;color:var(--pb-c1)}" +
  ".pb-link-active{position:absolute;inset:0;z-index:0;border-radius:calc(9px * var(--pb-k));background:linear-gradient(135deg,color-mix(in srgb,var(--pb-c1) 26%,transparent),color-mix(in srgb,var(--pb-c2) 28%,transparent));border:1px solid color-mix(in srgb,var(--pb-c1) 58%,rgba(255,255,255,.2));box-shadow:0 6px 20px -5px var(--pb-glow1),inset 0 1px 0 rgba(255,255,255,.24)}" +
  ".pb-cta{position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:7px;min-height:34px;height:calc(35px * var(--pb-k));padding:0 14px;border-radius:10px;background:linear-gradient(135deg,var(--pb-c1),var(--pb-c2));color:#05060f;font-weight:700;box-shadow:0 6px 22px -4px var(--pb-glow1),inset 0 1px 0 rgba(255,255,255,.45);transition:transform .2s,filter .2s,box-shadow .2s}" +
  ".pb-cta::after{content:'';position:absolute;top:0;left:-120%;width:70%;height:100%;background:linear-gradient(110deg,transparent 20%,rgba(255,255,255,.42) 50%,transparent 80%);transform:skewX(-18deg);pointer-events:none;transition:left .55s cubic-bezier(.2,.8,.2,1)}" +
  ".pb-cta:hover::after{left:140%}" +
  ".pb-root[data-size=m] .pb-hide-m{display:none}" +
  ".pb-root[data-size=s] .pb-wide,.pb-root[data-size=s] .pb-status{display:none}" +
  ".pb-root[data-size=s] .pb-pill{gap:6px;padding:0 6px}" +
  /* intro */
  ".pb-pill,.pb-badges,.pb-tag,.pb-hero-metrics,.pb-hero-actions{opacity:0;transform:translate3d(0,14px,0);transition:opacity 1.25s cubic-bezier(.16,1,.3,1),transform 1.35s cubic-bezier(.16,1,.3,1)}" +
  ".pb-scroll-cue{opacity:0}" +
  ".pb-pill{transform:translate3d(0,-12px,0)}" +
  ".pb-root[data-ready] .pb-pill,.pb-root[data-ready] .pb-badges,.pb-root[data-ready] .pb-tag,.pb-root[data-ready] .pb-hero-metrics,.pb-root[data-ready] .pb-hero-actions,.pb-root[data-ready] .pb-scroll-cue{opacity:1;transform:none}" +
  ".pb-root[data-ready] .pb-pill{transition-delay:.6s}" +
  ".pb-root[data-ready] .pb-badges{transition-delay:1.25s}" +
  ".pb-root[data-ready] .pb-tag{transition-delay:1.65s}" +
  ".pb-root[data-ready] .pb-hero-metrics{transition-delay:2.05s}" +
  ".pb-root[data-ready] .pb-hero-actions{transition-delay:2.4s}" +
  ".pb-root[data-ready] .pb-scroll-cue{transition-delay:2.75s}" +
  /* hero */
  ".pb-hero{position:absolute;left:calc(44px * var(--pb-k));bottom:calc(34px * var(--pb-k));width:max-content;max-width:min(46%,calc(580px * var(--pb-k)));z-index:3}" +
  ".pb-badges,.pb-pills{display:flex;align-items:center;flex-wrap:wrap;gap:calc(10px * var(--pb-k));margin-bottom:calc(12px * var(--pb-k))}" +
  ".pb-chip{display:inline-flex;align-items:center;gap:7px;height:calc(30px * var(--pb-k));padding:0 calc(12px * var(--pb-k));border-radius:calc(9px * var(--pb-k));background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.13);font-size:calc(12px * var(--pb-k));color:#eceef8;white-space:nowrap}" +
  ".pb-chip-glow{box-shadow:0 0 24px -8px var(--pb-glow1)}" +
  ".pb-meta{font-size:calc(12px * var(--pb-k));color:var(--pb-mute);white-space:nowrap}" +
  ".pb-meta-icon{display:inline-flex;align-items:center;gap:5px}" +
  ".pb-tag{font-size:max(18.5px,calc(22px * var(--pb-k)));line-height:1.28;letter-spacing:-.015em;color:#f3f4fa}" +
  ".pb-tag span:last-child,.pb-h2 span:not(.pb-grad-text),.pb-ftitle h2 span:not(.pb-grad-text){color:var(--pb-mute)}" +
  ".pb-hero-actions{display:flex;flex-wrap:wrap;align-items:center;gap:calc(8px * var(--pb-k));margin-top:calc(14px * var(--pb-k))}" +
  ".pb-mini-link,.pb-mini-cta{display:inline-flex;align-items:center;gap:6px;min-height:32px;height:calc(33px * var(--pb-k));padding:0 11.5px;border-radius:9px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);font-size:max(12px,calc(12px * var(--pb-k)));color:#e6e8f4;white-space:nowrap;transition:all .25s}" +
  ".pb-mini-accent{border-color:color-mix(in srgb,var(--pb-c1) 45%,transparent);background:color-mix(in srgb,var(--pb-c1) 14%,transparent);color:var(--pb-c1)}" +
  ".pb-root[data-size=l] .pb-hero-metrics,.pb-root[data-size=l] .pb-hero-actions{flex-wrap:nowrap}" +
  ".pb-root[data-size=m] .pb-pill{height:46px;padding:0 7px;gap:8px;font-size:13px}" +
  ".pb-root[data-size=m] .pb-brand-btn{height:36px;padding:0 10px 0 6px;gap:8px}" +
  ".pb-root[data-size=m] .pb-brand-mark{width:26px;height:26px;font-size:11px}" +
  ".pb-root[data-size=m] .pb-cta{height:36px;padding:0 14px;font-size:13px}" +
  ".pb-root[data-size=m] .pb-link{height:32px;padding:0 9px;font-size:12.5px}" +
  ".pb-root[data-size=m] .pb-hero{left:28px;bottom:20px;max-width:min(42%,415px);padding:0;border:0;background:none}" +
  ".pb-root[data-size=m] .pb-tag{font-size:18px;line-height:1.25}" +
  ".pb-root[data-size=m] .pb-badges{margin-bottom:8px;gap:8px}" +
  ".pb-root[data-size=m] .pb-chip,.pb-root[data-size=m] .pb-meta{height:auto;min-height:26px;font-size:11.5px}" +
  ".pb-root[data-size=m] .pb-hero-metrics{margin-top:8px;gap:6px}" +
  ".pb-root[data-size=m] .pb-hm-pill{font-size:11px;padding:4px 9px}" +
  ".pb-root[data-size=m] .pb-hero-actions{margin-top:8px;gap:6px}" +
  ".pb-root[data-size=m] .pb-mini-link{height:31px;padding:0 10px;font-size:12px}" +
  ".pb-root[data-size=m] .pb-scroll-cue{margin-top:8px}" +
  ".pb-root[data-tabport] .pb-hero{max-width:min(58%,450px);bottom:26px;padding:14px 16px;border-radius:16px;background:linear-gradient(180deg,rgba(6,8,18,.78),rgba(6,8,18,.94));border:1px solid rgba(255,255,255,.1)}" +
  ".pb-root[data-size=m] .pb-right{left:46%;right:28px}" +
  ".pb-root[data-size=m] .pb-left{left:28px;right:46%}" +
  ".pb-root[data-tabport] .pb-pane{top:39%;left:0;right:0;background:linear-gradient(180deg,rgba(6,8,18,0) 0%,rgba(6,8,18,.92) 34px,rgba(6,8,18,.98) 100%);-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 18px,#000 calc(100% - 22px),transparent 100%);mask-image:linear-gradient(180deg,transparent 0,#000 18px,#000 calc(100% - 22px),transparent 100%)}" +
  ".pb-root[data-tabport] .pb-flow{padding:16px 36px 36px}" +
  ".pb-root[data-size=m] .pb-h2{font-size:24px}" +
  ".pb-root[data-size=m] .pb-p{font-size:14px;line-height:1.58}" +
  ".pb-root[data-size=m] .pb-focus-item{padding:12px 14px}" +
  ".pb-root[data-size=m] .pb-focus-item h4{font-size:13.5px}" +
  ".pb-root[data-size=m] .pb-focus-item p{font-size:12.5px}" +
  ".pb-root[data-size=m] .pb-seg button{height:auto;min-height:32px;padding:5px 10px;font-size:12px}" +
  ".pb-root[data-size=m] .pb-keys>*{height:auto;min-height:34px;padding:5px 10px;font-size:12px}" +
  ".pb-root[data-size=m] .pb-stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))}" +
  ".pb-root[data-size=s] .pb-hero{left:12px;right:12px;width:auto;max-width:none;bottom:calc(14px + env(safe-area-inset-bottom,0px));padding:13px 14px 12px;border-radius:16px;background:linear-gradient(180deg,rgba(6,8,18,.68),rgba(6,8,18,.9));border:1px solid rgba(255,255,255,.09)}" +
  ".pb-root[data-size=s] .pb-nav{top:calc(10px + env(safe-area-inset-top,0px))}" +
  ".pb-root[data-size=s] .pb-pill{height:50px;padding:0 7px;gap:8px;border-radius:16px;font-size:13.5px}" +
  ".pb-root[data-size=s] .pb-brand-btn{height:38px;padding:0 11px 0 6px;gap:8px;border-radius:11px}" +
  ".pb-root[data-size=s] .pb-brand-mark{width:28px;height:28px;border-radius:8px;font-size:11.5px}" +
  ".pb-root[data-size=s] .pb-cta{height:38px;padding:0 14px;border-radius:11px;font-size:13px;gap:6px}" +
  ".pb-root[data-size=s] .pb-badges{gap:8px;margin-bottom:8px}" +
  ".pb-root[data-size=s] .pb-chip{height:auto;min-height:30px;padding:4px 11px;font-size:12px;border-radius:9px}" +
  ".pb-root[data-size=s] .pb-meta{font-size:12px;white-space:normal}" +
  ".pb-root[data-size=s] .pb-tag{font-size:17.5px;line-height:1.3}" +
  ".pb-root[data-size=s] .pb-hero-metrics{gap:6px;margin-top:10px}" +
  ".pb-root[data-size=s] .pb-hm-pill{font-size:11.5px;padding:5px 9px;gap:5px;border-radius:8px}" +
  ".pb-root[data-size=s] .pb-hero-actions{gap:7px;margin-top:10px}" +
  ".pb-root[data-size=s] .pb-mini-link{min-height:38px;height:auto;padding:6px 12px;font-size:12.5px;gap:6px;border-radius:9px}" +
  ".pb-root[data-size=s] .pb-scroll-cue{margin-top:10px}" +
  ".pb-root[data-size=s] .pb-menu{top:62px;width:calc(100vw - 20px);padding:14px;max-height:calc(100dvh - 78px - env(safe-area-inset-top,0px))}" +
  ".pb-root[data-size=s] .pb-ma-btn{min-height:42px;font-size:12.5px}" +
  ".pb-root[data-size=s] .pb-menu-foot a{min-height:36px;padding:6px 10px;font-size:12.5px}" +
  /* frame scene */
  ".pb-frame{position:absolute;left:0;top:0;z-index:4;pointer-events:none}" +
  ".pb-frame>*{pointer-events:auto}" +
  ".pb-ftitle{position:absolute;left:0;right:0;top:calc(22px * var(--pb-k));display:flex;flex-direction:column;align-items:center;gap:calc(12px * var(--pb-k));text-align:center}" +
  ".pb-ftitle h2{font-family:" + DISPLAY + ";font-size:calc(27px * var(--pb-k));line-height:1.22;font-weight:600;letter-spacing:-.02em;color:#f4f3f7}" +
  ".pb-card{position:absolute;border-radius:calc(16px * var(--pb-k));background:linear-gradient(168deg,rgba(16,20,42,.95),rgba(8,10,22,.96));border:1px solid rgba(255,255,255,.15);box-shadow:0 26px 60px -18px rgba(0,0,0,.82),inset 0 1px 0 rgba(255,255,255,.18);color:#ecebf1;font-size:calc(13px * var(--pb-k));transition:border-color .24s,box-shadow .24s}" +
  ".pb-add:hover{border-color:rgba(34,211,238,.42);box-shadow:0 24px 60px -18px var(--pb-glow1)}" +
  ".pb-photo{padding:calc(6px * var(--pb-k)) calc(6px * var(--pb-k)) 0;overflow:hidden;transition:border-color .25s,box-shadow .25s}" +
  ".pb-photo img{width:100%;height:calc(100% - 30px * var(--pb-k));object-fit:cover;border-radius:calc(11px * var(--pb-k));transition:transform .42s cubic-bezier(.22,1,.36,1)}" +
  ".pb-photo:hover img{transform:scale(1.05)}" +
  ".pb-photo figcaption{display:flex;justify-content:space-between;align-items:center;height:calc(30px * var(--pb-k));padding:0 calc(6px * var(--pb-k));color:#e2e4f2}" +
  ".pb-photo figcaption span:last-child{color:var(--pb-c1);font-size:calc(11px * var(--pb-k));font-weight:600}" +
  ".pb-c1{left:calc(-135px * var(--pb-k));top:calc(28px * var(--pb-k));width:calc(180px * var(--pb-k));height:calc(162px * var(--pb-k))}" +
  ".pb-c2{left:calc(-78px * var(--pb-k));top:calc(252px * var(--pb-k));width:calc(150px * var(--pb-k));height:calc(130px * var(--pb-k))}" +
  ".pb-add{left:calc(-162px * var(--pb-k));top:calc(200px * var(--pb-k));display:flex;align-items:center;gap:calc(10px * var(--pb-k));height:calc(42px * var(--pb-k));padding:0 calc(8px * var(--pb-k)) 0 calc(14px * var(--pb-k));white-space:nowrap}" +
  ".pb-add b{display:grid;place-items:center;width:calc(26px * var(--pb-k));height:calc(26px * var(--pb-k));border-radius:calc(7px * var(--pb-k));background:linear-gradient(135deg,var(--pb-c1),var(--pb-c2));color:#05060f;font-weight:700}" +
  ".pb-tools{right:calc(-132px * var(--pb-k));top:calc(-22px * var(--pb-k));display:flex;gap:calc(6px * var(--pb-k));padding:calc(6px * var(--pb-k));white-space:nowrap}" +
  ".pb-tools span{display:inline-flex;align-items:center;gap:calc(7px * var(--pb-k));height:calc(30px * var(--pb-k));padding:0 calc(8px * var(--pb-k)) 0 calc(10px * var(--pb-k));border-radius:calc(9px * var(--pb-k));background:rgba(255,255,255,.06)}" +
  ".pb-key{display:inline-grid;place-items:center;min-width:calc(22px * var(--pb-k));height:calc(20px * var(--pb-k));padding:0 calc(5px * var(--pb-k));border-radius:calc(5px * var(--pb-k));background:rgba(255,255,255,.11);color:var(--pb-c1);font-size:calc(11px * var(--pb-k));font-weight:600}" +
  ".pb-focus{right:calc(-196px * var(--pb-k));top:calc(86px * var(--pb-k));width:calc(250px * var(--pb-k));height:calc(168px * var(--pb-k));padding:calc(14px * var(--pb-k));display:flex;flex-direction:column;gap:calc(10px * var(--pb-k))}" +
  ".pb-etl-wrap{flex:1;display:flex;align-items:center;min-height:0}" +
  ".pb-etl-svg{width:100%;height:100%}" +
  ".pb-ch{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:calc(13.5px * var(--pb-k));color:#f1f2fb;font-weight:600}" +
  ".pb-ch-ico{display:inline-flex;align-items:center;gap:8px}" +
  ".pb-ch-wrap{flex-wrap:wrap;gap:10px}" +
  ".pb-ch em{font-style:normal;color:var(--pb-c1);font-size:calc(12px * var(--pb-k));font-weight:700}" +
  ".pb-bars{flex:1;display:flex;align-items:flex-end;gap:calc(7px * var(--pb-k));min-height:0}" +
  ".pb-bars i{flex:1;background:linear-gradient(180deg,var(--pb-c2),color-mix(in srgb,var(--pb-c2) 35%,transparent));border-radius:4px 4px 0 0;transform-origin:50% 100%;animation:pb-grow .7s cubic-bezier(.2,.8,.2,1) both}" +
  ".pb-bars i.pb-now{background:linear-gradient(180deg,var(--pb-c1),var(--pb-c3))}" +
  ".pb-axis{display:flex;justify-content:space-between;font-size:calc(11px * var(--pb-k));color:var(--pb-mute)}" +
  ".pb-compose{left:calc(50% - 270px * var(--pb-k));bottom:calc(-34px * var(--pb-k));width:calc(540px * var(--pb-k));height:calc(58px * var(--pb-k));display:flex;align-items:center;gap:8px;padding:0 calc(18px * var(--pb-k));font-size:calc(14px * var(--pb-k));color:#f1f0f4;white-space:nowrap;overflow:hidden}" +
  ".pb-compose-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
  ".pb-prompt-prefix{color:var(--pb-c1);font-family:ui-monospace,monospace;font-weight:700;flex:none}" +
  ".pb-caret{display:inline-block;width:2px;height:1.1em;margin-left:2px;background:var(--pb-c1);animation:pb-blink 1s steps(1) infinite;flex:none}" +
  ".pb-toast{right:calc(-120px * var(--pb-k));bottom:calc(34px * var(--pb-k));display:flex;align-items:center;gap:calc(10px * var(--pb-k));height:calc(44px * var(--pb-k));padding:0 calc(16px * var(--pb-k)) 0 calc(10px * var(--pb-k));border-radius:calc(13px * var(--pb-k));white-space:nowrap}" +
  ".pb-toast b{display:grid;place-items:center;width:calc(22px * var(--pb-k));height:calc(22px * var(--pb-k));border-radius:50%;background:linear-gradient(135deg,var(--pb-c1),var(--pb-c2));color:#05060f;flex:none}" +
  ".pb-root[data-size=s] .pb-ftitle{top:10px;gap:6px}" +
  ".pb-root[data-size=s] .pb-ftitle h2{font-size:15.5px;padding:0 10px}" +
  ".pb-root[data-size=s] .pb-card{font-size:12px;border-radius:14px}" +
  ".pb-root[data-size=s] .pb-photo{padding:5px 5px 0}" +
  ".pb-root[data-size=s] .pb-photo img{height:calc(100% - 26px);border-radius:9px}" +
  ".pb-root[data-size=s] .pb-photo figcaption{height:26px;padding:0 5px;font-size:11px}" +
  ".pb-root[data-size=s] .pb-photo figcaption span:last-child{font-size:10.5px}" +
  ".pb-root[data-size=s] .pb-c1{left:0;top:-112px;width:106px;height:100px}" +
  ".pb-root[data-size=s] .pb-c2{left:0;top:auto;bottom:-128px;width:108px;height:96px}" +
  ".pb-root[data-size=s] .pb-add{left:116px;top:auto;bottom:-72px;height:38px;padding:0 10px 0 12px;gap:8px;font-size:12px}" +
  ".pb-root[data-size=s] .pb-add b{width:22px;height:22px;border-radius:6px;font-size:11px}" +
  ".pb-root[data-size=s] .pb-tools{display:none}" +
  ".pb-root[data-size=s] .pb-focus{right:0;top:-112px;width:calc(100% - 116px);height:100px;padding:10px;gap:5px}" +
  ".pb-root[data-size=s] .pb-ch{font-size:13px}" +
  ".pb-root[data-size=s] .pb-ch em{font-size:11.5px}" +
  ".pb-root[data-size=s] .pb-axis{font-size:10.5px}" +
  ".pb-root[data-size=s] .pb-compose{left:8px;right:8px;width:auto;bottom:-22px;height:44px;font-size:11.5px;padding:0 12px}" +
  ".pb-root[data-size=s] .pb-toast{right:0;left:116px;bottom:-128px;height:auto;min-height:42px;padding:6px 10px 6px 8px;gap:7px;font-size:11px;line-height:1.25;white-space:normal;text-align:left}" +
  ".pb-root[data-size=s] .pb-toast b{width:20px;height:20px}" +
  /* spacious stage panes */
  ".pb-pane{position:absolute;top:max(74px,calc(84px * var(--pb-k)));bottom:8px;z-index:3;overflow:hidden;-webkit-mask-image:linear-gradient(180deg,#000 0,#000 calc(100% - 22px),transparent 100%);mask-image:linear-gradient(180deg,#000 0,#000 calc(100% - 22px),transparent 100%)}" +
  ".pb-right{left:50%;right:calc(44px * var(--pb-k))}" +
  ".pb-left{left:calc(44px * var(--pb-k));right:50%}" +
  ".pb-flow{position:absolute;left:0;right:0;top:0;display:flex;flex-direction:column;gap:calc(16px * var(--pb-k));padding-bottom:calc(40px * var(--pb-k))}" +
  ".pb-flow .pb-pills{margin:0}" +
  ".pb-h2{font-family:" + DISPLAY + ";font-size:max(24px,calc(30px * var(--pb-k)));line-height:1.2;font-weight:600;letter-spacing:-.025em;color:#f4f5fc;text-wrap:balance}" +
  ".pb-p{max-width:calc(540px * var(--pb-k));font-size:max(13.5px,calc(14.5px * var(--pb-k)));line-height:1.6;color:#b8bbd0}" +
  ".pb-focus-list{display:flex;flex-direction:column;gap:calc(10px * var(--pb-k))}" +
  ".pb-focus-item{display:flex;align-items:flex-start;gap:12px;padding:calc(11px * var(--pb-k)) calc(14px * var(--pb-k));border-radius:13px;background:rgba(16,19,38,.78);border:1px solid rgba(255,255,255,.1);border-left-width:3px;transition:transform .24s cubic-bezier(.2,.8,.2,1),border-color .24s,box-shadow .24s}" +
  ".pb-focus-item:hover{transform:translateX(5px);border-color:rgba(34,211,238,.36);box-shadow:0 16px 36px -20px var(--pb-glow1)}" +
  ".pb-focus-ico{width:32px;height:32px;border-radius:9px;display:grid;place-items:center;flex:none;transition:transform .24s cubic-bezier(.22,1,.36,1)}" +
  ".pb-focus-item:hover .pb-focus-ico{transform:scale(1.08)}" +
  ".pb-focus-body{flex:1;min-width:0}" +
  ".pb-focus-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;margin-bottom:3px}" +
  ".pb-focus-tags{display:inline-flex;flex-wrap:wrap;gap:5px}" +
  ".pb-focus-tags span{padding:2px 7px;border-radius:6px;background:rgba(255,255,255,.04);border:1px solid;font-size:10.5px;font-weight:600;white-space:nowrap}" +
  ".pb-focus-item h4{font-size:max(13.5px,calc(13.5px * var(--pb-k)));font-weight:600;color:#f3f4fa}" +
  ".pb-focus-item p{font-size:max(12px,calc(12.5px * var(--pb-k)));line-height:1.45;color:#9ea2ba}" +
  ".pb-keys{display:flex;flex-wrap:wrap;gap:8px}" +
  ".pb-keys>*{display:inline-flex;align-items:center;gap:7px;min-height:33px;height:calc(34px * var(--pb-k));padding:0 11px;border-radius:9px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);font-size:max(12px,calc(12.5px * var(--pb-k)));color:#e4e6f2;white-space:nowrap}" +
  ".pb-keys>*{padding-right:calc(6px * var(--pb-k))}" +
  ".pb-box{display:flex;flex-direction:column;gap:calc(14px * var(--pb-k));padding:calc(20px * var(--pb-k));border-radius:calc(18px * var(--pb-k));background:linear-gradient(165deg,rgba(18,22,44,.92),rgba(8,10,20,.96));border:1px solid rgba(255,255,255,.13);box-shadow:0 22px 48px -20px rgba(0,0,0,.78),inset 0 1px 0 rgba(255,255,255,.13)}" +
  ".pb-arsenal-panel{position:relative;overflow:hidden}" +
  ".pb-seg{display:flex;gap:4px;padding:4px;border-radius:calc(11px * var(--pb-k));background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07)}" +
  ".pb-seg-wrap{flex-wrap:wrap}" +
  ".pb-seg-arsenal button{min-height:30px;height:auto;padding:5px 9px;font-size:11.5px;gap:5px}" +
  ".pb-arsenal-dom-ico{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:8px;border:1px solid}" +
  ".pb-arsenal-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}" +
  ".pb-skill-meter{padding:9px 12px;border-radius:12px;background:linear-gradient(155deg,rgba(22,26,48,.76),rgba(10,12,24,.9));border:1px solid rgba(255,255,255,.09);box-shadow:inset 0 1px 0 rgba(255,255,255,.05);display:flex;align-items:center;justify-content:space-between;gap:10px;transition:transform .2s,border-color .2s,background .2s,box-shadow .2s}" +
  ".pb-skill-meter.pb-sm-span{grid-column:1 / -1}" +
  ".pb-sm-span-tag{padding:3px 9px;border-radius:7px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);font-size:10.5px;font-weight:500;color:var(--pb-mute);white-space:nowrap}" +
  ".pb-skill-meter:hover{transform:translateY(-2px);background:linear-gradient(155deg,rgba(28,33,60,.86),rgba(12,15,30,.94));border-color:color-mix(in srgb,var(--sm-color,var(--pb-c1)) 55%,rgba(255,255,255,.18));box-shadow:0 12px 26px -14px var(--sm-color,var(--pb-glow1)),inset 0 1px 0 rgba(255,255,255,.1)}" +
  ".pb-sm-left{display:flex;align-items:center;gap:10px;min-width:0;flex:1}" +
  ".pb-sm-ico{width:29px;height:29px;border-radius:8px;border:1px solid;display:grid;place-items:center;flex:none;transition:transform .2s}" +
  ".pb-skill-meter:hover .pb-sm-ico{transform:scale(1.08)}" +
  ".pb-sm-info{display:flex;flex-direction:column;gap:1px;min-width:0}" +
  ".pb-sm-title{font-size:12.5px;font-weight:600;color:#f1f2fb;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".pb-sm-tier{font-size:10px;font-weight:600;letter-spacing:.04em;opacity:.88}" +
  ".pb-sm-beacon{width:7px;height:7px;border-radius:50%;flex:none;opacity:.85;animation:pb-blink 2.2s ease-in-out infinite}" +
  ".pb-root[data-size=s] .pb-arsenal-grid{grid-template-columns:1fr}" +
  ".pb-root[data-size=s] .pb-p{max-width:none;font-size:14px;line-height:1.58}" +
  ".pb-root[data-size=s] .pb-flow{gap:14px;padding:16px 16px 32px}" +
  ".pb-root[data-size=s] .pb-pills{gap:8px;margin-bottom:0}" +
  ".pb-root[data-size=s] .pb-focus-list{gap:10px}" +
  ".pb-root[data-size=s] .pb-focus-item{padding:12px 13px;gap:11px;border-radius:13px}" +
  ".pb-root[data-size=s] .pb-focus-item h4{font-size:14px}" +
  ".pb-root[data-size=s] .pb-focus-item p{font-size:12.5px;line-height:1.45}" +
  ".pb-root[data-size=s] .pb-box{padding:16px;gap:12px;border-radius:16px}" +
  ".pb-root[data-size=s] .pb-seg{padding:5px;gap:6px;border-radius:11px}" +
  ".pb-root[data-size=s] .pb-seg button{height:auto;min-height:36px;padding:6px 10px;border-radius:8px;font-size:12px}" +
  ".pb-root[data-size=s] .pb-seg-arsenal button{min-height:36px;padding:6px 11px;font-size:12px;gap:6px}" +
  ".pb-root[data-size=s] .pb-keys{gap:8px}" +
  ".pb-root[data-size=s] .pb-keys>*{min-height:38px;height:auto;padding:6px 10px 6px 12px;border-radius:9px;font-size:12.5px;gap:7px}" +
  ".pb-root[data-size=s] .pb-key{min-width:22px;height:20px;padding:0 6px;border-radius:5px;font-size:11px}" +
  ".pb-skill-pills{display:flex;flex-wrap:wrap;gap:8px}" +
  ".pb-skill-pill{padding:6px 11px;border-radius:8px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.11);font-size:12px;color:#e6e8f6}" +
  ".pb-learning-bar{display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:14px;background:linear-gradient(135deg,color-mix(in srgb,var(--pb-c1) 10%,rgba(16,19,38,.84)),color-mix(in srgb,var(--pb-c2) 12%,rgba(12,14,28,.88)));border:1px solid color-mix(in srgb,var(--pb-c1) 28%,transparent)}" +
  ".pb-learning-ico{width:30px;height:30px;border-radius:9px;background:rgba(34,211,238,.14);border:1px solid rgba(34,211,238,.32);color:var(--pb-c1);display:grid;place-items:center;flex:none}" +
  ".pb-learning-ico svg{animation:pb-rot 14s linear infinite}" +
  ".pb-learning-body{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:12.5px}" +
  ".pb-learning-body strong{color:#fff;white-space:nowrap}" +
  ".pb-learning-chips{display:flex;flex-wrap:wrap;gap:6px}" +
  ".pb-learning-chip{padding:3px 9px;border-radius:7px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.11);font-size:11.5px;color:#d8dcf0;transition:transform .2s,border-color .2s,background .2s}" +
  ".pb-learning-chip:hover{transform:translateY(-2px);background:rgba(34,211,238,.12);border-color:rgba(34,211,238,.4)}" +
  ".pb-foot{font-size:12.5px;color:var(--pb-mute)}" +
  ".pb-badge{display:inline-flex;align-items:center;height:25px;padding:0 10px;border-radius:7px;background:rgba(255,255,255,.08);font-size:11.5px;color:#e2e4f0;white-space:nowrap}" +
  ".pb-badge-accent{background:color-mix(in srgb,var(--pb-c1) 16%,transparent);border:1px solid color-mix(in srgb,var(--pb-c1) 42%,transparent);color:var(--pb-c1);font-weight:600}" +
  ".pb-root[data-size=s] .pb-pane{top:39%;left:0;right:0;background:linear-gradient(180deg,rgba(6,8,18,0) 0%,rgba(6,8,18,.92) 34px,rgba(6,8,18,.98) 100%);-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 18px,#000 calc(100% - 22px),transparent 100%);mask-image:linear-gradient(180deg,transparent 0,#000 18px,#000 calc(100% - 22px),transparent 100%)}" +
  ".pb-root[data-short] .pb-pane{bottom:56px}" +
  ".pb-root[data-size=m] .pb-ftitle h2{font-size:19.5px;padding:0 42px}" +
  ".pb-root[data-size=m] .pb-c1{left:calc(-136px * var(--pb-k));top:calc(16px * var(--pb-k));width:calc(152px * var(--pb-k));height:calc(138px * var(--pb-k))}" +
  ".pb-root[data-size=m] .pb-c2{left:calc(-82px * var(--pb-k));top:calc(238px * var(--pb-k))}" +
  ".pb-root[data-size=m] .pb-add{left:calc(-128px * var(--pb-k));top:calc(184px * var(--pb-k))}" +
  ".pb-root[data-size=m] .pb-tools{right:calc(-64px * var(--pb-k));top:calc(-48px * var(--pb-k))}" +
  ".pb-root[data-size=m] .pb-focus{right:calc(-152px * var(--pb-k));top:calc(112px * var(--pb-k));width:calc(206px * var(--pb-k));height:calc(146px * var(--pb-k))}" +
  ".pb-root[data-size=m] .pb-compose{left:calc(50% - 210px * var(--pb-k));width:calc(420px * var(--pb-k))}" +
  ".pb-root[data-size=m] .pb-toast{right:calc(-104px * var(--pb-k));bottom:calc(28px * var(--pb-k));max-width:245px;height:auto;min-height:40px;padding:6px 12px 6px 10px;white-space:normal;line-height:1.25}" +
  ".pb-root[data-size=s] .pb-h2{font-size:22px;line-height:1.22}" +
  /* full-width spacious sections */
  ".pb-section{contain:layout style;scroll-margin-top:82px;position:relative;padding:96px 40px;border-top:1px solid rgba(255,255,255,.09);background:radial-gradient(70% 80% at 85% 15%,var(--pb-glow2),transparent 55%),var(--pb-ink)}" +
  ".pb-section::before{content:'';position:absolute;top:-1px;left:50%;transform:translateX(-50%);width:min(76%,760px);height:1.5px;background:linear-gradient(90deg,transparent,var(--pb-c1),var(--pb-c2),var(--pb-c3),transparent);box-shadow:0 0 22px var(--pb-glow1);opacity:.78;pointer-events:none}" +
  ".pb-section::after{content:'';position:absolute;inset:0;background-image:radial-gradient(rgba(34,211,238,.09) 1px,transparent 1px);background-size:32px 32px;mask-image:radial-gradient(ellipse at 50% 45%,#000 15%,transparent 78%);-webkit-mask-image:radial-gradient(ellipse at 50% 45%,#000 15%,transparent 78%);pointer-events:none;z-index:0}" +
  ".pb-section-alt{background:radial-gradient(70% 80% at 15% 20%,var(--pb-glow1),transparent 55%),linear-gradient(180deg,rgba(12,15,34,.5),var(--pb-ink))}" +
  ".pb-wrap{position:relative;z-index:1;max-width:1200px;margin:0 auto}" +
  ".pb-sec-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:24px;margin-bottom:44px}" +
  ".pb-sec-title{font-family:" + DISPLAY + ";font-size:clamp(30px,4.1vw,46px);line-height:1.12;font-weight:600;letter-spacing:-.03em;color:#fff;margin-top:12px}" +
  ".pb-sec-sub{font-size:15px;line-height:1.6;color:#a9aed0;max-width:560px;margin-top:10px}" +
  ".pb-filter-bar{display:flex;flex-wrap:wrap;gap:8px;padding:6px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1)}" +
  ".pb-proj-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}" +
  ".pb-proj-card,.pb-journey-card{position:relative;overflow:hidden;display:flex;flex-direction:column;gap:16px;padding:26px;border-radius:22px;background:linear-gradient(168deg,rgba(18,22,44,.9),rgba(7,9,19,.96));border:1px solid rgba(255,255,255,.13);box-shadow:0 28px 66px -24px rgba(0,0,0,.84),inset 0 1px 0 rgba(255,255,255,.14)}" +
  ".pb-proj-accent-bar{position:absolute;top:0;left:0;right:0;height:3px;opacity:.92;transition:height .25s,opacity .25s}" +
  ".pb-spot-card:hover .pb-proj-accent-bar{opacity:1}" +
  ".pb-proj-card-top,.pb-journey-top{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:42px}" +
  ".pb-proj-icon{width:40px;height:40px;border-radius:12px;border:1px solid;display:grid;place-items:center;flex:none;transition:transform .28s cubic-bezier(.22,1,.36,1)}" +
  ".pb-spot-card:hover .pb-proj-icon{transform:scale(1.1) rotate(-4deg)}" +
  ".pb-proj-cats{display:flex;flex-wrap:wrap;gap:5px;justify-content:flex-end;align-items:center}" +
  ".pb-proj-cats .pb-badge{height:23px;padding:0 8px;font-size:11px}" +
  ".pb-proj-num{font-family:" + MONO + ";font-size:11px;font-weight:700;letter-spacing:.08em;opacity:.88}" +
  ".pb-arch-status-wrap{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;width:100%}" +
  ".pb-arch-applied{font-size:11.5px;color:var(--pb-mute);padding:3px 9px;border-radius:7px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)}" +
  ".pb-trace-actions{display:inline-flex;align-items:center;gap:10px}" +
  ".pb-trace-total{font-size:11.5px;font-family:" + MONO + ";color:var(--pb-c1);padding:5px 10px;border-radius:8px;background:rgba(34,211,238,.09);border:1px solid rgba(34,211,238,.28)}" +
  ".pb-proj-card h3,.pb-journey-card h3{font-family:" + DISPLAY + ";font-size:19.5px;font-weight:600;color:#fff;letter-spacing:-.015em}" +
  ".pb-proj-desc{font-size:14px;line-height:1.6;color:#b4b8ce}" +
  ".pb-proj-feats{list-style:none;padding:0;display:flex;flex-direction:column;gap:8px;font-size:13px;line-height:1.45;color:#d6d9ec}" +
  ".pb-proj-feats li{display:flex;align-items:flex-start;gap:8px;transition:transform .2s cubic-bezier(.22,1,.36,1)}" +
  ".pb-spot-card:hover .pb-proj-feats li:hover{transform:translateX(3px)}" +
  ".pb-proj-feats li svg{margin-top:2px;flex:none}" +
  ".pb-proj-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto;padding-top:6px}" +
  ".pb-btn-ghost,.pb-btn-glow{position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:6px;padding:8px 11.5px;border-radius:10px;font-size:12.5px;font-weight:600;transition:all .2s}" +
  ".pb-btn-ghost{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:#e8eaf5}" +
  ".pb-btn-ghost:hover{background:rgba(255,255,255,.12);transform:translateY(-1px)}" +
  ".pb-btn-glow{background:linear-gradient(135deg,var(--pb-c1),var(--pb-c2));color:#05060f}" +
  ".pb-btn-glow::after{content:'';position:absolute;top:0;left:-120%;width:70%;height:100%;background:linear-gradient(110deg,transparent 20%,rgba(255,255,255,.42) 50%,transparent 80%);transform:skewX(-18deg);pointer-events:none;transition:left .55s cubic-bezier(.2,.8,.2,1)}" +
  ".pb-btn-glow:hover::after{left:140%}" +
  ".pb-btn-glow:hover{filter:brightness(1.08);transform:translateY(-1px)}" +
  ".pb-journey-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}" +
  ".pb-journey-card>.pb-skill-pills{margin-top:auto;padding-top:6px}" +
  ".pb-journey-org{font-size:14.5px;font-weight:500;color:var(--pb-c1);margin-top:-8px}" +
  ".pb-journey-meta{display:flex;flex-wrap:wrap;gap:14px;font-size:12.5px;color:var(--pb-mute)}" +
  ".pb-journey-meta span{display:inline-flex;align-items:center;gap:6px}" +
  ".pb-stats-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px;margin-top:44px}" +
  ".pb-stat-card{position:relative;overflow:hidden;padding:24px;border-radius:20px;background:linear-gradient(168deg,rgba(18,22,44,.9),rgba(7,9,19,.96));border:1px solid rgba(255,255,255,.13);box-shadow:0 24px 56px -24px rgba(0,0,0,.82),inset 0 1px 0 rgba(255,255,255,.14);display:flex;flex-direction:column;gap:8px}" +
  ".pb-stat-aura{position:absolute;top:0;right:0;width:110px;height:110px;pointer-events:none;animation:pb-aura-pulse 6s ease-in-out infinite alternate}" +
  ".pb-stat-val{font-family:" + DISPLAY + ";font-size:36px;font-weight:700;color:#fff;letter-spacing:-.03em;margin-top:4px;font-variant-numeric:tabular-nums}" +
  ".pb-stat-lbl{font-size:14px;font-weight:600;color:#eef0fa}" +
  ".pb-stat-sub{font-size:12.5px;color:var(--pb-mute)}" +
  /* footer */
  ".pb-footer{contain:layout style;scroll-margin-top:82px;position:relative;padding:88px 40px 36px;border-top:1px solid rgba(255,255,255,.1);background:radial-gradient(65% 110% at 10% 0%,var(--pb-glow1),transparent 55%),radial-gradient(65% 110% at 90% 10%,var(--pb-glow2),transparent 55%),var(--pb-ink);font-size:13.5px;color:var(--pb-mute)}" +
  ".pb-footer::before{content:'';position:absolute;top:-1px;left:50%;transform:translateX(-50%);width:min(76%,760px);height:1.5px;background:linear-gradient(90deg,transparent,var(--pb-c1),var(--pb-c2),var(--pb-c3),transparent);box-shadow:0 0 22px var(--pb-glow1);opacity:.78;pointer-events:none}" +
  ".pb-fmain{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:48px;align-items:start}" +
  ".pb-fcall{display:flex;flex-direction:column;align-items:flex-start;gap:16px}" +
  ".pb-contact-cards{display:grid;grid-template-columns:1fr;gap:12px;width:100%;margin-top:6px}" +
  ".pb-contact-tile{display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);color:#f1f2fb;transition:transform .22s cubic-bezier(.22,1,.36,1),border-color .22s,background .22s}" +
  ".pb-contact-tile:hover{transform:translateX(4px);background:rgba(255,255,255,.065);border-color:rgba(34,211,238,.32)}" +
  ".pb-live-eq{display:inline-flex;align-items:flex-end;gap:2px;height:11px}" +
  ".pb-live-eq i{width:2px;height:11px;transform-origin:bottom;border-radius:99px;background:var(--pb-c1);animation:pb-eq-bar .9s ease-in-out infinite alternate}" +
  ".pb-live-eq i:nth-child(2){animation-delay:-.3s;background:var(--pb-c2)}" +
  ".pb-live-eq i:nth-child(3){animation-delay:-.6s;background:var(--pb-c3)}" +
  ".pb-avail-dot{position:relative;display:inline-block;width:6px;height:6px;border-radius:50%;background:#34d399;margin-left:6px;box-shadow:0 0 8px #34d399;vertical-align:middle;animation:pb-blink 2.2s ease-in-out infinite}" +
  ".pb-avail-dot::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:1.5px solid #34d399;animation:pb-sonar 2.2s cubic-bezier(.16,1,.3,1) infinite}" +
  ".pb-contact-tile>svg{color:var(--pb-c1);flex:none}" +
  ".pb-contact-tile div{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}" +
  ".pb-contact-tile small{font-size:11px;color:var(--pb-mute);text-transform:uppercase;letter-spacing:.05em}" +
  ".pb-contact-tile a,.pb-contact-tile span{font-size:14px;color:#fff;overflow-wrap:anywhere}" +
  ".pb-copy-btn{width:32px;height:32px;border-radius:8px;background:rgba(255,255,255,.07);display:grid;place-items:center;color:#d8daec;transition:transform .2s,background .2s,color .2s}" +
  ".pb-copy-btn:hover{transform:scale(1.06);background:rgba(255,255,255,.15);color:#fff}" +
  ".pb-factions{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:4px}" +
  ".pb-fcta{height:42px;padding:0 18px;border-radius:11px;font-size:14px}" +
  ".pb-mini-cta{height:42px;padding:0 15px;border-radius:11px}" +
  ".pb-mini-cta:hover{transform:translateY(-2px);border-color:rgba(34,211,238,.38);box-shadow:0 10px 24px -14px var(--pb-glow1)}" +
  ".pb-msg-card{position:relative;overflow:hidden;display:flex;flex-direction:column;gap:14px;padding:26px;border-radius:22px;background:linear-gradient(165deg,rgba(18,22,44,.94),rgba(7,9,19,.98));border:1px solid rgba(255,255,255,.15);box-shadow:0 28px 72px -20px rgba(0,0,0,.86),inset 0 1px 0 rgba(255,255,255,.15);transition:border-color .25s,box-shadow .25s}" +
  ".pb-backtop{padding:7px 13px;border-radius:99px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.11);font-size:12.5px;font-weight:500;transition:transform .2s,border-color .2s,background .2s}" +
  ".pb-backtop:hover{transform:translateY(-2px);background:rgba(255,255,255,.1);border-color:rgba(34,211,238,.4)}" +
  ".pb-msg-card:focus-within{border-color:rgba(34,211,238,.45);box-shadow:0 24px 64px -18px rgba(34,211,238,.18)}" +
  ".pb-msg-modes{display:inline-flex;gap:3px;padding:3px;border-radius:9px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08)}" +
  ".pb-msg-modes button{position:relative;padding:5px 10px;border-radius:7px;font-size:11.5px;color:var(--pb-mute);transition:color .2s}" +
  ".pb-msg-modes button span{position:relative;z-index:1}" +
  ".pb-msg-modes button.pb-mm-on{color:#fff}" +
  ".pb-mm-pill{position:absolute;inset:0;z-index:0;border-radius:inherit;background:linear-gradient(135deg,color-mix(in srgb,var(--pb-c1) 24%,transparent),color-mix(in srgb,var(--pb-c2) 24%,transparent));box-shadow:inset 0 0 0 1px rgba(255,255,255,.2)}" +
  ".pb-msg-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}" +
  ".pb-field{display:flex;flex-direction:column;gap:6px}" +
  ".pb-field label{font-size:12px;font-weight:500;color:#cbd0e4}" +
  ".pb-field-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px}" +
  ".pb-field-row small{font-size:11px;color:var(--pb-mute)}" +
  ".pb-input-wrap{display:flex;align-items:center;gap:10px;padding:0 12px;border-radius:11px;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.11);transition:border-color .2s,box-shadow .2s}" +
  ".pb-input-wrap:focus-within{border-color:var(--pb-c1);box-shadow:0 0 0 3px rgba(34,211,238,.12)}" +
  ".pb-input-wrap.pb-input-err{border-color:rgba(244,63,94,.75)}" +
  ".pb-input-wrap svg{color:var(--pb-mute);flex:none}" +
  ".pb-input-wrap:focus-within svg{color:var(--pb-c1)}" +
  ".pb-textarea-wrap{align-items:flex-start;padding-top:11px}" +
  ".pb-textarea-wrap svg{margin-top:2px}" +
  ".pb-input-wrap input,.pb-input-wrap textarea{width:100%;padding:10px 0;background:none;border:0;outline:none;color:#f3f4fa;font:inherit;font-size:13.5px;resize:vertical}" +
  ".pb-textarea-wrap textarea{padding-top:0}" +
  ".pb-input-wrap input::placeholder,.pb-input-wrap textarea::placeholder{color:#747994}" +
  ".pb-field-err{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:#fb7185}" +
  ".pb-send-btn{justify-content:center;width:100%;margin-top:2px}" +
  ".pb-send-btn:disabled{opacity:.72;cursor:wait}" +
  ".pb-spin-ico{animation:pb-rot 1s linear infinite}" +
  ".pb-msg-state{padding:22px 16px;border-radius:14px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.09);display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px}" +
  ".pb-msg-ok svg{color:#34d399}" +
  ".pb-msg-warn svg{color:var(--pb-c1)}" +
  ".pb-msg-state h4{font-size:17px;font-weight:600;color:#fff}" +
  ".pb-msg-state p{font-size:13px;line-height:1.5;color:#b4b8ce;max-width:400px}" +
  ".pb-msg-state-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:6px}" +
  ".pb-msg-back{font-size:12px;color:var(--pb-mute);margin-top:4px}" +
  ".pb-msg-back:hover{color:#fff}" +
  ".pb-fbar{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:56px;padding-top:22px;border-top:1px solid var(--pb-line)}" +
  ".pb-fbar a{display:inline-flex;align-items:center;gap:6px;color:#e9e8ee}" +
  ".pb-root[data-size=s] .pb-section{padding:64px 16px 52px}" +
  ".pb-root[data-size=s] .pb-footer{padding:64px 16px calc(76px + env(safe-area-inset-bottom,0px))}" +
  ".pb-root[data-size=s] .pb-filter-btn,.pb-root[data-size=s] .pb-toggle-group button{min-height:38px}" +
  ".pb-root[data-size=s] .pb-msg-modes button{min-height:36px;padding:6px 11px;font-size:12px}" +
  ".pb-root[data-size=s] .pb-matrix-skill-btn .pb-tech-pill{min-height:36px;padding:6px 11px;font-size:12.5px}" +
  ".pb-root[data-size=s] .pb-matrix-clear{width:34px;height:34px}" +
  ".pb-root[data-size=s] .pb-copy-btn{width:38px;height:38px}" +
  ".pb-root[data-size=s] .pb-top-fab{right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px))}" +
  ".pb-root[data-size=m] .pb-section{padding:72px 32px}" +
  ".pb-root[data-size=m] .pb-footer{padding:56px 32px 28px}" +
  ".pb-root[data-size=m] .pb-fbar{margin-top:34px}" +
  ".pb-root[data-size=m] .pb-proj-grid{grid-template-columns:repeat(2,minmax(0,1fr))}" +
  ".pb-root[data-size=m] .pb-journey-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}" +
  ".pb-root[data-size=m] .pb-journey-grid>*:first-child{grid-column:span 2}" +
  ".pb-root[data-size=s] .pb-stats-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}" +
  ".pb-root[data-size=s] .pb-fmain{grid-template-columns:1fr;gap:28px}" +
  ".pb-root[data-size=m] .pb-fmain{gap:28px}" +
  ".pb-root[data-size=s] .pb-msg-grid{grid-template-columns:1fr}" +
  ".pb-root[data-size=s] .pb-proj-grid,.pb-root[data-size=s] .pb-journey-grid,.pb-root[data-size=s] .pb-cert-grid,.pb-root[data-size=s] .pb-radar-pills{grid-template-columns:1fr}" +
  ".pb-root[data-size=s] .pb-fbar{flex-direction:column;align-items:flex-start;margin-top:36px}" +
  ".pb-root[data-size=s] .pb-proj-card,.pb-root[data-size=s] .pb-journey-card,.pb-root[data-size=s] .pb-msg-card,.pb-root[data-size=s] .pb-lab-panel,.pb-root[data-size=s] .pb-arch-panel,.pb-root[data-size=s] .pb-detail-modal{padding:18px;border-radius:16px}" +
  ".pb-root[data-size=s] .pb-stat-card{padding:16px}" +
  ".pb-root[data-size=s] .pb-stat-val{font-size:26px}" +
  ".pb-root[data-size=s] .pb-eq-track{gap:2.5px}" +
  ".pb-root[data-size=s] .pb-msg-modes{flex-wrap:wrap;max-width:100%}" +
  ".pb-root[data-size=s] .pb-timeline-nodes{flex-direction:column;align-items:stretch}" +
  ".pb-root[data-size=s] .pb-timeline-nodes button{justify-content:flex-start}" +
  "@media (max-width:1380px) and (min-width:700px){.pb-section{padding:70px 32px}.pb-sec-head{margin-bottom:32px;gap:18px}.pb-sec-title{font-size:clamp(26px,3.2vw,38px)}.pb-arch-panel,.pb-lab-panel{padding:22px;margin-bottom:48px}.pb-proj-card,.pb-journey-card{padding:22px;gap:13px}.pb-matrix-wrap{margin-top:64px}.pb-stats-grid{margin-top:34px}.pb-timeline-nodes button{padding:5px 10px;font-size:11.5px}}" +
  "@media (max-height:760px) and (min-width:1100px){.pb-hero{bottom:18px}.pb-tag{font-size:19px}.pb-pane{top:72px}}" +
  "@media (max-width:960px){.pb-wide,.pb-status{display:none}.pb-fmain{grid-template-columns:1fr;gap:32px}.pb-pill{gap:8px;padding:0 6px}}" +
  "@media (max-width:640px){.pb-sec-head{margin-bottom:28px;gap:16px}.pb-filter-bar{width:100%}.pb-filter-btn{flex:1 1 auto;justify-content:center;padding:8px 10px;font-size:12px}.pb-factions a,.pb-factions button{flex:1 1 auto;justify-content:center}.pb-btn-inspect{margin-left:0}.pb-hero-metrics{gap:6px}.pb-hero-actions{gap:6px}}" +
  "@media (max-width:420px){.pb-chip,.pb-meta,.pb-arch-status-tag{white-space:normal}.pb-chip{height:auto;min-height:28px;padding:4px 10px}.pb-copy-toast{text-align:center}}" +
  "@media (max-width:375px){.pb-root[data-size=s] .pb-pill{height:46px;padding:0 6px;gap:6px}.pb-root[data-size=s] .pb-cta{height:36px;padding:0 11px;font-size:12px}.pb-root[data-size=s] .pb-hero{padding:10px 12px}.pb-root[data-size=s] .pb-tag{font-size:15.5px}.pb-root[data-size=s] .pb-hm-pill{font-size:10.5px;padding:4px 8px}.pb-root[data-size=s] .pb-mini-link{min-height:34px;padding:5px 10px;font-size:11.5px}.pb-root[data-size=s] .pb-c1{width:92px;height:90px;top:-100px}.pb-root[data-size=s] .pb-photo figcaption{font-size:9px;padding:0 4px;white-space:nowrap}.pb-root[data-size=s] .pb-photo figcaption span:last-child{font-size:8.5px}.pb-root[data-size=s] .pb-focus{width:calc(100% - 100px);height:90px;top:-100px;padding:8px}.pb-root[data-size=s] .pb-c2{width:92px;height:88px;bottom:-116px}.pb-root[data-size=s] .pb-add{left:100px;bottom:-66px;height:34px;font-size:11.5px}.pb-root[data-size=s] .pb-toast{left:100px;bottom:-118px;min-height:38px;font-size:10.5px}.pb-root[data-size=s] .pb-sec-title{font-size:26px}.pb-root[data-size=s] .pb-h2{font-size:19.5px}}" +
  "@media (max-width:380px){.pb-root[data-size=s] .pb-stats-grid{grid-template-columns:1fr}.pb-root[data-size=s] .pb-modal-arch{grid-template-columns:1fr}}" +
  "@media (max-height:690px) and (max-width:699px){.pb-root[data-size=s] .pb-hero{padding:10px 12px}.pb-root[data-size=s] .pb-badges{margin-bottom:6px}.pb-root[data-size=s] .pb-tag{font-size:16px}.pb-root[data-size=s] .pb-hero-metrics{margin-top:7px}.pb-root[data-size=s] .pb-hero-actions{margin-top:7px}.pb-root[data-size=s] .pb-scroll-cue{display:none}.pb-root[data-size=s] .pb-pane{top:35%}}" +
  "@media (max-height:540px) and (orientation:landscape){.pb-scroll-cue,.pb-c1,.pb-c2,.pb-add,.pb-focus,.pb-toast{display:none}.pb-root[data-size=m] .pb-hero{left:16px;bottom:10px;max-width:min(48%,385px);padding:8px 11px}.pb-root[data-size=m] .pb-tag{font-size:14.5px;line-height:1.22}.pb-root[data-size=m] .pb-badges{margin-bottom:4px;gap:6px}.pb-root[data-size=m] .pb-chip{min-height:24px;padding:2px 8px;font-size:11px}.pb-root[data-size=m] .pb-meta{min-height:24px;font-size:11px}.pb-root[data-size=m] .pb-hero-metrics{margin-top:5px;gap:5px}.pb-root[data-size=m] .pb-hm-pill{font-size:10.5px;padding:3px 7px}.pb-root[data-size=m] .pb-hero-actions{margin-top:5px;gap:5px}.pb-root[data-size=m] .pb-mini-link{height:28px;padding:0 9px;font-size:11px}.pb-pane{top:58px}.pb-h2{font-size:18.5px}}" +
  "@media (hover:none),(pointer:coarse){.pb-preview-hint{opacity:.9;transform:none}.pb-input-wrap input,.pb-input-wrap textarea,.pb-cmd-input-row input{font-size:16px}}" +
  "@keyframes pb-blink{0%,100%{opacity:1}50%{opacity:.35}}" +
  "@keyframes pb-grow{from{transform:scaleY(.04)}to{transform:scaleY(1)}}" +
  "@keyframes pb-float{from{transform:translate(0,0) scale(1)}to{transform:translate(4vw,3vh) scale(1.08)}}" +
  "@keyframes pb-shimmer{0%{background-position:0% 50%}100%{background-position:220% 50%}}" +
  "@keyframes pb-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(4px)}}" +
  "@keyframes pb-eq-bar{0%{transform:scaleY(.28);opacity:.65}100%{transform:scaleY(1);opacity:1}}" +
  "@keyframes pb-sonar{0%{transform:scale(.6);opacity:.9}100%{transform:scale(2.4);opacity:0}}" +
  "@keyframes pb-aura-pulse{0%{transform:scale(1);opacity:.78}100%{transform:scale(1.14);opacity:1}}" +
  "@keyframes pb-photon{0%{transform:translateX(-110px);opacity:0}18%{opacity:1}82%{opacity:1}100%{transform:translateX(1200px);opacity:0}}" +
  "@keyframes pb-spin{from{transform:translate(-50%,-50%) rotate(0deg)}to{transform:translate(-50%,-50%) rotate(360deg)}}" +
  "@keyframes pb-rot{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}" +
  "@keyframes pb-cur-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}" +
  "@keyframes pb-cur-ripple{0%{transform:scale(.22);opacity:.88}100%{transform:scale(1.85);opacity:0}}" +
  "@keyframes pb-spark-draw{0%{stroke-dashoffset:320;opacity:.35}35%,80%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:.75}}" +
  "@keyframes pb-dash{from{stroke-dashoffset:18}to{stroke-dashoffset:0}}" +
  ".pb-cta:active,.pb-btn-glow:active,.pb-btn-ghost:active,.pb-mini-link:active,.pb-ma-btn:active{transform:scale(.97)}" +
  "@media (hover:hover) and (pointer:fine){.pb-link:hover{color:#fff;background:rgba(255,255,255,.05)}.pb-cta:hover{filter:brightness(1.08);transform:translateY(-1px)}.pb-keys>*:hover,.pb-mini-link:hover,.pb-mini-cta:hover{background:rgba(255,255,255,.13)}.pb-seg button:hover,.pb-filter-btn:hover{color:#f3f4fa}.pb-photo:hover{border-color:var(--pb-c1);box-shadow:0 24px 60px -16px var(--pb-glow1)}}" +
  "@media (prefers-reduced-motion:reduce){.pb-bars i,.pb-status i,.pb-caret,.pb-orb,.pb-menu-live i,.pb-menu-live i::after,.pb-live-beacon,.pb-sm-beacon,.pb-stat-aura,.pb-section::before,.pb-footer::before,.pb-timeline-photon,.pb-timeline-nodes i,.pb-brand-mark,.pb-arsenal-dom-ico,.pb-learning-ico svg,.pb-top-progress-fill,.pb-live-eq i,.pb-avail-dot,.pb-avail-dot::after,.pb-spark-draw,.pb-spark-flow,.pb-reticle,.pb-grad-text,.pb-cur-orbit,.pb-cur-ripple,.pb-scroll-cue{animation:none}.pb-pill,.pb-badges,.pb-tag,.pb-hero-metrics,.pb-hero-actions,.pb-scroll-cue,.pb-menu,.pb-menu-card,.pb-menu-card::after,.pb-menu-actions,.pb-menu-foot,.pb-cta::after,.pb-btn-glow::after,.pb-cert-tile::after{transition:none}}"
