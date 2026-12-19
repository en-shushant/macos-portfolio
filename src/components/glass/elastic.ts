// Elastic glass: registered glass surfaces swell under the pointer, lean toward it, and squash a little when pressed.
// A damped spring (slightly underdamped, so it wobbles back) drives translate + scale on the element itself. The WebGL layer
// reads each element's bounding box every frame, so the glass follows the DOM with no extra wiring.

type St = { x: number; y: number; s: number; vx: number; vy: number; vs: number }

export function startElastic(selector: string): () => void {
  if (!document.documentElement.classList.contains("motion-ok")) return () => {}
  const states = new Map<HTMLElement, St>()
  const ptr = { x: -9999, y: -9999, down: false }
  let raf = 0, last = 0

  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } }
  const onMove = (e: PointerEvent) => { if (e.pointerType === "touch") return; ptr.x = e.clientX; ptr.y = e.clientY; kick() }
  const onDown = (e: PointerEvent) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.down = true; kick() }
  const onUp = () => { ptr.down = false; kick() }
  const onLeave = () => { ptr.x = ptr.y = -9999; kick() }

  const K = 190, C = 15 // spring stiffness and damping (damping ratio about 0.54: one soft overshoot)
  function frame(now: number) {
    raf = 0
    const dt = Math.min(0.032, (now - last) / 1000); last = now
    let active = false
    document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      let st = states.get(el)
      if (!st) { st = { x: 0, y: 0, s: 1, vx: 0, vy: 0, vs: 0 }; states.set(el, st) }
      const r = el.getBoundingClientRect()
      if (r.width < 4) return
      const w = r.width / st.s, h = r.height / st.s
      const cx = r.left + r.width / 2 - st.x, cy = r.top + r.height / 2 - st.y
      const inside = Math.abs(ptr.x - cx) <= w / 2 && Math.abs(ptr.y - cy) <= h / 2
      const amp = el.classList.contains("mac-dock") ? 0.35 : 1
      let tx = 0, ty = 0, ts = 1
      if (inside) {
        tx = Math.max(-1, Math.min(1, (ptr.x - cx) / (w / 2))) * 7 * amp
        ty = Math.max(-1, Math.min(1, (ptr.y - cy) / (h / 2))) * 5 * amp
        ts = 1 + (ptr.down ? 0.045 : 0.022) * amp
        if (ptr.down) { tx *= 1.4; ty *= 1.4 }
      }
      st.vx += (K * (tx - st.x) - C * st.vx) * dt; st.x += st.vx * dt
      st.vy += (K * (ty - st.y) - C * st.vy) * dt; st.y += st.vy * dt
      st.vs += (K * (ts - st.s) - C * st.vs) * dt; st.s += st.vs * dt
      const rest = Math.abs(st.x - tx) + Math.abs(st.y - ty) + Math.abs(st.s - ts) * 50 + Math.abs(st.vx) + Math.abs(st.vy) + Math.abs(st.vs) * 50 < 0.02
      if (rest && !inside) { st.x = st.y = 0; st.s = 1; st.vx = st.vy = st.vs = 0; el.style.transform = "" }
      else { el.style.transform = `translate(${st.x.toFixed(2)}px, ${st.y.toFixed(2)}px) scale(${st.s.toFixed(4)})`; active = true }
    })
    if (active) raf = requestAnimationFrame(frame)
  }

  window.addEventListener("pointermove", onMove, { passive: true })
  window.addEventListener("pointerdown", onDown, { passive: true })
  window.addEventListener("pointerup", onUp, { passive: true })
  document.documentElement.addEventListener("pointerleave", onLeave)
  return () => {
    window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerdown", onDown); window.removeEventListener("pointerup", onUp)
    document.documentElement.removeEventListener("pointerleave", onLeave)
    if (raf) cancelAnimationFrame(raf)
    states.forEach((_, el) => { el.style.transform = "" })
  }
}
