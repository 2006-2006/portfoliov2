import * as React from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Loader2,
  Mail,
  MessageSquare,
  Send,
  ShieldAlert,
  User,
} from "lucide-react"

type FormState = {
  name: string
  from: string
  subject: string
  body: string
}

type FieldErrors = Partial<Record<keyof FormState, string>>
type DeliveryMode = "direct" | "gmail" | "mailto"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validateForm(f: FormState, mode: DeliveryMode): FieldErrors {
  const errs: FieldErrors = {}
  const nameLen = f.name.trim().length
  const emailVal = f.from.trim()
  if (mode === "direct") {
    if (nameLen < 2) errs.name = "Please enter your name (at least 2 characters)."
    if (!EMAIL_RE.test(emailVal)) errs.from = "Please enter a valid email address."
  } else if (emailVal.length > 0 && !EMAIL_RE.test(emailVal)) {
    errs.from = "Please enter a valid email address or leave blank."
  }
  if (f.subject.trim().length < 3) errs.subject = "Please enter a subject (at least 3 characters)."
  if (f.body.trim().length < 8) errs.body = "Please write a brief message (at least 8 characters)."
  return errs
}

export function ContactForm({
  recipientEmail,
  onToast,
}: {
  recipientEmail: string
  onToast: (msg: string) => void
}) {
  const [form, setForm] = React.useState<FormState>({ name: "", from: "", subject: "", body: "" })
  const [errors, setErrors] = React.useState<FieldErrors>({})
  const [mode, setMode] = React.useState<DeliveryMode>("direct")
  const [status, setStatus] = React.useState<"idle" | "sending" | "sent" | "activation" | "fallback">("idle")
  const [serverDetail, setServerDetail] = React.useState<string>("")
  const [copiedMsg, setCopiedMsg] = React.useState(false)
  const abortRef = React.useRef<AbortController | null>(null)
  const copyTimerRef = React.useRef<number>(0)
  const warmedRef = React.useRef(false)
  const web3FormsKey = (import.meta.env.VITE_WEB3FORMS_KEY as string | undefined)?.trim() || ""

  React.useEffect(() => {
    return () => {
      abortRef.current?.abort()
      window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  const warmRelay = React.useCallback(() => {
    if (warmedRef.current || typeof window === "undefined") return
    warmedRef.current = true
    const target = web3FormsKey ? "https://api.web3forms.com/" : "https://shipmyform.com/"
    fetch(target, { method: "HEAD", mode: "no-cors" }).catch(() => {})
  }, [web3FormsKey])

  const buildMailUrls = (f: FormState) => {
    const cleanName = f.name.trim()
    const cleanFrom = f.from.trim()
    const cleanSub = f.subject.trim()
    const cleanBody = f.body.trim()
    const sigParts: string[] = []
    if (cleanName) sigParts.push(`From: ${cleanName}`)
    if (cleanFrom) sigParts.push(`Reply-To: ${cleanFrom}`)
    const signature = sigParts.length ? `\n\n—\n${sigParts.join("\n")}` : ""
    const bodyText = `Hi Yogeshwaran,\n\n${cleanBody}${signature}`
    const sub = encodeURIComponent(cleanSub)
    const mailtoBody = encodeURIComponent(bodyText.replace(/\r?\n/g, "\r\n"))
    const gmailBody = encodeURIComponent(bodyText)
    const toEnc = encodeURIComponent(recipientEmail.trim())
    return {
      plainText: `To: ${recipientEmail}\nSubject: ${cleanSub}\n\n${bodyText}`,
      mailtoUrl: `mailto:${recipientEmail.trim()}?subject=${sub}&body=${mailtoBody}`,
      gmailUrl: `https://mail.google.com/mail/?view=cm&fs=1&to=${toEnc}&su=${sub}&body=${gmailBody}`,
    }
  }

  const updateField = <K extends keyof FormState>(key: K, val: string) => {
    setForm((prev) => ({ ...prev, [key]: val }))
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
  }

  const launchLink = (href: string, newTab: boolean) => {
    const a = document.createElement("a")
    a.href = href
    if (newTab) {
      a.target = "_blank"
      a.rel = "noopener noreferrer"
    }
    a.style.display = "none"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validateForm(form, mode)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    setServerDetail("")
    const { gmailUrl, mailtoUrl } = buildMailUrls(form)

    if (mode === "gmail") {
      launchLink(gmailUrl, true)
      setStatus("sent")
      onToast("Opened pre-filled draft in Gmail Web")
      return
    }

    if (mode === "mailto") {
      launchLink(mailtoUrl, false)
      setStatus("sent")
      onToast("Launched your default mail app")
      return
    }

    await sendDirect()
  }

  const sendDirect = async () => {
    setStatus("sending")
    abortRef.current?.abort()
    const ctrl = new AbortController()
    abortRef.current = ctrl
    const timeoutId = window.setTimeout(() => ctrl.abort(), 10000)
    try {
      const endpoint = web3FormsKey
        ? "https://api.web3forms.com/submit"
        : `https://shipmyform.com/to/${encodeURIComponent(recipientEmail.trim())}`

      const payload: Record<string, string> = {
        name: form.name.trim(),
        email: form.from.trim(),
        subject: form.subject.trim(),
        _subject: `[Portfolio] ${form.subject.trim()}`,
        message: form.body.trim(),
      }
      if (web3FormsKey) {
        payload.access_key = web3FormsKey
      } else {
        payload._gotcha = ""
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      })
      const data = await res.json().catch(() => ({}))
      const fieldErr =
        data?.fields && typeof data.fields === "object"
          ? Object.values(data.fields).find((v): v is string => typeof v === "string" && v.length > 0)
          : ""
      const errCode = typeof data?.error === "string" ? data.error : ""
      const msg =
        typeof data?.message === "string"
          ? data.message
          : typeof data?.error === "string"
            ? data.error
            : fieldErr

      if (res.ok && data?.ok !== false && data?.success !== false && data?.success !== "false") {
        if (
          data?.pending ||
          data?.pending_activation ||
          data?.status === "pending_activation" ||
          errCode === "activation_pending"
        ) {
          setServerDetail(msg)
          setStatus("activation")
        } else {
          setStatus("sent")
          onToast(`Message delivered directly to ${recipientEmail}`)
        }
      } else if (res.status === 403 && errCode === "activation_pending") {
        setServerDetail(
          msg ||
            `Direct relay activation is still pending for this site origin. Complete activation in ${recipientEmail} or send below via Gmail Web / Mail App.`,
        )
        setStatus("fallback")
      } else if (res.ok && (msg.toLowerCase().includes("activat") || msg.toLowerCase().includes("confirm"))) {
        setServerDetail(msg)
        setStatus("activation")
      } else {
        setServerDetail(msg || `Relay returned status ${res.status}. Please use Gmail Web, Mail App, or copy below.`)
        setStatus("fallback")
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setServerDetail("Request timed out. Please retry Direct Send or use Gmail Web / Mail App below.")
      } else {
        setServerDetail("Could not reach the direct relay right now. Please use Gmail Web, Mail App, or copy below.")
      }
      setStatus("fallback")
    } finally {
      window.clearTimeout(timeoutId)
      if (abortRef.current === ctrl) abortRef.current = null
    }
  }

  const handleCancelSend = () => {
    abortRef.current?.abort()
    abortRef.current = null
    setStatus("idle")
    onToast("Cancelled direct send")
  }

  const handleCopyMessage = () => {
    const { plainText } = buildMailUrls(form)
    navigator.clipboard?.writeText(plainText)
    window.clearTimeout(copyTimerRef.current)
    setCopiedMsg(true)
    onToast("Formatted message copied to clipboard")
    copyTimerRef.current = window.setTimeout(() => setCopiedMsg(false), 2200)
  }

  const resetAll = () => {
    abortRef.current?.abort()
    abortRef.current = null
    setForm({ name: "", from: "", subject: "", body: "" })
    setErrors({})
    setServerDetail("")
    setStatus("idle")
  }

  const { gmailUrl, mailtoUrl } = React.useMemo(() => buildMailUrls(form), [form, recipientEmail])
  const bodyLen = form.body.trim().length

  return (
    <form className="pb-msg-card" onSubmit={handleSubmit} onFocusCapture={warmRelay} noValidate>
      <div className="pb-proj-accent-bar" style={{ background: "linear-gradient(90deg, var(--pb-c1), var(--pb-c2), var(--pb-c3))" }} aria-hidden="true" />
      <div className="pb-ch pb-ch-wrap">
        <span className="pb-ch-ico">
          <span className="pb-win-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <Send size={14} />
          Direct Message
        </span>

        <div className="pb-msg-modes" role="group" aria-label="Message delivery method">
          {(
            [
              { id: "direct", label: "Direct Send" },
              { id: "gmail", label: "Gmail Web" },
              { id: "mailto", label: "Mail App" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              className={mode === m.id ? "pb-mm-on" : ""}
              onClick={() => {
                abortRef.current?.abort()
                abortRef.current = null
                setMode(m.id)
                setErrors({})
                setServerDetail("")
                if (status !== "idle") setStatus("idle")
              }}
            >
              {mode === m.id && (
                <motion.span
                  layoutId="contactModePill"
                  className="pb-mm-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  aria-hidden="true"
                />
              )}
              <span>{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
      {status === "sent" ? (
        <motion.div
          key="sent"
          initial={{ opacity: 0, scale: 0.98, y: 4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: -4 }}
          transition={{ duration: 0.12 }}
          className="pb-msg-state pb-msg-ok"
          role="status"
        >
          <div style={{ position: "relative", display: "grid", placeItems: "center", width: 42, height: 42 }}>
            <motion.span
              aria-hidden="true"
              initial={{ scale: 0.7, opacity: 0.8 }}
              animate={{ scale: 1.85, opacity: 0 }}
              transition={{ duration: 1.15, repeat: Infinity, ease: "easeOut" }}
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                border: "1.5px solid #34d399",
                pointerEvents: "none",
              }}
            />
            <CheckCircle2 size={28} />
          </div>
          <h4>
            {mode === "direct"
              ? "Message Sent Successfully!"
              : mode === "gmail"
                ? "Gmail Draft Opened!"
                : "Mail Composer Opened!"}
          </h4>
          <p>
            {mode === "direct"
              ? `Your message has been submitted to ${recipientEmail}. Thank you for reaching out!`
              : `Your pre-filled message to ${recipientEmail} is ready to send.`}
          </p>
          <div className="pb-msg-state-actions">
            {mode === "mailto" ? (
              <>
                <a className="pb-btn-glow" href={mailtoUrl}>
                  <Mail size={13} /> Relaunch Mail App
                </a>
                <a className="pb-btn-ghost" href={gmailUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink size={13} /> Open Gmail Web
                </a>
              </>
            ) : mode === "gmail" ? (
              <a className="pb-btn-glow" href={gmailUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={13} /> Open Gmail Web
              </a>
            ) : null}
            <button type="button" className="pb-btn-ghost" onClick={handleCopyMessage}>
              {copiedMsg ? <Check size={13} /> : <Copy size={13} />}
              {copiedMsg ? "Copied" : "Copy Message"}
            </button>
            <button type="button" className="pb-btn-ghost" onClick={resetAll}>
              Send Another Message
            </button>
          </div>
        </motion.div>
      ) : status === "activation" ? (
        <motion.div
          key="activation"
          initial={{ opacity: 0, scale: 0.98, y: 4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: -4 }}
          transition={{ duration: 0.12 }}
          className="pb-msg-state pb-msg-warn"
          role="status"
        >
          <ShieldAlert size={26} />
          <h4>One-Time Inbox Confirmation Sent</h4>
          <p>
            Your message is queued securely. Open <strong>{recipientEmail}</strong> once and click the confirmation link so direct submissions arrive automatically in your inbox without opening any email client.
          </p>
          {serverDetail && <small style={{ color: "var(--pb-mute)", maxWidth: 420 }}>{serverDetail}</small>}
          <div className="pb-msg-state-actions">
            <button type="button" className="pb-btn-glow" onClick={sendDirect}>
              <Send size={14} /> Retry Direct Send
            </button>
            <button type="button" className="pb-btn-ghost" onClick={handleCopyMessage}>
              {copiedMsg ? <Check size={14} /> : <Copy size={14} />}
              {copiedMsg ? "Copied" : "Copy Message"}
            </button>
          </div>
          <button type="button" className="pb-msg-back" onClick={() => setStatus("idle")}>
            ← Edit or Send Another
          </button>
        </motion.div>
      ) : status === "fallback" ? (
        <motion.div
          key="fallback"
          initial={{ opacity: 0, scale: 0.98, y: 4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: -4 }}
          transition={{ duration: 0.12 }}
          className="pb-msg-state pb-msg-warn"
          role="status"
        >
          <Mail size={26} />
          <h4>
            {mode === "direct"
              ? "Direct Send Could Not Complete"
              : mode === "gmail"
                ? "Open Gmail Web Compose"
                : "Open Your Mail App"}
          </h4>
          <p>{serverDetail || "Use the action below to complete or copy your message."}</p>
          <div className="pb-msg-state-actions">
            {mode === "direct" ? (
              <>
                <button type="button" className="pb-btn-glow" onClick={sendDirect}>
                  <Send size={14} /> Retry Direct Send
                </button>
                <a className="pb-btn-ghost" href={gmailUrl} target="_blank" rel="noopener noreferrer" onClick={() => onToast("Opened Gmail Web compose")}>
                  <ExternalLink size={14} /> Gmail Web
                </a>
                <a className="pb-btn-ghost" href={mailtoUrl} onClick={() => onToast("Launched default mail app")}>
                  <Mail size={14} /> Mail App
                </a>
              </>
            ) : mode === "gmail" ? (
              <a className="pb-btn-glow" href={gmailUrl} target="_blank" rel="noopener noreferrer" onClick={() => onToast("Opened Gmail Web compose")}>
                <ExternalLink size={14} /> Open Gmail Web
              </a>
            ) : (
              <a className="pb-btn-glow" href={mailtoUrl}>
                <Mail size={14} /> Open Mail App
              </a>
            )}
            <button type="button" className="pb-btn-ghost" onClick={handleCopyMessage}>
              {copiedMsg ? <Check size={14} /> : <Copy size={14} />}
              {copiedMsg ? "Copied" : "Copy Message"}
            </button>
          </div>
          <button type="button" className="pb-msg-back" onClick={() => setStatus("idle")}>
            ← Edit message
          </button>
        </motion.div>
      ) : (
        <motion.div
          key="idle-fields"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.1 }}
          style={{ display: "flex", flexDirection: "column", gap: 14 }}
        >
          <div className="pb-msg-grid">
            <div className="pb-field">
              <label htmlFor="pb-msg-name">
                Your Name{mode !== "direct" && <span style={{ color: "var(--pb-mute)", fontWeight: 400 }}> (Optional)</span>}
              </label>
              <div className={"pb-input-wrap" + (errors.name ? " pb-input-err" : "")}>
                <User size={14} />
                <input
                  id="pb-msg-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={120}
                  disabled={status === "sending"}
                  placeholder="e.g., Alex Morgan"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  aria-invalid={!!errors.name}
                />
              </div>
              {errors.name && (
                <span className="pb-field-err" role="alert">
                  <AlertCircle size={12} /> {errors.name}
                </span>
              )}
            </div>

            <div className="pb-field">
              <label htmlFor="pb-msg-email">
                Email Address{mode !== "direct" && <span style={{ color: "var(--pb-mute)", fontWeight: 400 }}> (Optional)</span>}
              </label>
              <div className={"pb-input-wrap" + (errors.from ? " pb-input-err" : "")}>
                <Mail size={14} />
                <input
                  id="pb-msg-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={160}
                  disabled={status === "sending"}
                  placeholder="alex@company.com"
                  value={form.from}
                  onChange={(e) => updateField("from", e.target.value)}
                  aria-invalid={!!errors.from}
                />
              </div>
              {errors.from && (
                <span className="pb-field-err" role="alert">
                  <AlertCircle size={12} /> {errors.from}
                </span>
              )}
            </div>
          </div>

          <div className="pb-field">
            <div className="pb-field-row">
              <label htmlFor="pb-msg-subject">Subject</label>
              <div className="pb-topic-chips" aria-label="Quick topic presets">
                {[
                  "AI / ML Internship",
                  "Data Engineering",
                  "GenAI Collaboration",
                ].map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    disabled={status === "sending"}
                    className={"pb-topic-chip" + (form.subject.trim() === topic ? " pb-tc-on" : "")}
                    onClick={() => updateField("subject", topic)}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
            <div className={"pb-input-wrap" + (errors.subject ? " pb-input-err" : "")}>
              <FileText size={14} />
              <input
                id="pb-msg-subject"
                name="subject"
                type="text"
                maxLength={180}
                disabled={status === "sending"}
                placeholder="AI / Data Engineering Inquiry"
                value={form.subject}
                onChange={(e) => updateField("subject", e.target.value)}
                aria-invalid={!!errors.subject}
              />
            </div>
            {errors.subject && (
              <span className="pb-field-err" role="alert">
                <AlertCircle size={12} /> {errors.subject}
              </span>
            )}
          </div>

          <div className="pb-field">
            <div className="pb-field-row">
              <label htmlFor="pb-msg-body">Message</label>
              <small style={{ color: bodyLen >= 8 ? "#34d399" : undefined }}>
                {bodyLen} chars{bodyLen > 0 && bodyLen < 8 ? ` (${8 - bodyLen} more)` : ""}
              </small>
            </div>
            <div className={"pb-input-wrap pb-textarea-wrap" + (errors.body ? " pb-input-err" : "")}>
              <MessageSquare size={14} />
              <textarea
                id="pb-msg-body"
                name="message"
                rows={4}
                maxLength={2000}
                disabled={status === "sending"}
                placeholder="Write your message here..."
                value={form.body}
                onChange={(e) => updateField("body", e.target.value)}
                aria-invalid={!!errors.body}
              />
            </div>
            {errors.body && (
              <span className="pb-field-err" role="alert">
                <AlertCircle size={12} /> {errors.body}
              </span>
            )}
          </div>

          <button type="submit" disabled={status === "sending"} className="pb-cta pb-fcta pb-send-btn">
            {status === "sending" ? (
              <>
                <Loader2 size={15} className="pb-spin-ico" />
                Sending Message…
              </>
            ) : (
              <>
                <Send size={15} />
                {mode === "direct" ? "Send Message" : mode === "gmail" ? "Send via Gmail Web" : "Open Mail App"}
              </>
            )}
          </button>
          {status === "sending" && (
            <button type="button" className="pb-msg-back" onClick={handleCancelSend}>
              Cancel and switch delivery mode
            </button>
          )}
        </motion.div>
      )}
      </AnimatePresence>
    </form>
  )
}
