import * as React from "react"
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from "framer-motion"

type SpotlightCardProps = {
  children: React.ReactNode
  id?: string
  className?: string
  accent?: string
  delay?: number
  as?: "article" | "div"
}

/** Glass card with viewport spring reveal, 3D perspective tilt, and cursor-tracked spotlight. */
export function SpotlightCard({
  children,
  id,
  className = "",
  accent = "var(--pb-c1)",
  delay = 0,
  as = "article",
}: SpotlightCardProps) {
  const ref = React.useRef<HTMLDivElement | null>(null)
  const rafRef = React.useRef<number>(0)
  const reduce = useReducedMotion()

  React.useEffect(() => () => cancelAnimationFrame(rafRef.current), [])

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = ref.current
    if (!el || reduce || e.pointerType === "touch") return
    const cx = e.clientX
    const cy = e.clientY
    cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect()
      const x = cx - r.left
      const y = cy - r.top
      const rx = ((y / r.height - 0.5) * -7.5).toFixed(2)
      const ry = ((x / r.width - 0.5) * 7.5).toFixed(2)
      el.style.setProperty("--mx", `${x.toFixed(1)}px`)
      el.style.setProperty("--my", `${y.toFixed(1)}px`)
      el.style.setProperty("--rx", `${rx}deg`)
      el.style.setProperty("--ry", `${ry}deg`)
      el.dataset.hover = "1"
    })
  }

  const handleLeave = () => {
    cancelAnimationFrame(rafRef.current)
    const el = ref.current
    if (!el) return
    el.style.setProperty("--rx", "0deg")
    el.style.setProperty("--ry", "0deg")
    delete el.dataset.hover
  }

  const Comp = as === "div" ? motion.div : motion.article

  return (
    <Comp
      ref={ref}
      id={id}
      className={"pb-spot-card " + className}
      style={{ "--spot-accent": accent } as React.CSSProperties}
      initial={reduce ? false : { opacity: 0, y: 28, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.58, delay, ease: [0.22, 1, 0.36, 1] }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <div className="pb-spot-glow" aria-hidden="true" />
      {children}
    </Comp>
  )
}

/** Smoothly counts from 0 up to the numeric prefix inside `value` (e.g., "44+", "85%", "6"), and transitions smoothly on dynamic value toggles. */
export function AnimatedCounter({ value }: { value: string }) {
  const ref = React.useRef<HTMLSpanElement | null>(null)
  const inView = useInView(ref, { once: true, amount: "some" })
  const reduce = useReducedMotion()
  const match = value.match(/^(\d+)(.*)$/)
  const target = match ? Number(match[1]) : 0
  const suffix = match ? match[2] : ""
  const initialTargetRef = React.useRef(target)
  const hasChangedRef = React.useRef(false)
  const currentRef = React.useRef(reduce ? target : 0)
  const [display, setDisplay] = React.useState(reduce ? target : 0)

  React.useEffect(() => {
    if (target !== initialTargetRef.current) hasChangedRef.current = true
    const isDynamicUpdate = hasChangedRef.current
    if (!inView && !isDynamicUpdate) return
    if (reduce || !match) {
      currentRef.current = target
      setDisplay(target)
      return
    }
    const from = isDynamicUpdate ? currentRef.current : 0
    const start = performance.now()
    const dur = isDynamicUpdate ? 420 : 950
    let raf = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / dur)
      const eased = 1 - Math.pow(1 - t, 3)
      const next = Math.round(from + (target - from) * eased)
      currentRef.current = next
      setDisplay(next)
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [inView, reduce, target])

  return (
    <span ref={ref}>
      {match ? `${display}${suffix}` : value}
    </span>
  )
}

/** Nanotech stealth pointer cursor + spring orbital reticle + ambient aurora for desktop pointers. */
export function CursorHalo() {
  const reduce = useReducedMotion()
  const mx = useMotionValue(-400)
  const my = useMotionValue(-400)
  const rx = useSpring(mx, { stiffness: 460, damping: 32, mass: 0.28 })
  const ry = useSpring(my, { stiffness: 460, damping: 32, mass: 0.28 })
  const sx = useSpring(mx, { stiffness: 180, damping: 26, mass: 0.45 })
  const sy = useSpring(my, { stiffness: 180, damping: 26, mass: 0.45 })

  const [visible, setVisible] = React.useState(false)
  const [kind, setKind] = React.useState<"idle" | "link" | "card" | "text" | "canvas">("idle")
  const [down, setDown] = React.useState(false)
  const [ripples, setRipples] = React.useState<{ id: number; x: number; y: number }[]>([])
  const rippleIdRef = React.useRef(0)
  const timersRef = React.useRef<number[]>([])

  React.useEffect(() => {
    if (typeof document === "undefined") return
    document.documentElement.classList.toggle("pb-nanocur", visible && !reduce)
    return () => {
      document.documentElement.classList.remove("pb-nanocur")
    }
  }, [visible, reduce])

  React.useEffect(() => {
    if (reduce || typeof window === "undefined") return
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches
    if (!fine) return

    const classify = (t: EventTarget | null): "idle" | "link" | "card" | "text" | "canvas" => {
      if (!(t instanceof Element)) return "idle"
      if (t.closest("input,textarea,select,[contenteditable='true']")) return "text"
      if (t.closest("a,button:not(:disabled),[role='button']:not([aria-disabled='true']),summary,.pb-cta,.pb-btn-glow,.pb-btn-ghost,.pb-mini-link,.pb-ma-btn,.pb-toast-btn,.pb-tl-btn")) return "link"
      if (t.closest(".pb-spot-card,.pb-proj-preview-btn,.pb-arch-node,.pb-node,.pb-ec-chip")) return "card"
      if (t.closest("canvas.pb-gl")) return "canvas"
      return "idle"
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      mx.set(e.clientX)
      my.set(e.clientY)
      setVisible(true)
      const next = classify(e.target)
      setKind((prev) => (prev === next ? prev : next))
    }

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      mx.set(e.clientX)
      my.set(e.clientY)
      setVisible(true)
      setDown(true)
      const next = classify(e.target)
      setKind((prev) => (prev === next ? prev : next))
      const id = ++rippleIdRef.current
      setRipples((prev) => [...prev.slice(-2), { id, x: e.clientX, y: e.clientY }])
      const timer = window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id))
      }, 420)
      timersRef.current.push(timer)
    }

    const onUp = () => setDown(false)
    const onHide = () => {
      setVisible(false)
      setDown(false)
    }

    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerdown", onDown, { passive: true })
    window.addEventListener("pointerup", onUp, { passive: true })
    window.addEventListener("blur", onHide)
    document.documentElement.addEventListener("mouseleave", onHide)
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("blur", onHide)
      document.documentElement.removeEventListener("mouseleave", onHide)
      timersRef.current.forEach((t) => window.clearTimeout(t))
      timersRef.current = []
    }
  }, [mx, my, reduce])

  if (reduce) return null
  return (
    <>
      <motion.div
        className="pb-cursor-halo"
        style={{ x: sx, y: sy, opacity: visible ? 0.34 : 0 }}
        aria-hidden="true"
      />
      {ripples.map((r) => (
        <span
          key={r.id}
          className="pb-cur-ripple"
          style={{ left: r.x, top: r.y }}
          aria-hidden="true"
        />
      ))}
      <motion.div
        className="pb-cur-ring"
        data-state={kind}
        data-down={down ? "1" : undefined}
        data-vis={visible ? "1" : undefined}
        style={{ x: rx, y: ry }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" width="32" height="32">
          <defs>
            <linearGradient id="pb-cur-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="60%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#f43f8e" />
            </linearGradient>
          </defs>
          <g className="pb-cur-orbit">
            <circle
              cx="16"
              cy="16"
              r="13.5"
              fill="none"
              stroke="url(#pb-cur-grad)"
              strokeWidth="1.2"
              strokeDasharray="14 7.2"
              strokeLinecap="round"
            />
          </g>
          <g className="pb-cur-ticks" stroke="#22d3ee" strokeWidth="1.15" strokeLinecap="round">
            <line x1="16" y1="0.8" x2="16" y2="3.2" />
            <line x1="16" y1="28.8" x2="16" y2="31.2" />
            <line x1="0.8" y1="16" x2="3.2" y2="16" />
            <line x1="28.8" y1="16" x2="31.2" y2="16" />
          </g>
        </svg>
      </motion.div>
      <motion.div
        className="pb-cur-core"
        data-state={kind}
        data-down={down ? "1" : undefined}
        data-vis={visible ? "1" : undefined}
        style={{ x: mx, y: my }}
        aria-hidden="true"
      >
        <svg className="pb-cur-arrow" viewBox="0 0 24 24" width="22" height="22">
          <defs>
            <linearGradient id="pb-arrow-edge" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="48%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>
          <path
            d="M1.5 1.5 L18.2 9.1 L11.3 11.6 L8.8 18.5 Z"
            fill="#070a18"
            fillOpacity="0.95"
            stroke="url(#pb-arrow-edge)"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path
            d="M2.4 2.4 L11.1 11.4"
            stroke="rgba(34,211,238,0.55)"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
        </svg>
        <span className="pb-cur-ibeam" />
      </motion.div>
    </>
  )
}
