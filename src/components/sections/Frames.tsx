import { motion } from 'framer-motion'
import { SectionHeading, Reveal } from '../ui'
import { limitless, fightClub } from '../../data/portfolio'
import { sound } from '../../audio/engine'
import LimitlessReel from '../frames/Limitless'
import FightClubReel from '../frames/FightClub'

// ─────────────────────────────────────────────────────────────
//  Frames That Rewired Me — cinema + art that shape how I think,
//  screened as a double feature. Each film is its own reel in
//  src/components/frames/, with a prop built for that film; the
//  words live in src/data/portfolio.ts.
// ─────────────────────────────────────────────────────────────

const ACCENT = '#ffa94d'

export default function Frames() {
  return (
    <section id="frames" className="relative z-10 px-5 py-24">
      <div className="mx-auto max-w-5xl">
        <SectionHeading kicker="2.7" kickerLabel="Dim The Lights" title="Frames That Rewired Me" color={ACCENT} underlineWidth={320} />
        <p className="mb-10 max-w-xl font-hand text-xl text-paper/70">
          Cinema and art are a big part of what makes me, me. Some frames sneak into my head and quietly
          rewire how I think — the good ones never leave. Tonight's a double feature. 🎬
        </p>

        <Marquee />
        <LimitlessReel />
        <Changeover />
        <FightClubReel />

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-3">
            <a
              href="#forest"
              data-cursor="pointer"
              data-sfx="click"
              className="doodle-card inline-flex items-center gap-2 bg-paper px-5 py-2.5 font-hand text-lg font-bold text-ink transition-transform hover:-translate-y-0.5"
            >
              🌲 See the training log ↑
            </a>
            <a
              href="#commits"
              data-cursor="pointer"
              data-sfx="click"
              className="doodle-card inline-flex items-center gap-2 bg-paper px-5 py-2.5 font-hand text-lg font-bold text-ink transition-transform hover:-translate-y-0.5"
            >
              🥊 See the fight record ↑
            </a>
          </div>
          <span className="font-hand text-sm text-paper/40">no pills were taken and nobody got punched in the making of this section 💊🥊</span>
        </div>
      </div>
    </section>
  )
}

// what's on tonight, out front on the letter board. Each line jumps to its reel
const FEATURES = [
  { href: '#reel-01', title: limitless.title, year: limitless.year, reel: 'Reel 01', accent: '#ffa94d' },
  { href: '#reel-02', title: fightClub.title, year: fightClub.year, reel: 'Reel 02', accent: '#f783ac' },
]

// bulbs counted clockwise from the top-left, so the chase runs round the frame
const ACROSS = 22
const DOWN = 5

function Marquee() {
  const bulb = (i: number) => (
    <span key={i} className="marquee-bulb h-2 w-2 rounded-full" style={{ animationDelay: `${(i % 3) * 0.4}s` }} />
  )
  const run = (from: number, n: number, reverse = false) => {
    const idx = Array.from({ length: n }, (_, i) => from + i)
    return (reverse ? idx.reverse() : idx).map(bulb)
  }

  return (
    <Reveal className="mb-16">
      <div
        className="relative mx-auto max-w-3xl rounded-2xl border-2 border-ink p-4"
        style={{ background: 'linear-gradient(180deg, #ffb969, #f08c2e)', boxShadow: '6px 7px 0 rgba(16,18,35,.6)' }}
      >
        <div aria-hidden="true">
          <div className="absolute left-4 right-4 top-1 flex justify-between">{run(0, ACROSS)}</div>
          <div className="absolute bottom-4 right-1 top-4 flex flex-col justify-between">{run(ACROSS, DOWN)}</div>
          <div className="absolute bottom-1 left-4 right-4 flex justify-between">{run(ACROSS + DOWN, ACROSS, true)}</div>
          <div className="absolute bottom-4 left-1 top-4 flex flex-col justify-between">{run(ACROSS * 2 + DOWN, DOWN, true)}</div>
        </div>

        <div className="relative rounded-lg border-2 border-ink px-3 py-4 sm:px-6 sm:py-5" style={{ background: '#13101f' }}>
          {/* two halves that stack on narrow screens, so a lone ★ never wraps */}
          <div className="flex flex-col items-center gap-1.5 text-center font-pixel text-[8px] uppercase tracking-[0.32em] text-gold sm:flex-row sm:justify-center sm:gap-3">
            <span className="whitespace-nowrap">★ now showing</span>
            <span className="hidden sm:inline">·</span>
            <span className="whitespace-nowrap">double feature ★</span>
          </div>
          <div className="mt-4 space-y-2">
            {FEATURES.map((f) => (
              <MarqueeLine key={f.href} {...f} />
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  )
}

// a hair of tilt per tile, so the letters look hand-hung
const tilt = (i: number) => (((i * 37) % 7) - 3) * 0.7

function MarqueeLine({ href, title, year, reel, accent }: (typeof FEATURES)[number]) {
  return (
    <motion.a
      href={href}
      initial="rest"
      whileHover="hover"
      whileFocus="hover"
      onMouseEnter={() => sound.hover()}
      aria-label={`${title}, ${reel} — jump to it`}
      className="group flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-md px-2 py-2 transition-colors hover:bg-white/[.04] sm:justify-between"
      // the rail the letters hang on
      style={{ backgroundImage: 'linear-gradient(transparent 49%, rgba(255,255,255,.07) 49% 53%, transparent 53%)' }}
    >
      <span className="flex gap-[3px] sm:gap-1" aria-hidden="true">
        {title
          .toUpperCase()
          .split('')
          .map((ch, i) =>
            ch === ' ' ? (
              <span key={i} className="w-2.5 sm:w-4" />
            ) : (
              <motion.span
                key={i}
                variants={{ rest: { y: 0 }, hover: { y: [0, -6, 0], transition: { duration: 0.4, delay: i * 0.035 } } }}
                className="grid h-8 w-6 place-items-center rounded-[3px] bg-paper font-sans text-lg font-extrabold text-ink sm:h-11 sm:w-8 sm:text-2xl"
                style={{ rotate: tilt(i), boxShadow: '0 2px 0 rgba(0,0,0,.45)' }}
              >
                {ch}
              </motion.span>
            ),
          )}
      </span>
      <span className="flex items-center gap-2 font-pixel text-[7px] uppercase tracking-widest" style={{ color: accent }} aria-hidden="true">
        {reel} · {year}
        <span className="transition-transform group-hover:translate-x-1">▸</span>
      </span>
    </motion.a>
  )
}

// the reel change. Projectionists watch for these dots in the corner of
// the frame — Tyler, a projectionist himself, calls them cigarette burns
function Changeover() {
  return (
    <Reveal className="my-20 sm:my-24">
      <div className="flex items-center gap-3 sm:gap-5" aria-hidden="true">
        <span className="flex-1 border-t-2 border-dashed border-paper/15" />
        <span className="cue-mark cue-blink shrink-0" />
        <span className="shrink-0 font-pixel text-[7px] uppercase tracking-[0.3em] text-paper/45">changeover · reel 02</span>
        <span className="cue-mark cue-blink shrink-0" />
        <span className="flex-1 border-t-2 border-dashed border-paper/15" />
      </div>
      <p className="mx-auto mt-4 max-w-md text-center font-hand text-base leading-snug text-paper/50">
        see those dots? projectionists call them cigarette burns — the cue to swap reels. the guy who taught me
        that has a habit of splicing single frames into films, so keep your eyes on the screen. 👀
      </p>
    </Reveal>
  )
}
