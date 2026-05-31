import "../styles/globals.css"
import { useState, useEffect, useRef } from "react"
import { generateHints } from "../services/gemini"

// ─── types ───────────────────────────────────────────────────────────────────

type Hint = {
  pattern?: string
  difficultyAnalysis?: string
  thinkingHint?: string
  strategyHint?: string
  solutionReveal?: {
    explanation?: string
    code?: string
    timeComplexity?: string
    spaceComplexity?: string
  }
}

// ─── design tokens (Apple HIG dark palette) ──────────────────────────────────

const T = {
  blue:   { fg: "#0A84FF", bg: "rgba(10,132,255,0.12)", border: "rgba(10,132,255,0.28)" },
  green:  { fg: "#30D158", bg: "rgba(48,209,88,0.10)",  border: "rgba(48,209,88,0.25)"  },
  orange: { fg: "#FF9F0A", bg: "rgba(255,159,10,0.10)", border: "rgba(255,159,10,0.25)" },
  purple: { fg: "#BF5AF2", bg: "rgba(191,90,242,0.10)", border: "rgba(191,90,242,0.25)" },
  red:    { fg: "#FF453A", bg: "rgba(255,69,58,0.08)",  border: "rgba(255,69,58,0.20)"  },
} as const

// ─── typewriter ───────────────────────────────────────────────────────────────

function TypewriterText({ text, speed = 12 }: { text: string; speed?: number }) {
  const [out, setOut] = useState("")
  const ref = useRef(0)
  useEffect(() => {
    ref.current = 0; setOut("")
    const iv = setInterval(() => {
      if (ref.current < text.length) setOut(text.slice(0, ++ref.current))
      else clearInterval(iv)
    }, speed)
    return () => clearInterval(iv)
  }, [text, speed])
  return <>{out}</>
}

// ─── glass card ───────────────────────────────────────────────────────────────

function GlassCard({
  children,
  accent,
  className = "",
  animDelay = 0,
}: {
  children: React.ReactNode
  accent?: keyof typeof T
  className?: string
  animDelay?: number
}) {
  const tok = accent ? T[accent] : null
  return (
    <div
      className={`relative overflow-hidden rounded-[20px] p-[15px_16px] ${className}`}
      style={{
        background: "rgba(255,255,255,0.04)",
        border: `0.5px solid ${tok ? tok.border : "rgba(255,255,255,0.09)"}`,
        backdropFilter: "blur(24px) saturate(160%)",
        WebkitBackdropFilter: "blur(24px) saturate(160%)",
        animation: `fadeUp 0.3s cubic-bezier(0.16,1,0.3,1) ${animDelay}ms both`,
        transition: "background 0.22s ease, border-color 0.22s ease, transform 0.22s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.22s ease",
      }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLDivElement
        el.style.background = "rgba(255,255,255,0.07)"
        el.style.borderColor = tok ? tok.border.replace("0.25","0.48").replace("0.28","0.5") : "rgba(255,255,255,0.18)"
        el.style.transform = "translateY(-2px) scale(1.002)"
        el.style.boxShadow = `0 14px 42px rgba(0,0,0,0.38), 0 2px 8px rgba(0,0,0,0.2)${tok ? `, 0 0 22px ${tok.bg}` : ""}`
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLDivElement
        el.style.background = "rgba(255,255,255,0.04)"
        el.style.borderColor = tok ? tok.border : "rgba(255,255,255,0.09)"
        el.style.transform = "none"
        el.style.boxShadow = "none"
      }}
    >
      {/* specular top edge */}
      <div className="pointer-events-none absolute inset-x-[12%] top-0 h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.16), transparent)" }} />
      {/* inner highlight sheen */}
      <div className="pointer-events-none absolute inset-x-0 top-0 rounded-t-[20px]" style={{ height: "38%", background: "linear-gradient(180deg, rgba(255,255,255,0.025) 0%, transparent 100%)" }} />
      {/* accent color stripe */}
      {tok && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] rounded-t-[20px]" style={{ background: `linear-gradient(90deg, transparent 0%, ${tok.fg} 30%, ${tok.fg} 70%, transparent 100%)`, opacity: 0.55 }} />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  )
}

// ─── chip label ───────────────────────────────────────────────────────────────

function ChipLabel({ color, label }: { color: string; label: string }) {
  return (
    <div className="mb-2.5 flex items-center gap-1.5">
      <div className="h-[4px] w-[4px] rounded-full" style={{ background: color }} />
      <span className="text-[10px] font-semibold uppercase tracking-[0.1em]" style={{ color: color.replace(")", ",0.65)").replace("rgb","rgba") }}>
        {label}
      </span>
    </div>
  )
}

// ─── difficulty bar ───────────────────────────────────────────────────────────

function DifficultyBar({ text }: { text: string }) {
  const lower = text.toLowerCase()
  const level = lower.includes("hard") ? 3 : lower.includes("medium") ? 2 : 1
  const colors = [T.green.fg, T.orange.fg, T.red.fg]
  const c = colors[level - 1]
  const labels = ["Easy", "Medium", "Hard"]
  return (
    <div className="mb-2.5 flex items-center gap-2">
      {[1, 2, 3].map(i => (
        <div key={i} className="h-[3px] flex-1 rounded-full transition-all duration-300"
          style={{ background: i <= level ? c : "rgba(255,255,255,0.07)" }} />
      ))}
      <span className="text-[11px] font-semibold" style={{ color: c }}>{labels[level - 1]}</span>
    </div>
  )
}

// ─── code block ───────────────────────────────────────────────────────────────

function CodeBlock({ code }: { code: string | object }) {
  const [copied, setCopied] = useState(false)
  const str = typeof code === "string" ? code : JSON.stringify(code, null, 2)
  function copy() {
    navigator.clipboard.writeText(str)
    setCopied(true); setTimeout(() => setCopied(false), 2000)
  }
  return (
    <div className="mt-3 overflow-hidden rounded-[10px]" style={{ border: "0.5px solid rgba(255,255,255,0.08)" }}>
      <div className="flex items-center justify-between px-3.5 py-2.5" style={{ background: "rgba(0,0,0,0.5)", borderBottom: "0.5px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center gap-2">
          <div className="flex gap-[5px]">
            {["#FF5F57","#FFBD2E","#28CA41"].map((c,i) => (
              <span key={i} className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: c }} />
            ))}
          </div>
          <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.22)" }}>Python</span>
        </div>
        <button onClick={copy}
          className="rounded-md px-2.5 py-1 text-[11px] font-medium transition-all duration-150"
          style={{
            background: copied ? T.green.bg : "rgba(255,255,255,0.06)",
            border: `0.5px solid ${copied ? T.green.border : "rgba(255,255,255,0.1)"}`,
            color: copied ? T.green.fg : "rgba(255,255,255,0.35)",
          }}
        >
          {copied ? "✓ Copied" : "Copy"}
        </button>
      </div>
      <pre className="max-h-[300px] overflow-auto p-4 font-mono text-[12px] leading-[1.85]"
        style={{ background: "rgba(0,0,0,0.6)", color: "rgba(48,209,88,0.82)" }}>
        <code>{str}</code>
      </pre>
    </div>
  )
}

// ─── complexity pill ──────────────────────────────────────────────────────────

function CpxPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[10px] p-[10px_12px] transition-all duration-200"
      style={{ background: "rgba(255,255,255,0.03)", border: "0.5px solid rgba(255,255,255,0.07)" }}
      onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.06)"; (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.13)" }}
      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.03)"; (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.07)" }}
    >
      <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.1em]" style={{ color: "rgba(255,255,255,0.28)" }}>{label}</p>
      <p className="font-mono text-[14px] font-medium" style={{ color: "rgba(255,255,255,0.9)" }}>{value}</p>
    </div>
  )
}

// ─── main component ───────────────────────────────────────────────────────────

export default function SidePanel() {
  const [response, setResponse] = useState<Hint | null>(null)
  const [currentLevel, setCurrentLevel] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [problemTitle, setProblemTitle] = useState<string | null>(null)

  async function fetchHints() {
    setLoading(true); setError(null); setResponse(null)
    try {
      const data = await chrome.storage.local.get("currentProblem")
      const problem = data.currentProblem
      if (!problem) { setError("No LeetCode problem detected on this page."); return }
      setProblemTitle(problem.title)
      const result = await generateHints(`Title: ${problem.title}\n\nDescription:\n${problem.description}`)
      setCurrentLevel(1); setResponse(result)
    } catch (err) {
      setError("Something went wrong. Please try again.")
      console.error(err)
    } finally { setLoading(false) }
  }

  const revealLabels = ["Thinking hint", "Strategy hint", "Solution reveal"]

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden" style={{ background: "#0a0a0f", color: "rgba(255,255,255,0.92)", fontFamily: "-apple-system, BlinkMacSystemFont, 'Inter', 'SF Pro Display', sans-serif", WebkitFontSmoothing: "antialiased" }}>

      {/* ── ambient mesh ── */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0" style={{ background: "radial-gradient(ellipse 60% 40% at 20% 10%, rgba(10,132,255,0.07) 0%, transparent 60%), radial-gradient(ellipse 50% 35% at 80% 20%, rgba(191,90,242,0.05) 0%, transparent 55%), radial-gradient(ellipse 40% 50% at 10% 80%, rgba(48,209,88,0.04) 0%, transparent 50%), radial-gradient(ellipse 60% 30% at 85% 85%, rgba(255,159,10,0.04) 0%, transparent 50%)" }} />

      {/* ── header ── */}
      <header className="sticky top-0 z-20 px-[18px] py-3.5" style={{ background: "rgba(10,10,15,0.75)", backdropFilter: "blur(40px) saturate(180%)", WebkitBackdropFilter: "blur(40px) saturate(180%)", borderBottom: "0.5px solid rgba(255,255,255,0.08)" }}>
        <div className="flex items-center gap-2.5">
          {/* logo */}
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[11px] text-base text-white" style={{ background: "linear-gradient(145deg, #1a7aff 0%, #0A84FF 55%, #006ee0 100%)", boxShadow: "0 0 0 0.5px rgba(10,132,255,0.5), 0 2px 12px rgba(10,132,255,0.3), inset 0 1px 0 rgba(255,255,255,0.2)" }}>
            <span className="relative z-10">⌬</span>
            <div className="absolute inset-0" style={{ background: "linear-gradient(145deg, rgba(255,255,255,0.18) 0%, transparent 55%)" }} />
          </div>
          {/* title */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-[14px] font-semibold tracking-[-0.3px]" style={{ color: "rgba(255,255,255,0.92)" }}>DSA Mentor</h1>
              <span className="rounded-full px-[7px] py-[2px] text-[9px] font-semibold uppercase tracking-[0.06em]" style={{ background: T.blue.bg, color: T.blue.fg, border: `0.5px solid ${T.blue.border}` }}>AI</span>
            </div>
            <p className="mt-0.5 truncate text-[11px]" style={{ color: "rgba(255,255,255,0.28)" }}>
              {problemTitle ?? "Train your problem-solving intuition"}
            </p>
          </div>
          {/* status */}
          <div className="flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1" style={{ background: "rgba(255,255,255,0.05)", border: "0.5px solid rgba(255,255,255,0.09)" }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: response ? T.green.fg : "rgba(255,255,255,0.18)", boxShadow: response ? `0 0 0 3px ${T.green.bg}` : "none", animation: response ? "breathe 2.4s ease-in-out infinite" : "none" }} />
            <span className="text-[10px] font-medium" style={{ color: "rgba(255,255,255,0.28)" }}>{response ? "Active" : "Idle"}</span>
          </div>
        </div>
      </header>

      {/* ── main ── */}
      <main className="relative z-10 flex flex-1 flex-col gap-2.5 px-3.5 py-4">

        {/* CTA */}
        <button onClick={fetchHints} disabled={loading}
          className="group relative w-full overflow-hidden rounded-[14px] py-[13px] text-[14px] font-semibold tracking-[-0.2px] text-white transition-all duration-150 active:scale-[0.984] disabled:cursor-not-allowed disabled:opacity-50"
          style={{ background: "linear-gradient(180deg, #1a7aff 0%, #0A84FF 52%, #0070e0 100%)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -1px 0 rgba(0,0,0,0.28), 0 4px 20px rgba(10,132,255,0.35), 0 1px 4px rgba(0,0,0,0.3)" }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.filter = "brightness(1.08)"; (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)"; (e.currentTarget as HTMLButtonElement).style.boxShadow = "inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(0,0,0,0.28), 0 8px 28px rgba(10,132,255,0.45), 0 2px 6px rgba(0,0,0,0.3)" }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.filter = "none"; (e.currentTarget as HTMLButtonElement).style.transform = "none"; (e.currentTarget as HTMLButtonElement).style.boxShadow = "inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -1px 0 rgba(0,0,0,0.28), 0 4px 20px rgba(10,132,255,0.35), 0 1px 4px rgba(0,0,0,0.3)" }}
        >
          {/* shimmer */}
          <div className="absolute inset-0 -translate-x-full -skew-x-12 bg-white/15 transition-transform duration-[550ms] group-hover:translate-x-[200%]" />
          <span className="relative flex items-center justify-center gap-2">
            {loading ? (
              <>
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                Generating hints…
              </>
            ) : (
              <><span>✦</span> Generate AI Hints</>
            )}
          </span>
        </button>

        {/* error */}
        {error && (
          <div className="flex items-center gap-2.5 rounded-[10px] px-3.5 py-2.5 text-[12px]" style={{ background: T.red.bg, border: `0.5px solid ${T.red.border}`, color: T.red.fg }}>
            <span>⚠</span>{error}
          </div>
        )}

        {/* response */}
        {response && (
          <div className="flex flex-col gap-2.5">

            {/* pattern */}
            {response.pattern && (
              <GlassCard accent="blue" animDelay={0}>
                <ChipLabel color={T.blue.fg} label="Pattern" />
                <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium" style={{ background: T.blue.bg, border: `0.5px solid ${T.blue.border}`, color: T.blue.fg }}>
                  <span className="inline-block h-3 w-3 rounded-[4px] text-[8px] font-bold text-white flex items-center justify-center" style={{ background: T.blue.fg }}>⊞</span>
                  {response.pattern}
                </span>
              </GlassCard>
            )}

            {/* difficulty */}
            {response.difficultyAnalysis && (
              <GlassCard accent="orange" animDelay={60}>
                <ChipLabel color={T.orange.fg} label="Difficulty" />
                <DifficultyBar text={response.difficultyAnalysis} />
                <p className="text-[13px] leading-[1.72]" style={{ color: "rgba(255,255,255,0.5)" }}>{response.difficultyAnalysis}</p>
              </GlassCard>
            )}

            {/* thinking hint */}
            {currentLevel >= 1 && response.thinkingHint && (
              <GlassCard accent="purple" animDelay={120}>
                <ChipLabel color={T.purple.fg} label="Thinking hint" />
                <p className="whitespace-pre-wrap text-[13px] leading-[1.75]" style={{ color: "rgba(255,255,255,0.62)" }}>
                  <TypewriterText text={response.thinkingHint} />
                </p>
              </GlassCard>
            )}

            {/* strategy hint */}
            {currentLevel >= 2 && response.strategyHint && (
              <GlassCard accent="blue" animDelay={0}>
                <ChipLabel color={T.blue.fg} label="Strategy hint" />
                <p className="whitespace-pre-wrap text-[13px] leading-[1.75]" style={{ color: "rgba(255,255,255,0.62)" }}>
                  <TypewriterText text={response.strategyHint} />
                </p>
              </GlassCard>
            )}

            {/* solution */}
            {currentLevel >= 3 && response.solutionReveal && (
              <GlassCard accent="green" animDelay={0}>
                <ChipLabel color={T.green.fg} label="Solution reveal" />
                {response.solutionReveal.explanation && (
                  <p className="mb-1 whitespace-pre-wrap text-[13px] leading-[1.75]" style={{ color: "rgba(255,255,255,0.62)" }}>
                    <TypewriterText text={response.solutionReveal.explanation} speed={7} />
                  </p>
                )}
                {response.solutionReveal.code && <CodeBlock code={response.solutionReveal.code} />}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {response.solutionReveal.timeComplexity && <CpxPill label="⏱ Time complexity" value={response.solutionReveal.timeComplexity} />}
                  {response.solutionReveal.spaceComplexity && <CpxPill label="💾 Space complexity" value={response.solutionReveal.spaceComplexity} />}
                </div>
              </GlassCard>
            )}

            {/* progress + reveal */}
            {currentLevel < 3 && (
              <div>
                <div className="mb-1.5 flex gap-1">
                  {[1,2,3].map(i => (
                    <div key={i} className="h-[2px] flex-1 rounded-full transition-all duration-500"
                      style={{ background: i <= currentLevel ? "linear-gradient(90deg, #0A84FF, #34C3FF)" : "rgba(255,255,255,0.07)" }} />
                  ))}
                </div>
                <p className="mb-2 text-[10px]" style={{ color: "rgba(255,255,255,0.25)" }}>
                  Step {currentLevel} of 3 · {3 - currentLevel} hint{3 - currentLevel !== 1 ? "s" : ""} remaining
                </p>
                <button
                  onClick={() => setCurrentLevel(l => l + 1)}
                  className="group flex w-full items-center justify-between rounded-[14px] px-4 py-3 text-[13px] font-medium transition-all duration-200"
                  style={{ background: "rgba(255,255,255,0.04)", border: "0.5px solid rgba(255,255,255,0.09)", color: "rgba(255,255,255,0.5)", backdropFilter: "blur(10px)" }}
                  onMouseEnter={e => { const el = e.currentTarget as HTMLButtonElement; el.style.background = T.blue.bg; el.style.borderColor = T.blue.border; el.style.color = T.blue.fg; el.style.transform = "translateY(-1px)" }}
                  onMouseLeave={e => { const el = e.currentTarget as HTMLButtonElement; el.style.background = "rgba(255,255,255,0.04)"; el.style.borderColor = "rgba(255,255,255,0.09)"; el.style.color = "rgba(255,255,255,0.5)"; el.style.transform = "none" }}
                >
                  <span>Reveal {revealLabels[currentLevel]}</span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-[7px] text-xs transition-all duration-200"
                    style={{ background: "rgba(255,255,255,0.05)", border: "0.5px solid rgba(255,255,255,0.09)", color: "rgba(255,255,255,0.3)" }}>→</span>
                </button>
              </div>
            )}

            {currentLevel === 3 && (
              <div className="rounded-[14px] px-4 py-3 text-center text-[12px] font-medium" style={{ background: T.green.bg, border: `0.5px solid ${T.green.border}`, color: T.green.fg }}>
                ✓ All hints revealed — happy coding!
              </div>
            )}
          </div>
        )}

        {/* empty state */}
        {!response && !loading && !error && (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[16px] text-2xl" style={{ background: "rgba(255,255,255,0.04)", border: "0.5px solid rgba(255,255,255,0.09)" }}>
              🧩
            </div>
            <p className="text-[13px] font-medium" style={{ color: "rgba(255,255,255,0.3)" }}>Open a LeetCode problem</p>
            <p className="mt-1 text-[11px]" style={{ color: "rgba(255,255,255,0.18)" }}>then hit Generate to get guided hints</p>
          </div>
        )}
      </main>

      {/* ── footer ── */}
      <footer className="px-5 py-3 text-center" style={{ borderTop: "0.5px solid rgba(255,255,255,0.05)" }}>
        <p className="text-[10px] tracking-[0.01em]" style={{ color: "rgba(255,255,255,0.15)" }}>
          DSA Mentor · Powered by Groq AI
        </p>
      </footer>

      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:none} }
        @keyframes breathe { 0%,100%{box-shadow:0 0 0 3px rgba(48,209,88,0.18)} 50%{box-shadow:0 0 0 5px rgba(48,209,88,0.06)} }
      `}</style>
    </div>
  )
}