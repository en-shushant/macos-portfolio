// Wind chimes for the prayer flags. Built from plain Web Audio tones, so there are no audio files to load.
// Browsers keep audio silent until the visitor has clicked, tapped or pressed a key once, so hovering alone stays quiet until then.

const KEY = "chimes"
const NOTES = [1046.5, 1174.7, 1318.5, 1568.0, 1760.0, 2093.0] // C D E G A C: a pentatonic scale, so any order sounds sweet

let ctx: AudioContext | null = null
let master: GainNode | null = null
let last = 0
let voices = 0

export const chimesOn = () => {
  try { return localStorage.getItem(KEY) !== "off" } catch { return true }
}
export const setChimesOn = (on: boolean) => {
  try { localStorage.setItem(KEY, on ? "on" : "off") } catch { /* private mode */ }
}

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.16
    master.connect(ctx.destination)
  }
  return ctx
}

function ring(pan: number) {
  const c = audio()
  if (!c || !master || c.state !== "running" || voices > 10) return
  const t = c.currentTime
  const f = NOTES[Math.floor(Math.random() * NOTES.length)] * (Math.random() < 0.25 ? 0.5 : 1)
  const out = c.createGain()
  const p = c.createStereoPanner ? c.createStereoPanner() : null
  if (p) { p.pan.value = Math.max(-0.8, Math.min(0.8, pan)); out.connect(p); p.connect(master) } else out.connect(master)
  const len = 1.6 + Math.random() * 1.4
  out.gain.setValueAtTime(0.0001, t)
  out.gain.exponentialRampToValueAtTime(0.9, t + 0.006)
  out.gain.exponentialRampToValueAtTime(0.0001, t + len)
  // a struck metal tube: the note itself plus a quieter, inharmonic partial that dies faster
  for (const [mult, vol, dur] of [[1, 1, len], [2.76, 0.28, len * 0.45], [5.4, 0.08, len * 0.2]] as const) {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = "sine"
    o.frequency.value = f * mult
    g.gain.value = vol
    o.connect(g); g.connect(out)
    o.start(t); o.stop(t + dur + 0.05)
  }
  voices++
  setTimeout(() => { voices-- }, len * 1000)
}

// Call once. Returns a cleanup function.
export function installChimes(): () => void {
  const unlock = () => { audio()?.resume() }
  const over = (e: PointerEvent) => {
    if (e.pointerType === "touch" || !chimesOn()) return
    const el = (e.target as Element | null)?.closest?.(".flags i")
    if (!el || (e.relatedTarget as Element | null)?.closest?.(".flags i") === el) return
    const now = performance.now()
    if (now - last < 110) return
    last = now
    ring((e.clientX / window.innerWidth) * 2 - 1)
  }
  window.addEventListener("pointerdown", unlock, { passive: true })
  window.addEventListener("keydown", unlock)
  document.addEventListener("pointerover", over, { passive: true })
  return () => {
    window.removeEventListener("pointerdown", unlock)
    window.removeEventListener("keydown", unlock)
    document.removeEventListener("pointerover", over)
  }
}
