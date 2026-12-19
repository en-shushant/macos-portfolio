'use client'

import { useEffect, useMemo, useState, type ReactNode } from "react"

// A slow Himalayan scene for the top of the tool popup: parallax ranges, a stupa and a pagoda joined by prayer flags,
// trekkers walking, and a yak, a rhino and an elephant crossing the meadow. All drawn here as plain SVG, so there are no images to load.

const TILE = 1200
const HEIGHT = 128
const tri = (t: number) => Math.abs((((t % 1) + 1) % 1) * 2 - 1) // triangle wave 0..1..0
const pts = (f: (x: number) => number, step = 10) => {
  const out: string[] = []
  for (let x = 0; x <= TILE; x += step) out.push(`${x},${f(x).toFixed(1)}`)
  return out.join(" ")
}
// every height function repeats exactly every TILE px so the layers loop without a seam
const farY = (x: number) => 92 - (24 * tri(x / 300 + 0.1) + 14 * tri(x / 150 + 0.55) + 7 * tri(x / 75 + 0.3))
const snowLine = (x: number) => 58 + 5 * tri(x / 20)
const midY = (x: number) => 102 - (9 * tri(x / 400 + 0.2) + 6 * tri(x / 200 + 0.4) + 3 * tri(x / 100))
const nearY = (x: number) => 113 - (8 * tri(x / 600 + 0.3) + 5 * tri(x / 300 + 0.1) + 2 * tri(x / 100 + 0.6))

const FLAG_COLORS = ["#1b1b6b", "#ffffff", "#c8211e", "#0e5a2b", "#f3a51d"]

function Swing({ animated, cx, cy, deg, dur, begin = 0, children }: { animated: boolean; cx: number; cy: number; deg: number; dur: number; begin?: number; children: ReactNode }) {
  return (
    <g>
      {children}
      {animated && <animateTransform attributeName="transform" type="rotate" values={`${-deg} ${cx} ${cy};${deg} ${cx} ${cy};${-deg} ${cx} ${cy}`} dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite" />}
    </g>
  )
}

// ---- figures (origin at the feet, y goes up as negative)
function Trekker({ a, scale = 1, phase = 0 }: { a: boolean; scale?: number; phase?: number }) {
  return (
    <g transform={`scale(${scale})`} className="ns-sil">
      <Swing animated={a} cx={0} cy={-12} deg={26} dur={1.2} begin={-phase}><line x1="0" y1="-12" x2="0" y2="-1" strokeWidth="3.4" strokeLinecap="round" /></Swing>
      <Swing animated={a} cx={0} cy={-12} deg={26} dur={1.2} begin={-phase - 0.6}><line x1="0" y1="-12" x2="0" y2="-1" strokeWidth="3.4" strokeLinecap="round" /></Swing>
      <path d="M-3,-25 L3,-25 L5,-11 L-3,-11 Z" />
      <rect x="-9" y="-26" width="6.5" height="14" rx="2.5" />
      <circle cx="1.5" cy="-29" r="3.1" />
      <path d="M-1,-31.6 L6,-30.6 L6,-29.4 L-1,-29.4 Z" />
      <line x1="3" y1="-22" x2="9" y2="-13" strokeWidth="2" strokeLinecap="round" />
      <Swing animated={a} cx={9} cy={-13} deg={7} dur={1.2} begin={-phase}><line x1="9" y1="-13" x2="8" y2="0" strokeWidth="1.1" /></Swing>
    </g>
  )
}

function Yak({ a, phase = 0 }: { a: boolean; phase?: number }) {
  const leg = (x: number, b: number) => <Swing animated={a} cx={x} cy={-9} deg={14} dur={2.6} begin={-phase - b}><line x1={x} y1="-9" x2={x} y2="-1" strokeWidth="3" strokeLinecap="round" /></Swing>
  return (
    <g className="ns-sil">
      {leg(-8, 0)}{leg(-5, 1.3)}{leg(7, 1.3)}{leg(10, 0)}
      <path d="M-13,-12 C-12,-22 4,-24 12,-19 C17,-16 17,-9 15,-6 L12,-5 L11,-9 L6,-4 L1,-9 L-4,-4 L-9,-9 L-13,-5 Z" />
      <path d="M-14,-17 C-22,-17 -22,-8 -17,-5 C-14,-5 -13,-9 -13,-12 Z" />
      <path d="M-20,-17 C-24,-21 -21,-25 -19,-23 M-17,-19 C-16,-24 -13,-24 -13,-22" fill="none" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M15,-17 C19,-14 19,-10 18,-6" fill="none" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  )
}

function Rhino({ a, phase = 0 }: { a: boolean; phase?: number }) {
  const leg = (x: number, b: number) => <Swing animated={a} cx={x} cy={-8} deg={11} dur={3} begin={-phase - b}><line x1={x} y1="-8" x2={x} y2="-1" strokeWidth="3.6" strokeLinecap="round" /></Swing>
  return (
    <g className="ns-sil">
      {leg(-7, 0)}{leg(-3, 1.5)}{leg(7, 1.5)}{leg(11, 0)}
      <path d="M-13,-12 C-12,-21 8,-22 13,-17 C15,-14 14,-9 12,-8 L-11,-8 Z" />
      <path d="M-12,-15 L-21,-12 L-20,-8 L-12,-8 Z" />
      <path d="M-20,-12 L-24,-18 L-18,-13 Z" />
      <path d="M-11,-19 L-12,-22 L-9,-20 Z" />
      <path d="M13,-15 C16,-13 16,-10 15,-8" fill="none" strokeWidth="1.3" strokeLinecap="round" />
    </g>
  )
}

function Elephant({ a, phase = 0 }: { a: boolean; phase?: number }) {
  const leg = (x: number, b: number) => <Swing animated={a} cx={x} cy={-12} deg={9} dur={3.4} begin={-phase - b}><line x1={x} y1="-12" x2={x} y2="-1" strokeWidth="4.4" strokeLinecap="round" /></Swing>
  return (
    <g className="ns-sil">
      {leg(-8, 0)}{leg(-3, 1.7)}{leg(9, 1.7)}{leg(13, 0)}
      <path d="M-14,-18 C-14,-29 10,-31 17,-23 C19,-18 17,-12 15,-11 L-12,-11 C-14,-12 -14,-15 -14,-18 Z" />
      <circle cx="-16" cy="-22" r="7.5" />
      <path d="M-22,-19 C-27,-15 -27,-8 -24,-3 C-23,-2 -21,-3 -22,-5 C-24,-9 -23,-13 -20,-15 Z" />
      <ellipse cx="-12" cy="-21" rx="4.4" ry="7.2" />
      <path d="M17,-23 C20,-19 20,-14 19,-9" fill="none" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  )
}

function Stupa() {
  const steps = [0, 1, 2].map((i) => <rect key={i} x={-26 + i * 3} y={-4 - i * 3} width={52 - i * 6} height="3" />)
  return (
    <g className="ns-sil">
      {steps}
      <path d="M-21,-13 C-21,-33 21,-33 21,-13 Z" />
      <rect x="-7" y="-43" width="14" height="10" />
      <path d="M-5.5,-43 L5.5,-43 L4.5,-48 L-4.5,-48 Z M-4,-48 L4,-48 L3,-52 L-3,-52 Z M-3,-52 L3,-52 L2.2,-55 L-2.2,-55 Z M-2,-55 L2,-55 L1.4,-58 L-1.4,-58 Z" />
      <path d="M-2.6,-60 L2.6,-60 L0,-72 Z" fill="#ffc21a" />
      <circle cx="-2.6" cy="-38.5" r="1" fill="#fff8e7" /><circle cx="2.6" cy="-38.5" r="1" fill="#fff8e7" />
    </g>
  )
}

function Pagoda() {
  const roof = (y: number, w: number) => <path key={y} d={`M${-w},${y} Q${-w * 0.55},${y - 1} 0,${y - 7} Q${w * 0.55},${y - 1} ${w},${y} L${w - 3},${y + 3} L${-w + 3},${y + 3} Z`} />
  return (
    <g className="ns-sil">
      <rect x="-13" y="-10" width="26" height="10" />
      {roof(-10, 22)}
      <rect x="-9" y="-22" width="18" height="9" />
      {roof(-22, 18)}
      <rect x="-6" y="-33" width="12" height="9" />
      {roof(-33, 14)}
      <rect x="-1" y="-52" width="2" height="12" />
      <circle cx="0" cy="-53" r="2.2" fill="#ffc21a" />
    </g>
  )
}

function Bush({ r = 7 }: { r?: number }) {
  return <g className="ns-sil"><rect x="-1" y="-4" width="2" height="6" /><circle cx="0" cy={-r - 1} r={r} /><circle cx={r * 0.8} cy={-r * 0.6} r={r * 0.7} /><circle cx={-r * 0.8} cy={-r * 0.6} r={r * 0.7} /></g>
}

function Pine({ h = 18 }: { h?: number }) {
  return <g className="ns-sil"><rect x="-1" y="-3" width="2" height="4" /><path d={`M0,${-h} L${h * 0.28},${-h * 0.45} L${h * 0.14},${-h * 0.45} L${h * 0.34},0 L${-h * 0.34},0 L${-h * 0.14},${-h * 0.45} L${-h * 0.28},${-h * 0.45} Z`} /></g>
}

function FlagString({ x1, y1, x2, y2, sag, count, a, seed }: { x1: number; y1: number; x2: number; y2: number; sag: number; count: number; a: boolean; seed: number }) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag * 2
  const at = (t: number) => ({ x: (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2, y: (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2 })
  return (
    <g>
      <path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} fill="none" stroke="#14213d" strokeWidth="0.8" />
      {Array.from({ length: count }, (_, i) => {
        const p = at((i + 0.7) / (count + 0.4))
        return (
          <g key={i} transform={`translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`}>
            <rect x="-2.6" y="0.4" width="5.2" height="7" fill={FLAG_COLORS[(i + seed) % 5]} stroke="rgba(20,33,61,.35)" strokeWidth="0.4" />
            {a && <animateTransform attributeName="transform" additive="sum" type="rotate" values="-9 0 0;9 0 0;-9 0 0" dur={`${2.2 + ((i * 37 + seed * 11) % 10) / 10}s`} begin={`-${(i * 0.43) % 2}s`} repeatCount="indefinite" />}
          </g>
        )
      })}
    </g>
  )
}

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return <g transform={`translate(${x},${y}) scale(${s})`} className="ns-cloud"><ellipse cx="0" cy="0" rx="26" ry="6" /><ellipse cx="-10" cy="-4" rx="13" ry="6" /><ellipse cx="9" cy="-5" rx="16" ry="7" /></g>
}

export default function NepalScene() {
  const [animated, setAnimated] = useState(false)
  useEffect(() => { setAnimated(document.documentElement.classList.contains("motion-ok")) }, [])

  const far = useMemo(() => {
    const ridge = pts(farY)
    const snow: string[] = []
    for (let x = 0; x <= TILE; x += 10) snow.push(`${x},${Math.min(farY(x), snowLine(x)).toFixed(1)}`)
    const back: string[] = []
    for (let x = TILE; x >= 0; x -= 10) back.push(`${x},${snowLine(x).toFixed(1)}`)
    return { ridge: `0,${HEIGHT} ${ridge} ${TILE},${HEIGHT}`, snow: `${snow.join(" ")} ${back.join(" ")}` }
  }, [])
  const mid = useMemo(() => `0,${HEIGHT} ${pts(midY)} ${TILE},${HEIGHT}`, [])
  const near = useMemo(() => `0,${HEIGHT} ${pts(nearY)} ${TILE},${HEIGHT}`, [])
  const stupaY = nearY(300) + 2, pagodaY = nearY(900) + 2

  const copies = [0, 1, 2]
  const layer = (cls: string, dur: number, content: (o: number) => ReactNode) => (
    <div className={`ns-layer ${cls}`} style={{ "--d": `${dur}s` } as React.CSSProperties}>
      <svg width={TILE * 3} height={HEIGHT} viewBox={`0 0 ${TILE * 3} ${HEIGHT}`} aria-hidden="true" focusable="false">
        {copies.map((c) => <g key={c} transform={`translate(${c * TILE},0)`}>{content(c)}</g>)}
      </svg>
    </div>
  )

  return (
    <div className={"nepal-scene" + (animated ? " ns-on" : "")} aria-hidden="true">
      {layer("ns-l-cloud", 260, () => <><Cloud x={180} y={22} s={1.1} /><Cloud x={560} y={34} s={0.8} /><Cloud x={900} y={18} s={1.2} /></>)}
      {layer("ns-l-far", 220, () => <><polygon className="ns-far" points={far.ridge} /><polygon className="ns-snow" points={far.snow} /></>)}
      {layer("ns-l-mid", 130, () => (
        <>
          <polygon className="ns-midhill" points={mid} />
          {/* a fishtail peak and a sharp pyramid, lit from the left */}
          <polygon className="ns-peak" points="250,128 380,64 418,24 432,44 452,16 470,50 560,92 640,128" />
          <polygon className="ns-peaklit" points="250,128 380,64 418,24 432,44 410,70 392,100 330,128" />
          <polygon className="ns-snow" points="380,64 418,24 432,44 452,16 462,40 440,52 420,46 404,66 394,60" />
          <polygon className="ns-peak" points="780,128 880,70 930,20 960,58 1010,96 1090,128" />
          <polygon className="ns-peaklit" points="780,128 880,70 930,20 944,52 912,84 880,128" />
          <polygon className="ns-snow" points="880,70 930,20 946,50 922,56 904,44" />
        </>
      ))}
      {layer("ns-l-near", 70, () => (
        <>
          <polygon className="ns-nearhill" points={near} />
          <g transform={`translate(120,${nearY(120) + 2})`}><Pine h={20} /></g>
          <g transform={`translate(142,${nearY(142) + 2})`}><Pine h={14} /></g>
          <g transform={`translate(490,${nearY(490) + 2})`}><Bush r={8} /></g>
          <g transform={`translate(520,${nearY(520) + 2})`}><Bush r={6} /></g>
          <g transform={`translate(640,${nearY(640) + 2})`}><Pine h={22} /></g>
          <g transform={`translate(668,${nearY(668) + 2})`}><Pine h={16} /></g>
          <g transform={`translate(1090,${nearY(1090) + 2})`}><Bush r={9} /></g>
          <g transform={`translate(1130,${nearY(1130) + 2})`}><Bush r={6} /></g>
          <g transform={`translate(300,${stupaY})`}><Stupa /></g>
          <g transform={`translate(900,${pagodaY})`}><Pagoda /></g>
          <FlagString x1={300} y1={stupaY - 60} x2={900} y2={pagodaY - 53} sag={20} count={22} a={animated} seed={0} />
          <FlagString x1={900} y1={pagodaY - 53} x2={1500} y2={stupaY - 60} sag={18} count={22} a={animated} seed={2} />
          <FlagString x1={300} y1={stupaY - 60} x2={252} y2={stupaY} sag={3} count={5} a={animated} seed={1} />
          <FlagString x1={300} y1={stupaY - 60} x2={348} y2={stupaY} sag={3} count={5} a={animated} seed={3} />
        </>
      ))}
      <div className="ns-ground" />
      {layer("ns-l-grass", 36, () => (
        <g className="ns-tufts">
          {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M${i * 30 + ((i * 17) % 13)},${HEIGHT - 8} l2,-5 l1.5,5 l2,-6 l1.5,6`} />)}
        </g>
      ))}
      <div className="ns-trek" style={{ left: "52%" }}><svg width="60" height="60" viewBox="-30 -50 60 60" overflow="visible"><Trekker a={animated} scale={1.15} phase={0} /></svg></div>
      <div className="ns-trek" style={{ left: "calc(52% + 30px)" }}><svg width="60" height="60" viewBox="-30 -50 60 60" overflow="visible"><Trekker a={animated} scale={1.05} phase={0.35} /></svg></div>
      <div className="ns-trek" style={{ left: "calc(52% + 58px)" }}><svg width="60" height="60" viewBox="-30 -50 60 60" overflow="visible"><Trekker a={animated} scale={1.1} phase={0.7} /></svg></div>
      <div className="ns-fauna" style={{ "--dur": "62s", "--delay": "-8s" } as React.CSSProperties}><svg width="64" height="50" viewBox="-32 -40 64 50" overflow="visible"><Yak a={animated} /></svg></div>
      <div className="ns-fauna" style={{ "--dur": "74s", "--delay": "-40s" } as React.CSSProperties}><svg width="64" height="50" viewBox="-32 -40 64 50" overflow="visible"><Rhino a={animated} phase={0.8} /></svg></div>
      <div className="ns-fauna" style={{ "--dur": "88s", "--delay": "-26s" } as React.CSSProperties}><svg width="64" height="50" viewBox="-32 -40 64 50" overflow="visible"><Elephant a={animated} phase={1.3} /></svg></div>
    </div>
  )
}
