// Small macOS-style interface sounds, synthesised with Web Audio (no audio files). Off switch is remembered.
export type Sfx = "tink" | "pop" | "close" | "spot" | "toggle" | "glass"

const KEY = "sfx"
let ctx: AudioContext | null = null

export const sfxOn = () => { try { return localStorage.getItem(KEY) !== "off" } catch { return true } }
export const setSfxOn = (on: boolean) => { try { localStorage.setItem(KEY, on ? "on" : "off") } catch {} }

function tone(c: AudioContext, t0: number, f0: number, f1: number, dur: number, vol: number, type: OscillatorType = "sine") {
  const o = c.createOscillator(), g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(f0, t0)
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.006)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(g).connect(c.destination)
  o.start(t0); o.stop(t0 + dur + 0.02)
}

export function sfx(name: Sfx) {
  if (typeof window === "undefined" || !sfxOn()) return
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  try {
    ctx = ctx ?? new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    if (ctx.state === "suspended") void ctx.resume()
    const t = ctx.currentTime + 0.005
    switch (name) {
      case "tink": tone(ctx, t, 1900, 1700, 0.07, 0.09); break
      case "pop": tone(ctx, t, 380, 820, 0.1, 0.14, "triangle"); tone(ctx, t, 760, 1640, 0.06, 0.03); break
      case "close": tone(ctx, t, 760, 300, 0.11, 0.12, "triangle"); break
      case "spot": tone(ctx, t, 988, 988, 0.12, 0.08); tone(ctx, t + 0.05, 1480, 1480, 0.16, 0.07); break
      case "toggle": tone(ctx, t, 1250, 1250, 0.06, 0.08); tone(ctx, t + 0.06, 1760, 1760, 0.09, 0.08); break
      case "glass": tone(ctx, t, 1568, 1568, 0.45, 0.09); tone(ctx, t, 2349, 2349, 0.35, 0.04); break
    }
  } catch {}
}
