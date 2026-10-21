import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'

// ─────────────────────────────────────────────────────────────
//  The film-strip dressing every reel in Frames shares: the strip
//  itself (sprockets that advance as you scroll, edge print), the
//  ticket stub, the countdown leader and screen glow for each
//  projector, the title credits and the marker swipes.
// ─────────────────────────────────────────────────────────────

/* ── the reel itself ─────────────────────────────────────────── */

export function Reel({
  id,
  label,
  number,
  title,
  accent,
  children,
}: {
  id: string
  label: string
  number: string
  /** printed along the film's edge */
  title: string
  accent: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  // the film runs through the gate as you scroll past it
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const run = useTransform(scrollYProgress, [0, 1], [0, -520])

  return (
    <div id={id} ref={ref} className="relative scroll-mt-24 pt-5">
      <Ticket label={label} number={number} accent={accent} />
      <div
        // clip, not hidden: hidden would make this a scroll box and un-stick the projector
        className="overflow-clip rounded-2xl border-2 border-ink"
        style={{ background: '#0c0e1d', boxShadow: 'inset 2px 2px 0 rgba(255,255,255,.05), 6px 7px 0 rgba(16,18,35,.6)' }}
      >
        <FilmEdge run={run} print={edgePrint(title, number, 0)} />
        <div className="px-4 pb-7 pt-9 sm:px-7 sm:pt-10">{children}</div>
        <FilmEdge run={run} print={edgePrint(title, number, 500)} bottom />
      </div>
    </div>
  )
}

// the latent edge numbers a lab prints along real stock
function edgePrint(title: string, number: string, from: number) {
  const tag = `SKETCHBOOK 5219 · ${number.toUpperCase()} · ${title.toUpperCase()}`
  return Array.from({ length: 10 }, (_, i) => `▸ ${String(from + i * 16 + 1).padStart(4, '0')}   ${tag}   `).join('')
}

const FILM_BASE = 'linear-gradient(180deg, #1a140f, #110d0a)'
// one sprocket hole per 28px tile, punched through to the dark behind
const HOLE = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="11"><rect x="0.5" y="0.5" width="15" height="10" rx="2.6" fill="#07070c" stroke="rgba(255,236,210,.10)"/></svg>',
)}")`

// film-strip edge: perforations plus a line of edge print, both running with the scroll
function FilmEdge({ run, print, bottom = false }: { run: MotionValue<number>; print: string; bottom?: boolean }) {
  return (
    <div className="relative h-10 overflow-hidden" style={{ background: FILM_BASE }} aria-hidden="true">
      <motion.div
        className={`absolute -right-[560px] left-3 h-[11px] ${bottom ? 'bottom-2' : 'top-2'}`}
        style={{ x: run, backgroundImage: HOLE, backgroundRepeat: 'repeat-x', backgroundSize: '28px 11px' }}
      />
      <motion.div
        className={`absolute left-3 whitespace-pre font-mono text-[8px] leading-none tracking-[0.18em] ${bottom ? 'top-1.5' : 'bottom-1.5'}`}
        style={{ x: run, color: 'rgba(255,169,77,.42)' }}
      >
        {print}
      </motion.div>
    </div>
  )
}

/* ── the ticket stub tucked into the top of each reel ─────────── */

// semicircle bites out of both short edges, like a torn-off stub
const NOTCHES =
  'radial-gradient(circle at 0 50%, transparent 7px, #000 7.5px) left / 51% 100% no-repeat,' +
  'radial-gradient(circle at 100% 50%, transparent 7px, #000 7.5px) right / 51% 100% no-repeat'

function Ticket({ label, number, accent }: { label: string; number: string; accent: string }) {
  return (
    <div className="absolute left-4 top-0 z-10 -rotate-[4deg] sm:left-8" style={{ filter: 'drop-shadow(3px 4px 0 rgba(16,18,35,.7))' }}>
      <div className="flex items-stretch text-ink" style={{ background: accent, WebkitMask: NOTCHES, mask: NOTCHES, borderRadius: 4 }}>
        <div className="py-1.5 pl-4 pr-3">
          <div className="font-pixel text-[6px] uppercase tracking-[0.28em] opacity-70">admit one</div>
          <div className="mt-0.5 font-hand text-[17px] font-bold leading-tight">{label}</div>
        </div>
        <div className="grid place-items-center border-l-2 border-dashed border-ink/35 py-1.5 pl-3 pr-4">
          <span className="font-pixel text-[7px] uppercase tracking-widest">{number}</span>
        </div>
      </div>
    </div>
  )
}

/* ── the projector screen's light, spilling onto the reel ─────── */

export function ScreenGlow({ color, reduce }: { color: string; reduce: boolean }) {
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute -inset-6 rounded-[44px] blur-3xl"
      initial={false}
      animate={{ backgroundColor: color }}
      transition={{ duration: reduce ? 0 : 0.9 }}
    />
  )
}

/* ── countdown leader: 3 · 2 · 1, the first time a screen comes into view ── */

const LEADER_MS = 700

export function Leader() {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLButtonElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.6 })
  const [n, setN] = useState(3)

  useEffect(() => {
    if (!seen || n === 0) return
    const t = window.setTimeout(() => setN((v) => v - 1), LEADER_MS)
    return () => clearTimeout(t)
  }, [seen, n])

  if (reduce) return null

  return (
    <AnimatePresence>
      {n > 0 && (
        <motion.button
          ref={ref}
          type="button"
          onClick={() => setN(0)}
          aria-label="Skip the countdown"
          className="absolute inset-0 z-30 block cursor-pointer"
          style={{ background: 'radial-gradient(circle at 50% 50%, #6a6252, #2c2820 78%)' }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
        >
          <svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
            {/* the sweep: a fat-stroked circle drawing itself round reads as a filling pie */}
            <motion.circle
              key={n}
              cx={80}
              cy={60}
              r={19}
              fill="none"
              stroke="rgba(0,0,0,.3)"
              strokeWidth={38}
              transform="rotate(-90 80 60)"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: LEADER_MS / 1000, ease: 'linear' }}
            />
            <g stroke="rgba(244,239,225,.75)" fill="none">
              <path d="M0 60H160M80 0V120" strokeWidth={0.8} />
              <circle cx={80} cy={60} r={38} strokeWidth={1.6} />
              <circle cx={80} cy={60} r={44} strokeWidth={1} />
            </g>
            <text
              x={80}
              y={60}
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily='"Plus Jakarta Sans", system-ui, sans-serif'
              fontWeight={800}
              fontSize={46}
              fill="#f4efe1"
            >
              {n}
            </text>
          </svg>
          <div className="film-grain pointer-events-none absolute inset-0" />
          <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,.55) 100%)' }} />
          <span className="absolute bottom-2.5 right-3 font-pixel text-[6px] uppercase tracking-widest text-[#f4efe1]/55">skip ▸</span>
        </motion.button>
      )}
    </AnimatePresence>
  )
}

/* ── opening credits ─────────────────────────────────────────── */

export function Credits({
  badge,
  title,
  year,
  director,
  hook,
  accent,
  glow,
}: {
  badge: string
  title: string
  year: number
  director: string
  hook: string
  accent: string
  /** rgb triplet for the title's halo, e.g. '255,169,77' */
  glow: string
}) {
  return (
    <>
      <div className="flex items-center gap-2 font-pixel text-[8px] uppercase tracking-widest" style={{ color: accent }}>
        <motion.span className="h-2 w-2 rounded-full bg-coral" animate={{ opacity: [1, 0.25, 1] }} transition={{ duration: 1.6, repeat: Infinity }} />
        {badge}
      </div>
      <h3
        className="crayon mt-3 font-marker text-6xl font-bold leading-[0.9] text-paper sm:text-7xl"
        style={{ textShadow: `0 2px 0 rgba(16,18,35,.25), 0 0 26px rgba(${glow},.28)` }}
      >
        {title}
      </h3>
      <div className="mt-2 font-pixel text-[8px] uppercase tracking-wider text-paper/45">
        {year} · dir. {director}
      </div>
      <p className="mt-1 font-hand text-lg" style={{ color: accent }}>
        — {hook}
      </p>
    </>
  )
}

/* ── marker highlights ───────────────────────────────────────── */

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// splits `text` around any of `phrases` and hands each hit to `mark`
export function marked(text: string, phrases: readonly string[], mark: (hit: string, key: number) => ReactNode): ReactNode[] {
  const hits = phrases.filter((p) => text.includes(p))
  if (!hits.length) return [text]
  return text
    .split(new RegExp(`(${hits.map(escapeRe).join('|')})`))
    .map((part, i) => (i % 2 ? mark(part, i) : part))
}

// a highlighter swipe that draws itself in when scrolled into view
export function Swipe({ children, color, delay = 0 }: { children: ReactNode; color: string; delay?: number }) {
  return (
    <motion.mark
      className="bg-transparent text-paper"
      style={{
        backgroundImage: `linear-gradient(transparent 45%, ${color} 45%, ${color} 96%, transparent 96%)`,
        backgroundRepeat: 'no-repeat',
        WebkitBoxDecorationBreak: 'clone',
        boxDecorationBreak: 'clone',
      }}
      initial={{ backgroundSize: '0% 100%' }}
      whileInView={{ backgroundSize: '100% 100%' }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, ease: 'easeOut', delay }}
    >
      {children}
    </motion.mark>
  )
}

// the story paragraphs, with every highlight swiped in
export function Story({ paragraphs, highlights, swipe }: { paragraphs: string[]; highlights: readonly string[]; swipe: string }) {
  return (
    <div className="mt-5 space-y-4 font-sans text-[15px] leading-relaxed text-paper/75">
      {paragraphs.map((p, i) => (
        <p key={i}>
          {marked(p, highlights, (hit, k) => (
            <Swipe key={k} color={swipe} delay={0.2 + i * 0.12}>
              {hit}
            </Swipe>
          ))}
        </p>
      ))}
    </div>
  )
}
