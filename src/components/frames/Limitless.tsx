import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Reveal, ScribbleUnderline } from '../ui'
import { limitless } from '../../data/portfolio'
import { forest } from '../../data/forest'
import { writing, hasWriting } from '../../data/writing'
import { sound } from '../../audio/engine'
import { Reel, Credits, Story, ScreenGlow, Leader, marked } from './Reel'

// ─────────────────────────────────────────────────────────────
//  Reel 01 · Limitless. The words live in `limitless`
//  (src/data/portfolio.ts).
//
//  The projector borrows Limitless's own visual trick: off NZT the
//  film is graded cold and desaturated, on it everything turns warm
//  amber. Take the pill and the brain wires itself up… for a while.
//  (It's NZT-specific — a different film wants a different prop.)
// ─────────────────────────────────────────────────────────────

const ACCENT = '#ffa94d'
const BUFF_MS = 8000

type Phase = 'baseline' | 'buffed' | 'crashed'

// the two colour grades
const COLD = {
  bg: 'radial-gradient(circle at 50% 44%, #22304a, #0f131d 72%)',
  fill: 'rgba(111,125,160,.07)',
  outline: '#6f7da0',
  gyri: 'rgba(111,125,160,.45)',
  edge: '#4a5675',
  node: '#56637f',
}
const WARM = {
  bg: 'radial-gradient(circle at 50% 44%, #6e4413, #1c1209 72%)',
  fill: 'rgba(255,169,77,.10)',
  outline: '#ffd8a8',
  gyri: 'rgba(255,192,120,.6)',
  edge: ACCENT,
  node: '#ffd43b',
  signal: '#fff3bf',
  glow: 'rgba(255,212,59,.4)',
}

const CAPTION: Record<Phase, string> = {
  baseline: 'baseline: foggy, scattered, running on “20%”',
  buffed: 'on NZT: crystal clear — everything connects ✦',
  crashed: '…and it wore off. pills always do. the real one’s below ↓',
}

/* ── the brain ───────────────────────────────────────────────── */
//  Side view, facing left. Hand-placed so every neuron sits inside
//  the outline.

const CEREBRUM =
  'M58 138C36 136 22 118 26 98C14 84 20 58 40 52C42 34 62 22 82 28C92 14 118 10 132 22C146 12 172 14 182 30C202 30 220 46 216 66C230 78 228 102 212 112C212 128 198 138 182 136C172 148 150 150 138 140C124 150 98 150 88 140C78 146 64 146 58 138Z'
const CEREBELLUM = 'M168 136C164 154 182 166 200 160C216 154 220 136 208 126'
const CEREBELLUM_FOLDS = ['M176 146C186 150 198 148 206 140', 'M180 155C190 158 200 155 207 149']
const STEM = 'M146 146C150 160 150 172 144 186M162 146C164 160 164 172 160 186'
const GYRI = [
  'M128 28C120 50 136 64 126 88C120 102 130 114 124 132',
  'M56 112C78 100 102 106 120 96C136 88 152 96 168 88',
  'M48 72C58 62 72 74 84 64',
  'M150 36C160 50 176 42 188 56',
  'M184 80C194 92 204 82 210 94',
  'M70 126C84 116 98 130 112 122',
]

type Pt = readonly [number, number]
const NODES: Pt[] = [
  [50, 92], [70, 58], [98, 42], [104, 80], [142, 46], [176, 44],
  [152, 82], [198, 70], [82, 116], [124, 118], [180, 112], [206, 96],
]
// a few lonely connections — the foggy, scattered baseline
const BASE_EDGES: [number, number][] = [[0, 1], [1, 2], [3, 8], [4, 5], [6, 9], [7, 11]]
// everything that wires up once the pill kicks in
const NZT_EDGES: [number, number][] = [
  [0, 3], [1, 3], [2, 3], [2, 4], [3, 6], [4, 6], [5, 6], [5, 7],
  [6, 7], [0, 8], [8, 9], [3, 9], [6, 10], [9, 10], [10, 11],
]

// a gently bowed line between two neurons, alternating sides
function arc(a: Pt, b: Pt, i: number): string {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
  const len = Math.hypot(dx, dy) || 1
  const bend = (i % 2 ? 1 : -1) * len * 0.14
  const cx = (a[0] + b[0]) / 2 - (dy / len) * bend
  const cy = (a[1] + b[1]) / 2 + (dx / len) * bend
  return `M${a[0]} ${a[1]}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b[0]} ${b[1]}`
}

function Brain({ on, dose, reduce }: { on: boolean; dose: number; reduce: boolean }) {
  const c = on ? WARM : COLD
  const fade = (s: number) => ({ transition: reduce ? 'none' : `stroke ${s}s ease, fill ${s}s ease` })

  return (
    <svg viewBox="0 0 240 200" className="h-full w-full" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g style={{ filter: 'url(#crayon-soft)' }}>
        <path d={STEM} stroke={c.outline} strokeWidth={3} style={fade(0.9)} />
        <path d={CEREBELLUM} fill={c.fill} stroke={c.outline} strokeWidth={3} style={fade(0.9)} />
        {CEREBELLUM_FOLDS.map((d) => (
          <path key={d} d={d} stroke={c.gyri} strokeWidth={2} style={fade(0.9)} />
        ))}
        <path d={CEREBRUM} fill={c.fill} stroke={c.outline} strokeWidth={3.2} style={fade(0.9)} />
        {GYRI.map((d) => (
          <path key={d} d={d} stroke={c.gyri} strokeWidth={2} style={fade(0.9)} />
        ))}
      </g>

      {BASE_EDGES.map(([a, b], i) => (
        <path key={`b${i}`} d={arc(NODES[a], NODES[b], i)} stroke={c.edge} strokeWidth={1.6} style={fade(0.8)} />
      ))}

      {/* NZT wiring — draws itself in on every dose, fades as it wears off */}
      <AnimatePresence>
        {on &&
          NZT_EDGES.map(([a, b], i) => {
            const d = arc(NODES[a], NODES[b], i + 1)
            const delay = reduce ? 0 : 0.15 + i * 0.06
            return (
              // SVG opacity isn't readable from the DOM, so seed it or the exit has nothing to fade from
              <motion.g key={`${dose}-${i}`} initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.9 }}>
                <motion.path
                  d={d}
                  stroke={WARM.edge}
                  strokeWidth={1.8}
                  initial={{ pathLength: reduce ? 1 : 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: reduce ? 0 : 0.5, delay }}
                />
                {/* signals firing along the fresh pathway */}
                <motion.path
                  d={d}
                  className="synapse-flow"
                  stroke={WARM.signal}
                  strokeWidth={2}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: reduce ? 0 : delay + 0.5 }}
                />
              </motion.g>
            )
          })}
      </AnimatePresence>

      {NODES.map(([x, y], i) => (
        <g key={`n${i}`}>
          <AnimatePresence>
            {on && (
              <motion.circle
                cx={x}
                cy={y}
                r={8}
                fill={WARM.glow}
                initial={{ opacity: 0 }}
                animate={reduce ? { opacity: 0.5 } : { opacity: [0.15, 0.7, 0.15] }}
                // its own transition — otherwise the infinite pulse repeats the exit forever
                exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.6 } }}
                transition={reduce ? { duration: 0 } : { duration: 1.6, repeat: Infinity, delay: i * 0.13 }}
              />
            )}
          </AnimatePresence>
          <circle cx={x} cy={y} r={3.4} fill={c.node} stroke="#101223" strokeWidth={1.2} style={fade(0.6)} />
        </g>
      ))}
    </svg>
  )
}

/* ── the pill: small, round and clear, like in the film ──────── */

function Pill({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 28" className={className} fill="none" aria-hidden="true">
      <path d="M4 12v4a16 8 0 0 0 32 0v-4" fill="rgba(200,220,245,.6)" stroke="#101223" strokeWidth={2} strokeLinejoin="round" />
      <ellipse cx="20" cy="12" rx="16" ry="8" fill="rgba(244,250,255,.92)" stroke="#101223" strokeWidth={2} />
      <path d="M11 8.6c3-1.9 8-2.5 12-1.9" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
    </svg>
  )
}

/* ── the projector: brain + pill + a game-style buff timer ───── */

function BuffHud({ phase, dose }: { phase: Phase; dose: number }) {
  if (phase === 'buffed') {
    return (
      <div className="flex flex-col gap-1.5">
        <span className="text-gold">▲ buff · nzt-48</span>
        <div className="h-1.5 w-24 overflow-hidden rounded-[2px] bg-black/40">
          <motion.div
            key={dose}
            className="h-full"
            style={{ background: ACCENT }}
            initial={{ width: '100%' }}
            animate={{ width: '0%' }}
            transition={{ duration: BUFF_MS / 1000, ease: 'linear' }}
          />
        </div>
      </div>
    )
  }
  if (phase === 'crashed') return <span className="text-coral">▼ buff expired</span>
  return <span className="text-paper/45">● status · baseline</span>
}

function Projector() {
  const reduce = useReducedMotion() ?? false
  const [phase, setPhase] = useState<Phase>('baseline')
  const [dose, setDose] = useState(0)
  const on = phase === 'buffed'

  // like the real thing, it wears off
  useEffect(() => {
    if (phase !== 'buffed') return
    const t = window.setTimeout(() => {
      setPhase('crashed')
      sound.comedown()
    }, BUFF_MS)
    return () => clearTimeout(t)
  }, [phase, dose])

  const takePill = () => {
    sound.nzt()
    setDose((d) => d + 1)
    setPhase('buffed')
  }

  return (
    <div>
      <div className="relative">
        <ScreenGlow color={on ? 'rgba(255,169,77,.34)' : phase === 'crashed' ? 'rgba(255,107,107,.14)' : 'rgba(116,140,200,.18)'} reduce={reduce} />
        <div className="relative aspect-square w-full overflow-hidden rounded-xl border-2 border-ink sm:aspect-[4/3]">
          {/* cold grade underneath, warm grade fading over it */}
          <div className="absolute inset-0" style={{ background: COLD.bg }} />
          <motion.div
            className="absolute inset-0"
            style={{ background: WARM.bg }}
            initial={false}
            animate={{ opacity: on ? 1 : 0 }}
            transition={{ duration: reduce ? 0 : 0.9 }}
          />

          {/* kept clear of the HUD above and the subtitles below */}
          <div className="absolute inset-x-4 bottom-14 top-9">
            <Brain on={on} dose={dose} reduce={reduce} />
          </div>

          {/* vignette + projector scanlines */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at center, transparent 52%, rgba(0,0,0,.55) 100%),' +
                'repeating-linear-gradient(0deg, rgba(255,255,255,.028) 0 1px, transparent 1px 3px)',
            }}
          />

          {/* HUD */}
          <div className="absolute inset-x-3 top-3 flex items-start justify-between font-pixel text-[7px] uppercase tracking-wider">
            <BuffHud phase={phase} dose={dose} />
            <span className={on ? 'text-gold' : 'text-paper/45'}>brain access · {on ? '100' : '20'}%</span>
          </div>

          <p aria-live="polite" className={`absolute inset-x-3 bottom-2.5 text-center font-hand text-sm leading-snug sm:text-base ${on ? 'text-[#ffe8cc]' : 'text-paper/60'}`}>
            {CAPTION[phase]}
          </p>

          <Leader />
        </div>
      </div>

      <div className="mt-4 flex justify-center">
        <button
          type="button"
          onClick={takePill}
          disabled={on}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2 font-hand text-lg font-bold text-ink transition-transform enabled:hover:-translate-y-0.5 disabled:opacity-60"
          style={{ background: ACCENT, boxShadow: '3px 4px 0 #101223' }}
        >
          <Pill className="h-6 w-8" />
          {phase === 'baseline' ? 'take the pill' : on ? 'kicking in…' : 'try it again'}
        </button>
      </div>
    </div>
  )
}

/* ── the real formula ────────────────────────────────────────── */
//  Only real numbers make it onto the label: the forest stats show up
//  once the snapshot is live, the log count once there's writing.

type Ingredient = { name: string; note: string; dose: string }

function ingredients(): Ingredient[] {
  const { live, stats } = forest
  const n = writing.posts.length
  return [
    {
      name: 'Deep focus',
      note: live ? 'logged in the forest ↑' : 'grown in the forest ↑',
      dose: live ? `${Math.round(stats.totalMinutes / 60).toLocaleString()} hrs` : 'on repeat',
    },
    ...(live ? [{ name: 'Trees grown', note: "each one a phone I didn't pick up", dose: stats.treesGrown.toLocaleString() }] : []),
    { name: 'Curiosity', note: "if it catches my eye, I'm already tinkering", dose: '∞' },
    ...(hasWriting ? [{ name: 'Writing it down', note: 'so the lessons actually stick', dose: `${n} ${n === 1 ? 'entry' : 'entries'}` }] : []),
    { name: 'Bad days', note: 'debugged, not deleted', dose: 'allowed' },
    { name: 'Shortcuts', note: 'no pill required', dose: '0 mg' },
  ]
}

function Formula() {
  return (
    <div
      className="relative rotate-[1.5deg] p-5 text-ink"
      style={{ background: '#fffdf7', border: '2.5px solid #101223', borderRadius: '6px 10px 5px 9px', boxShadow: '5px 7px 0 rgba(16,18,35,.55)' }}
    >
      <div className="font-marker text-5xl font-bold leading-none">NZT-48</div>
      <div className="font-hand text-lg text-[#4a4d63]">the real formula</div>

      <div className="mt-3 h-2 bg-ink" />
      <div className="py-1.5 font-sans text-sm font-semibold">Serving size: one day at a time</div>
      <div className="h-1 bg-ink" />
      <div className="flex justify-between py-1 font-pixel text-[7px] uppercase tracking-wider text-[#6b7089]">
        <span>Ingredient</span>
        <span>Dose</span>
      </div>

      <ul>
        {ingredients().map((g) => (
          <li key={g.name} className="flex items-baseline justify-between gap-3 border-t border-dashed border-ink/25 py-1.5">
            <span className="min-w-0">
              <span className="font-hand text-lg font-bold">{g.name}</span>
              <span className="ml-2 font-hand text-sm text-[#6b7089]">{g.note}</span>
            </span>
            <span className="shrink-0 font-sans text-sm font-bold tabular-nums">{g.dose}</span>
          </li>
        ))}
      </ul>

      <div className="h-2 bg-ink" />
      <p className="mt-2 font-hand text-sm leading-snug text-[#6b7089]">
        * Not evaluated by any lab. Side effects may include a growing forest, a greener commit wall and the
        occasional 2 a.m. epiphany.
      </p>
    </div>
  )
}

/* ── post-credits: Perfect Recall ────────────────────────────── */
//  On NZT, Eddie can pull up anything he's ever read, heard or seen,
//  so the bonus scene is a memory test dressed in the film's tricks:
//  numbers that go dark the moment you start, the gold grade on a
//  pill, a fractal zoom between boards, blackouts when you slip, a
//  stash that runs out, and letters raining down like the night he
//  writes the book. Hit 100% clean for his ending — the edge without
//  the pill.

const COLS = 5
const ROWS = 4
const ROUNDS = 8 // 20% → 100%, ten points a board
const FIRST = 4 // numbers on the first board; one more every board after
const LIVES = 3
const PILLS = 2
const BEST_KEY = 'sonal.recall.best'

type Play = 'idle' | 'show' | 'recall' | 'blackout' | 'cleared' | 'won' | 'over'

const TILE = {
  cold: { bg: '#26314b', edge: '#6f7da0', fg: '#dbe4ff' },
  warm: { bg: '#4a2e10', edge: ACCENT, fg: '#fff3bf' },
}

const RULES = [
  'Numbers land on the board. Tap them in order, starting at 1.',
  'The moment you tap 1, the rest go dark. From there it’s all memory.',
  'Clear a board for +10% brain access. Eight boards gets you to 100%.',
  'Tap the wrong one and you black out. Three blackouts and you’ve lost time.',
  'Two NZT pills in the stash, each keeps one board crystal clear. Hit 100% without them for the real ending.',
]

// `count` distinct cells, shuffled: cells[k] is where number k + 1 sits
function scatter(count: number): number[] {
  const all = Array.from({ length: COLS * ROWS }, (_, i) => i)
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[all[i], all[j]] = [all[j], all[i]]
  }
  return all.slice(0, count)
}

// a cell's centre on the 100-unit grid the wiring is drawn on
const centre = (cell: number) => `${(cell % COLS) * 100 + 50},${Math.floor(cell / COLS) * 100 + 50}`

function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0
  } catch {
    return 0
  }
}

function saveBest(v: number) {
  try {
    localStorage.setItem(BEST_KEY, String(v))
  } catch {
    // private mode: the best just won't stick
  }
}

function PerfectRecall() {
  const reduce = useReducedMotion() ?? false
  const [play, setPlay] = useState<Play>('idle')
  const [round, setRound] = useState(1)
  const [cells, setCells] = useState(() => scatter(FIRST))
  const [next, setNext] = useState(0) // numbers recalled so far on this board
  const [miss, setMiss] = useState(-1) // the cell that caused the blackout
  const [blackouts, setBlackouts] = useState(0)
  const [pills, setPills] = useState(PILLS)
  const [nzt, setNzt] = useState(false) // a pill is working this board
  const [board, setBoard] = useState(0) // bumps per fresh board, so the zoom replays
  const [best, setBest] = useState(0)
  const [newBest, setNewBest] = useState(false)

  useEffect(() => setBest(readBest()), [])

  const live = play === 'show' || play === 'recall'
  const cleared = play === 'won' ? ROUNDS : play === 'cleared' ? round : round - 1
  const access = 20 + cleared * (80 / ROUNDS)
  const used = PILLS - pills
  const warm = nzt || play === 'won'
  const tile = warm ? TILE.warm : TILE.cold

  // which number (0-based) sits in each cell, -1 where it's empty
  const slot = useMemo(() => {
    const s = Array<number>(COLS * ROWS).fill(-1)
    cells.forEach((c, k) => (s[c] = k))
    return s
  }, [cells])

  const lay = (r: number) => {
    setCells(scatter(FIRST + r - 1))
    setNext(0)
    setMiss(-1)
    setNzt(false)
    setBoard((b) => b + 1)
    setPlay('show')
  }

  const start = () => {
    sound.startJingle()
    setRound(1)
    setBlackouts(0)
    setPills(PILLS)
    setNewBest(false)
    lay(1)
  }

  const tap = (cell: number) => {
    if (!live) return
    const k = slot[cell]
    if (k < next) return // already recalled
    if (k === next) {
      sound.recall(k)
      setNext(k + 1)
      if (k + 1 < cells.length) return setPlay('recall')
      if (round === ROUNDS) {
        sound.startJingle()
        setPlay('won')
      } else {
        sound.chime()
        setPlay('cleared')
      }
      return
    }
    sound.blackout()
    setMiss(cell)
    setBlackouts((b) => b + 1)
    setPlay('blackout')
  }

  const takePill = () => {
    if (!live || nzt || pills === 0) return
    sound.nzt()
    setPills((p) => p - 1)
    setNzt(true)
  }

  // a cleared board holds a beat, then zooms through to the next one
  useEffect(() => {
    if (play !== 'cleared') return
    const t = window.setTimeout(() => {
      if (nzt) sound.comedown()
      setRound(round + 1)
      lay(round + 1)
    }, 900)
    return () => clearTimeout(t)
  }, [play, round, nzt])

  // a blackout shows you what you missed, then it's a fresh board the same size — or lights out
  useEffect(() => {
    if (play !== 'blackout') return
    const t = window.setTimeout(() => {
      if (nzt) sound.comedown()
      if (blackouts < LIVES) return lay(round)
      setNzt(false)
      setPlay('over')
    }, 1600)
    return () => clearTimeout(t)
  }, [play, blackouts, round, nzt])

  useEffect(() => {
    if ((play !== 'won' && play !== 'over') || access <= best) return
    setNewBest(true)
    setBest(access)
    saveBest(access)
  }, [play, access, best])

  const count = cells.length
  const caption: Record<Play, string> = {
    idle: 'eddie remembers everything he’s ever seen. your turn.',
    show: nzt ? 'on NZT: nothing goes dark this board ✦' : `memorise all ${count}, they vanish when you tap 1`,
    recall: nzt ? 'crystal clear, just follow the gold ✦' : `${next} down, ${count - next} to go. from memory.`,
    blackout: blackouts >= LIVES ? 'blackout. that was the last one…' : 'blackout. lost time. fresh board, same size',
    cleared: `+10% · brain access ${access}%`,
    won: used ? `100%, with ${used} NZT` : '100%, no pill required ✦',
    over: `lights out at ${access}%`,
  }

  return (
    <div id="perfect-recall" className="grid scroll-mt-24 grid-cols-1 gap-8 md:grid-cols-[0.85fr_1.15fr] md:items-center">
      <div>
        <div className="font-pixel text-[8px] uppercase tracking-widest" style={{ color: ACCENT }}>
          🍿 post-credits scene
        </div>
        <h4 className="crayon mt-3 font-marker text-5xl font-bold leading-[0.9] text-paper sm:text-6xl">Perfect Recall</h4>
        <p className="mt-3 font-hand text-lg leading-snug text-paper/70">
          On NZT, Eddie can pull up anything he's ever read, heard or seen. Your turn — the stash is for emergencies.
        </p>
        <ol className="mt-5 space-y-2.5 font-sans text-[15px] leading-relaxed text-paper/75">
          {RULES.map((r, i) => (
            <li key={i} className="flex gap-3">
              <span className="shrink-0 font-pixel text-[8px] leading-[24px]" style={{ color: ACCENT }}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <span>{r}</span>
            </li>
          ))}
        </ol>
        {best > 0 && <p className="mt-5 font-pixel text-[7px] uppercase tracking-wider text-gold">your best · {best}% brain access</p>}
      </div>

      <div>
        <div className="relative">
          <ScreenGlow
            color={warm ? 'rgba(255,169,77,.34)' : play === 'blackout' || play === 'over' ? 'rgba(255,107,107,.16)' : 'rgba(116,140,200,.18)'}
            reduce={reduce}
          />
          <div className="relative overflow-hidden rounded-xl border-2 border-ink">
            <div className="absolute inset-0" style={{ background: COLD.bg }} />
            <motion.div
              className="absolute inset-0"
              style={{ background: WARM.bg }}
              initial={false}
              animate={{ opacity: warm ? 1 : 0 }}
              transition={{ duration: reduce ? 0 : 0.9 }}
            />

            {/* HUD */}
            <div className="relative flex items-start justify-between px-3 pt-3 font-pixel text-[7px] uppercase tracking-wider">
              <div className="flex flex-col gap-1.5">
                <span className={warm ? 'text-gold' : 'text-paper/55'}>
                  board {round}/{ROUNDS}
                </span>
                <span className="flex items-center gap-1 text-paper/45" aria-label={`${LIVES - blackouts} of ${LIVES} blackouts left`}>
                  blackouts
                  {Array.from({ length: LIVES }, (_, i) => (
                    <span key={i} className={`h-1.5 w-1.5 rounded-full ${i < blackouts ? 'bg-coral' : 'bg-paper/25'}`} />
                  ))}
                </span>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <span className={warm ? 'text-gold' : 'text-paper/55'}>brain access · {access}%</span>
                <div className="h-1.5 w-24 overflow-hidden rounded-[2px] bg-black/40">
                  <motion.div
                    className="h-full"
                    style={{ background: warm ? ACCENT : '#748cc8' }}
                    initial={false}
                    animate={{ width: `${access}%` }}
                    transition={{ duration: reduce ? 0 : 0.5 }}
                  />
                </div>
              </div>
            </div>

            {/* the board — each fresh one is a fractal zoom through the last */}
            <div className="relative px-4 pb-12 pt-4 sm:px-8">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={board}
                  className="relative mx-auto aspect-[5/4] w-full max-w-md"
                  initial={reduce ? false : { scale: 0.55, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { scale: 1.8, opacity: 0, filter: 'blur(6px)' }}
                  transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                >
                  {/* the wiring, laid down as you remember — under the tiles so it shows in the gaps */}
                  <svg viewBox={`0 0 ${COLS * 100} ${ROWS * 100}`} className="absolute inset-0 h-full w-full" fill="none" strokeLinecap="round" aria-hidden="true">
                    {nzt && <path d={`M${cells.map(centre).join('L')}`} stroke={WARM.signal} strokeWidth={3} strokeDasharray="2 12" opacity={0.55} />}
                    {cells.slice(1, next).map((c, k) => (
                      <motion.path
                        key={k}
                        d={`M${centre(cells[k])}L${centre(c)}`}
                        stroke={WARM.node}
                        strokeWidth={5}
                        style={{ filter: 'drop-shadow(0 0 4px rgba(255,212,59,.7))' }}
                        initial={{ pathLength: reduce ? 1 : 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: reduce ? 0 : 0.25 }}
                      />
                    ))}
                  </svg>

                  <div className="relative grid h-full grid-cols-5 grid-rows-4">
                    {slot.map((k, cell) => {
                      if (k < 0) return <span key={cell} />
                      const done = k < next
                      const hidden = play === 'recall' && !nzt && !done
                      const tone = done
                        ? { bg: '#ffd43b', edge: '#101223', fg: '#101223' }
                        : miss === cell
                          ? { bg: '#ff6b6b', edge: '#101223', fg: '#101223' }
                          : hidden
                            ? { bg: '#fbf6e9', edge: '#101223', fg: 'transparent' }
                            : tile
                      return (
                        <div key={cell} className="p-1 sm:p-1.5">
                          <motion.button
                            type="button"
                            data-sfx="none"
                            onClick={() => tap(cell)}
                            disabled={!live || done}
                            aria-label={hidden ? 'hidden number' : String(k + 1)}
                            className="grid h-full w-full place-items-center rounded-lg border-2 font-sans text-xl font-extrabold tabular-nums transition-colors duration-200 enabled:hover:brightness-110 sm:text-2xl"
                            style={{ background: tone.bg, borderColor: tone.edge, color: tone.fg, boxShadow: '2px 3px 0 rgba(0,0,0,.45)' }}
                            animate={miss === cell && !reduce ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
                            transition={{ duration: 0.4 }}
                          >
                            {hidden ? '' : k + 1}
                          </motion.button>
                        </div>
                      )
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* vignette + projector scanlines */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.5) 100%),' +
                  'repeating-linear-gradient(0deg, rgba(255,255,255,.028) 0 1px, transparent 1px 3px)',
              }}
            />

            {/* the cut to black when you slip */}
            <AnimatePresence>
              {play === 'blackout' && !reduce && (
                <motion.div
                  key={blackouts}
                  className="pointer-events-none absolute inset-0 bg-black"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.92, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, times: [0, 0.2, 1] }}
                />
              )}
            </AnimatePresence>

            <p
              aria-live="polite"
              className={`absolute inset-x-3 bottom-2.5 text-center font-hand text-sm leading-snug sm:text-base ${warm ? 'text-[#ffe8cc]' : 'text-paper/60'}`}
            >
              {caption[play]}
            </p>

            <AnimatePresence>
              {(play === 'idle' || play === 'won' || play === 'over') && (
                <motion.div
                  key={play}
                  className="absolute inset-0 grid place-items-center p-5 text-center"
                  style={{ background: play === 'won' ? 'rgba(28,18,9,.86)' : 'rgba(10,11,26,.84)' }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.35 }}
                >
                  {play === 'won' && !reduce && <LetterRain />}
                  <div className="relative">
                    {play === 'idle' && (
                      <>
                        <div className="font-pixel text-[7px] uppercase tracking-[0.25em] text-gold">nzt-48 · clinical trial</div>
                        <div className="crayon mt-2 font-marker text-5xl font-bold leading-none text-paper">Perfect Recall</div>
                        <div className="mt-2 font-hand text-base text-paper/65">
                          {ROUNDS} boards · {LIVES} blackouts · {PILLS} pills
                        </div>
                      </>
                    )}
                    {play === 'won' && (
                      <>
                        <div className="font-pixel text-[7px] uppercase tracking-[0.25em] text-gold">brain access · 100%</div>
                        <div className="crayon mt-2 font-marker text-5xl font-bold leading-none text-paper">
                          {used ? `Limitless (with ${used} NZT)` : 'No pill required.'}
                        </div>
                        <p className="mx-auto mt-2 max-w-xs font-hand text-base leading-snug text-[#ffe8cc]">
                          {used
                            ? 'the stash got you there. now run it clean, that’s the real ending.'
                            : 'eddie’s ending: the edge stays, the pills go. (the 20% was a myth anyway.)'}
                        </p>
                      </>
                    )}
                    {play === 'over' && (
                      <>
                        <div className="font-pixel text-[7px] uppercase tracking-[0.25em] text-coral">▼ blackout ×{LIVES}</div>
                        <div className="crayon mt-2 font-marker text-5xl font-bold leading-none text-paper">You lost time.</div>
                        <p className="mt-2 font-hand text-base text-paper/65">
                          reached {access}% brain access{newBest ? ' · new best ✦' : best ? ` · best ${best}%` : ''}
                        </p>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={start}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl px-4 py-2 font-hand text-lg font-bold text-ink transition-transform hover:-translate-y-0.5"
                      style={{ background: ACCENT, boxShadow: '3px 4px 0 #101223' }}
                    >
                      {play === 'idle' ? 'start the test ▸' : 'run it back ↻'}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={takePill}
            disabled={!live || nzt || pills === 0}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 font-hand text-lg font-bold text-ink transition-transform enabled:hover:-translate-y-0.5 disabled:opacity-50"
            style={{ background: ACCENT, boxShadow: '3px 4px 0 #101223' }}
          >
            <Pill className="h-6 w-8" />
            {nzt ? 'crystal clear…' : pills === 0 ? 'the stash is empty' : `take NZT · ${pills} left`}
          </button>
        </div>
      </div>
    </div>
  )
}

// the night he writes the book in four days: letters rain down around him
const RAIN = 'LIMITLESSNZT48'

function LetterRain() {
  const drops = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        ch: RAIN[i % RAIN.length],
        x: Math.random() * 96,
        delay: Math.random() * 2.6,
        dur: 2.4 + Math.random() * 1.8,
        size: 14 + Math.random() * 18,
        spin: (Math.random() - 0.5) * 120,
      })),
    [],
  )
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-60" aria-hidden="true">
      {drops.map((d, i) => (
        <motion.span
          key={i}
          className="absolute font-marker font-bold"
          style={{ left: `${d.x}%`, fontSize: d.size, color: i % 3 ? '#ffd8a8' : '#fff3bf' }}
          initial={{ top: '-12%', rotate: 0 }}
          animate={{ top: ['-12%', '108%'], rotate: [0, d.spin] }}
          transition={{ duration: d.dur, delay: d.delay, repeat: Infinity, ease: 'linear' }}
        >
          {d.ch}
        </motion.span>
      ))}
    </div>
  )
}

/* ── the reel ────────────────────────────────────────────────── */

const SWIPE = 'rgba(255,169,77,.34)'

export default function LimitlessReel() {
  const { title, year, director, hook, story, plotHole, plotTwist, takeaway, highlights } = limitless

  return (
    <>
      <Reveal>
        <Reel id="reel-01" label="Feature presentation" number="Reel 01" title={title} accent={ACCENT}>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_1.05fr] md:items-start">
            {/* the screen stays put while the story scrolls by */}
            <div className="md:sticky md:top-24">
              <Projector />
            </div>

            <div>
              <Credits badge="Now showing" title={title} year={year} director={director} hook={hook} accent={ACCENT} glow="255,169,77" />
              <Story paragraphs={story} highlights={highlights} swipe={SWIPE} />
            </div>
          </div>
        </Reel>
      </Reveal>

      {/* the fact-check + the formula that actually works */}
      <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-2 md:items-start md:gap-8">
        <Reveal delay={0.05}>
          <div
            className="relative -rotate-2 p-6 pt-8"
            style={{ background: '#ffe8a3', boxShadow: '5px 7px 0 rgba(16,18,35,.55)', borderRadius: '4px 14px 6px 12px' }}
          >
            <span className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-2 bg-white/50" style={{ boxShadow: '0 1px 2px rgba(0,0,0,.1)' }} />
            <div className="font-pixel text-[8px] uppercase tracking-widest text-[#c2410c]">Plot hole</div>
            <p className="mt-3 font-hand text-xl leading-snug text-ink">
              {marked(plotHole, highlights, (hit, k) => (
                <strong key={k} className="font-bold" style={{ boxShadow: 'inset 0 -0.45em 0 rgba(255,169,77,.55)' }}>
                  {hit}
                </strong>
              ))}
            </p>
            <p className="mt-4 font-marker text-3xl font-bold leading-none text-ink">{plotTwist}</p>
          </div>
        </Reveal>

        <Reveal delay={0.12}>
          <Formula />
        </Reveal>
      </div>

      {/* the takeaway */}
      <Reveal delay={0.1} className="mx-auto mt-16 max-w-3xl text-center">
        <p className="crayon marker-glow font-marker text-4xl font-bold leading-tight text-paper sm:text-5xl">
          {marked(takeaway, highlights, (hit, k) => (
            <span key={k} style={{ color: ACCENT }}>
              {hit}
            </span>
          ))}
        </p>
        <div className="flex justify-center">
          <ScribbleUnderline color={ACCENT} width={300} delay={0.5} />
        </div>
      </Reveal>

      {/* stay through the credits */}
      <Reveal delay={0.05} className="mt-20">
        <PerfectRecall />
      </Reveal>
    </>
  )
}
