'use client'

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react"

// Prayer flags as real cloth: every flag is a small mesh bent by a wind field in the vertex shader.
// The CSS flags stay in the DOM (invisible once WebGL is running) so the page works without WebGL,
// with reduced motion, and so the hover chimes still have something to listen to.

const W = 40 // flag width, css px
const H = 66 // flag height
const GAP = 6
const PITCH = W + GAP
const LEFT = 6
const ROPE_Y = 7
const SPAN = 6 // flags per rope sag
const SX = 6
const SY = 12
const MANTRA = ["OM", "MANI", "PEY", "MEY", "HUN"]
const GLYPH = ["ཨོཾ", "མ་ཎི", "པད", "མེ", "ཧཱུྃ"]
const BG = ["#1b1b6b", "#ffffff", "#c8211e", "#0e5a2b", "#f3a51d"]
const FG = ["#ffffff", "#2a3fb0", "#2b0b0b", "#ffffff", "#d3231a"]

const ROPE_GLSL = `
uniform float uSpan; uniform float uSag; uniform float uRopeY;
float ropeY(float x) {
  float s = fract((x - ${LEFT.toFixed(1)}) / uSpan);
  return uRopeY + uSag * 4.0 * s * (1.0 - s);
}`

const FLAG_VERT = `
uniform float uTime; uniform float uWind; uniform float uEnergy[128]; uniform vec2 uSize;
attribute vec3 aInfo; // x: v (0 at the rope, 1 at the hem), y: flag index, z: u across the flag
varying vec2 vUv; varying vec3 vWorld; varying float vDesign;
${ROPE_GLSL}
void main() {
  float x = position.x;
  float v = aInfo.x; float fi = aInfo.y; float u = aInfo.z;
  float e = uEnergy[int(fi + 0.5)]; // 0 = calm breeze, 1 = hit by a strong gust; decays slowly on the CPU
  float wind = uWind + e * 1.5;
  float ph = fi * 0.83 + x * 0.05;
  float t = uTime * (1.0 + e * 0.55); // gusts also flutter faster
  float w = sin(t * 3.1 + ph + v * 2.4) * 0.55
          + sin(t * 5.7 + ph * 1.7 + v * 4.3 + u * 2.0) * 0.28
          + sin(t * 1.4 + fi * 0.37) * 0.45;
  float amp = wind * (0.12 + 0.88 * pow(v, 1.25));
  float z = amp * 7.5 * w * (0.8 + 0.4 * u);
  float lean = wind * 3.5 * pow(v, 1.4) * (0.65 + 0.35 * sin(t * 0.9 + fi * 0.5));
  float flutter = wind * 1.2 * v * sin(t * 7.0 + fi + u * 5.0) * u;
  float px = x + lean * 0.7 + z * 0.08;
  float hang = ${H.toFixed(1)} * v;
  float py = ropeY(x) + 1.0 + hang - (z * z) / 90.0 * (0.6 + v) - flutter;
  vWorld = vec3(px - uSize.x * 0.5, uSize.y * 0.5 - py, z);
  vUv = vec2(u, 1.0 - v);
  vDesign = mod(fi, 5.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`

const FLAG_FRAG = `
uniform sampler2D uTex;
varying vec2 vUv; varying vec3 vWorld; varying float vDesign;
void main() {
  vec2 uv = vUv;
  if (!gl_FrontFacing) uv.x = 1.0 - uv.x; // the cloth is printed on both sides
  vec4 c = texture2D(uTex, vec2((floor(vDesign + 0.5) + uv.x) / 5.0, uv.y));
  vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (!gl_FrontFacing) n = -n;
  vec3 L = normalize(vec3(-0.45, 0.55, 0.8));
  float d = max(dot(n, L), 0.0);
  float shade = 0.8 + 0.26 * d;
  gl_FragColor = vec4(c.rgb * min(shade, 1.03), 1.0);
}`

const ROPE_VERT = `
uniform vec2 uSize;
${ROPE_GLSL}
void main() {
  float x = position.x + uSize.x * 0.5;
  float py = ropeY(x) + position.y;
  gl_Position = projectionMatrix * viewMatrix * vec4(position.x, uSize.y * 0.5 - py, 0.0, 1.0);
}`
const ROPE_FRAG = `uniform vec3 uColor; void main() { gl_FragColor = vec4(uColor, 1.0); }`

type Props = { className?: string; style?: CSSProperties; children: ReactNode }

export default function FlagsGL({ className = "flags", style, children }: Props) {
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = box.current
    if (!el) return
    if (!document.documentElement.classList.contains("motion-ok")) return
    let disposed = false
    let cleanup = () => {}

    ;(async () => {
      let THREE: typeof import("three")
      try { THREE = await import("three") } catch { return }
      if (disposed) return

      const canvas = document.createElement("canvas")
      canvas.className = "flags-gl"
      let renderer: InstanceType<typeof THREE.WebGLRenderer>
      try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" }) } catch { return }
      if (disposed) { renderer.dispose(); return }
      renderer.setClearColor(0x000000, 0)
      el.appendChild(canvas)

      // Paint the five cloths (colour, double frame, mantra glyph and its letters) into one atlas
      try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]) } catch { /* ignore */ }
      const sample = el.querySelector("i")
      const glyphFont = (sample?.querySelector("b") && getComputedStyle(sample.querySelector("b")!).fontFamily) || "serif"
      const labelFont = (sample && getComputedStyle(sample).fontFamily) || "sans-serif"
      const S = 4
      const atlas = document.createElement("canvas")
      atlas.width = W * S * 5; atlas.height = H * S
      const g = atlas.getContext("2d")!
      for (let d = 0; d < 5; d++) {
        const ox = d * W * S
        g.fillStyle = BG[d]; g.fillRect(ox, 0, W * S, H * S)
        g.strokeStyle = FG[d]; g.globalAlpha = 0.9
        g.lineWidth = 1.5 * S; g.strokeRect(ox + 3 * S + 0.75 * S, 3 * S + 0.75 * S, (W - 6) * S - 1.5 * S, (H - 6) * S - 1.5 * S)
        g.lineWidth = 1 * S; g.strokeRect(ox + 6.5 * S, 6.5 * S, (W - 13) * S, (H - 13) * S)
        g.globalAlpha = 1
        g.fillStyle = FG[d]; g.textAlign = "center"; g.textBaseline = "middle"
        g.font = `700 ${18 * S}px ${glyphFont}`
        g.fillText(GLYPH[d], ox + (W * S) / 2, 27 * S)
        g.font = `700 ${7.5 * S}px ${labelFont}`
        g.fillText(MANTRA[d], ox + (W * S) / 2, (H - 10) * S)
      }
      const tex = new THREE.CanvasTexture(atlas)
      tex.anisotropy = 4
      tex.generateMipmaps = true
      tex.minFilter = THREE.LinearMipmapLinearFilter

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(24, 1, 1, 4000)
      const uniforms = {
        uTime: { value: 0 }, uWind: { value: 0.5 }, uEnergy: { value: new Float32Array(128) },
        uSize: { value: new THREE.Vector2(1, 1) }, uTex: { value: tex },
        uSpan: { value: SPAN * PITCH }, uSag: { value: 6 }, uRopeY: { value: ROPE_Y },
      }
      const flagMat = new THREE.ShaderMaterial({ uniforms, vertexShader: FLAG_VERT, fragmentShader: FLAG_FRAG, side: THREE.DoubleSide })
      const ropeCol = new THREE.Color("#14213d")
      const ropeMat = new THREE.ShaderMaterial({
        uniforms: { uSize: uniforms.uSize, uSpan: uniforms.uSpan, uSag: uniforms.uSag, uRopeY: uniforms.uRopeY, uColor: { value: ropeCol } },
        vertexShader: ROPE_VERT, fragmentShader: ROPE_FRAG, side: THREE.DoubleSide,
      })
      const readInk = () => { try { ropeCol.set(getComputedStyle(el).getPropertyValue("--ink").trim() || "#14213d") } catch { /* keep */ } }
      readInk()
      const themeObs = new MutationObserver(readInk)
      themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })

      let flagMesh: InstanceType<typeof THREE.Mesh> | null = null
      let ropeMesh: InstanceType<typeof THREE.Mesh> | null = null
      let width = 0, height = 0, count = 0

      const build = (w: number) => {
        if (flagMesh) { flagMesh.geometry.dispose(); scene.remove(flagMesh) }
        if (ropeMesh) { ropeMesh.geometry.dispose(); scene.remove(ropeMesh) }
        const n = Math.min(128, Math.max(1, Math.ceil((w - LEFT) / PITCH))); count = n
        const vx = SX + 1, vy = SY + 1, per = vx * vy
        const pos = new Float32Array(n * per * 3), info = new Float32Array(n * per * 3)
        const idx = new Uint32Array(n * SX * SY * 6)
        let pi = 0, ii = 0
        for (let f = 0; f < n; f++) {
          const base = f * per, left = LEFT + f * PITCH
          for (let j = 0; j < vy; j++) for (let i = 0; i < vx; i++) {
            const u = i / SX, v = j / SY
            pos[(base + j * vx + i) * 3] = left + u * W
            info[(base + j * vx + i) * 3] = v; info[(base + j * vx + i) * 3 +1] = f; info[(base + j * vx + i) * 3 + 2] = u
          }
          for (let j = 0; j < SY; j++) for (let i = 0; i < SX; i++) {
            const a = base + j * vx + i, b = a + 1, c = a + vx, d = c + 1
            idx.set([a, c, b, b, c, d], ii); ii += 6
          }
          pi++
        }
        const geo = new THREE.BufferGeometry()
        geo.setAttribute("position", new THREE.BufferAttribute(pos, 3))
        geo.setAttribute("aInfo", new THREE.BufferAttribute(info, 3))
        geo.setIndex(new THREE.BufferAttribute(idx, 1))
        geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 1e6)
        flagMesh = new THREE.Mesh(geo, flagMat); flagMesh.frustumCulled = false
        scene.add(flagMesh)
        const rope = new THREE.PlaneGeometry(w, 2.2, Math.max(8, Math.ceil(w / 8)), 1)
        // plane is centred on 0; the shader reads x + size/2, so shift y so the strip hangs about the rope line
        rope.translate(0, 0, 0)
        ropeMesh = new THREE.Mesh(rope, ropeMat); ropeMesh.frustumCulled = false
        scene.add(ropeMesh)
      }

      const resize = () => {
        const r = el.getBoundingClientRect()
        const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height))
        if (w === width && h === height) return
        const widthChanged = w !== width
        width = w; height = h
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
        renderer.setSize(w, h, false)
        uniforms.uSize.value.set(w, h)
        // camera distance that maps one world unit to one css pixel at z = 0
        const fov = camera.fov * Math.PI / 180
        camera.position.set(0, 0, h / 2 / Math.tan(fov / 2))
        camera.aspect = w / h; camera.updateProjectionMatrix()
        camera.lookAt(0, 0, 0)
        if (widthChanged || !flagMesh) build(w)
      }
      resize()
      const ro = new ResizeObserver(resize)
      ro.observe(el)

      // Pointer: flags under the cursor catch the wind; their energy then fades slowly back to the breeze
      let mouseX = -999, inside = false, speed = 0, lastX = 0, burst = 0
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect()
        inside = e.clientY >= r.top - 14 && e.clientY <= r.bottom + 14 && e.clientX >= r.left && e.clientX <= r.right
        if (!inside) return
        const x = e.clientX - r.left
        speed = Math.min(1500, Math.abs(x - lastX) * 60 + speed * 0.5); lastX = x; mouseX = x
        if (e.type === "pointerdown" || e.pointerType === "touch") burst = 1
      }
      const leave = () => { inside = false }
      window.addEventListener("pointermove", move, { passive: true })
      window.addEventListener("pointerdown", move, { passive: true })
      document.addEventListener("pointerleave", leave)

      let visible = true, raf = 0, last = 0
      const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) loop(performance.now()) })
      io.observe(el)

      const loop = (now: number) => {
        cancelAnimationFrame(raf)
        if (disposed || !visible || document.hidden) return
        raf = requestAnimationFrame(loop)
        if (now - last < 15) return // about 60 fps at most
        const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now
        const t = now / 1000
        const u = uniforms
        u.uTime.value = t
        // a slow breeze with gusts layered on top; never fully still
        u.uWind.value = 0.5 + 0.25 * Math.sin(t * 0.37) + 0.14 * Math.sin(t * 1.13 + 1.3) + 0.07 * Math.sin(t * 2.9)
        const en = u.uEnergy.value as Float32Array
        const intake = (inside ? 4.5 * (0.45 + Math.min(1, speed / 500)) : 0) + burst * 9
        speed *= 0.92; burst = 0
        for (let i = 0; i < count; i++) {
          const dx = (LEFT + i * PITCH + W / 2 - mouseX) / 130
          const near = inside ? Math.exp(-dx * dx) : 0
          en[i] += (1 - en[i]) * Math.min(1, near * intake * dt)
        }
        // gusts travel along the line and fade over a few seconds, so the flags settle back gently
        const decay = Math.exp(-dt / 3.6), spread = Math.min(1, dt * 2.2)
        let prev = en[0]
        for (let i = 0; i < count; i++) {
          const nb = ((i > 0 ? prev : en[i]) + (i < count - 1 ? en[i + 1] : en[i])) / 2
          prev = en[i]
          en[i] = (en[i] + (nb - en[i]) * spread) * decay
          if (en[i] < 0.002) en[i] = 0
        }
        renderer.render(scene, camera)
      }
      const vis = () => { if (!document.hidden) loop(performance.now()) }
      document.addEventListener("visibilitychange", vis)
      el.classList.add("gl-on")
      loop(performance.now())

      cleanup = () => {
        cancelAnimationFrame(raf)
        ro.disconnect(); io.disconnect(); themeObs.disconnect()
        window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", move)
        document.removeEventListener("pointerleave", leave); document.removeEventListener("visibilitychange", vis)
        el.classList.remove("gl-on")
        flagMesh?.geometry.dispose(); ropeMesh?.geometry.dispose(); flagMat.dispose(); ropeMat.dispose(); tex.dispose()
        renderer.dispose(); canvas.remove()
      }
    })()

    return () => { disposed = true; cleanup() }
  }, [])

  return <div ref={box} className={className} style={style} aria-hidden="true">{children}</div>
}
