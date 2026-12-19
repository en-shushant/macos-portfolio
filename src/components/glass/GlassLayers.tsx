'use client'

import { useEffect, useRef } from "react"
import { GlassLayer } from "./engine"
import { startElastic } from "./elastic"

// Two canvases: "under" sits beneath windows (widgets), "over" sits above them but beneath the dock and popovers.
// Adds .glx to the desktop root once both are running, so the CSS fallback glass steps aside.
export default function GlassLayers({ src, onReady }: { src: string; onReady: (on: boolean) => void }) {
  const under = useRef<HTMLCanvasElement>(null)
  const over = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let layers: GlassLayer[] = []
    let stopElastic = () => {}
    let dead = false
    const img = new Image()
    img.onload = () => {
      if (dead || !under.current || !over.current) return
      try {
        const lost = () => { layers.forEach((l) => l.dispose()); layers = []; stopElastic(); onReady(false) }
        const a = new GlassLayer(under.current, img, { selector: '[data-glass="under"]', alpha: 0.97 })
        const b = new GlassLayer(over.current, img, { selector: '[data-glass="over"]', alpha: 0.9 })
        a.onLost = lost; b.onLost = lost
        layers = [a, b]
        stopElastic = startElastic("[data-glass]")
        onReady(true)
      } catch { onReady(false) }
    }
    img.onerror = () => onReady(false)
    img.src = src
    return () => { dead = true; stopElastic(); layers.forEach((l) => l.dispose()); onReady(false) }
  }, [src, onReady])

  return (
    <>
      <canvas ref={under} className="glx-canvas glx-under" aria-hidden="true" />
      <canvas ref={over} className="glx-canvas glx-over" aria-hidden="true" />
    </>
  )
}
