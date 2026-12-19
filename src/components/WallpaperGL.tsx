'use client'

import { useEffect, useRef } from "react"

// Full-screen Three.js wallpaper: layered Himalayan ridges with parallax, drifting cloud banks, sun/moon and stars.
// Day and night are one uniform (uNight) that eases toward the site theme, so switching theme is a smooth dawn/dusk
// instead of a hard swap. The SVG wallpaper underneath stays as the fallback (no WebGL, reduced motion on load).

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uTime, uNight, uAspect;
uniform vec2 uMouse;

float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){ float v = 0.0, a = 0.5; for(int i=0;i<5;i++){ v += a*noise(p); p = p*2.03 + 7.1; a *= 0.5; } return v; }
// peaky ridge profile: sharp tops, wide valleys
float ridge(float x, float seed){
  float n = fbm(vec2(x, seed));
  float r = 1.0 - abs(2.0*n - 1.0);
  return mix(n, r*r, 0.65);
}

void main(){
  vec2 uv = vUv;
  vec2 p = vec2(uv.x*uAspect, uv.y);
  float night = uNight;

  // sky
  vec3 dTop = vec3(0.30, 0.52, 0.90), dHor = vec3(0.97, 0.84, 0.68);
  vec3 nTop = vec3(0.02, 0.04, 0.13), nHor = vec3(0.29, 0.19, 0.40);
  vec3 top = mix(dTop, nTop, night), hor = mix(dHor, nHor, night);
  float g = smoothstep(0.25, 0.95, uv.y);
  vec3 col = mix(hor, top, pow(g, 0.8));

  // stars
  vec2 sp = p*vec2(60.0, 60.0);
  vec2 sid = floor(sp); float sr = hash(sid);
  float star = step(0.985, sr) * smoothstep(0.35, 0.0, length(fract(sp)-0.5)*1.4) * (0.6 + 0.4*sin(uTime*1.6 + sr*40.0));
  col += vec3(star) * night * smoothstep(0.45, 0.9, uv.y);

  // sun / moon with glow
  vec2 sc = vec2(uAspect*0.74 + uMouse.x*0.012, 0.56 + uMouse.y*0.008);
  float d = length(p - sc);
  vec3 sunC = mix(vec3(1.0, 0.93, 0.70), vec3(0.80, 0.82, 1.0), night);
  col += sunC * (0.30 * exp(-d*5.5)) * mix(0.9, 0.5, night);
  col = mix(col, sunC, smoothstep(0.075, 0.068, d) * mix(0.95, 0.9, night));

  // cloud banks
  float cy = smoothstep(0.38, 0.62, uv.y) * smoothstep(0.98, 0.7, uv.y);
  float cl = fbm(vec2(p.x*1.4 - uTime*0.012 + uMouse.x*0.05, p.y*5.0));
  cl = smoothstep(0.50, 0.78, cl) * cy;
  col = mix(col, mix(vec3(1.0), vec3(0.45, 0.46, 0.75), night), cl*0.5);

  // ridges, far to near
  vec3 far = mix(vec3(0.60, 0.70, 0.90), vec3(0.16, 0.21, 0.44), night);
  vec3 mid = mix(vec3(0.42, 0.53, 0.77), vec3(0.11, 0.15, 0.35), night);
  vec3 nea = mix(vec3(0.21, 0.32, 0.50), vec3(0.055, 0.08, 0.21), night);
  vec3 snow = mix(vec3(1.0), vec3(0.68, 0.74, 0.97), night*0.75);

  // far
  float x1 = p.x*0.9 + uTime*0.0016 + uMouse.x*0.05;
  float h1 = 0.40 + 0.30*ridge(x1, 3.0);
  // Machhapuchhre, the fishtail: two summits split by a notch
  float fdx = p.x - (uAspect*0.30 - uMouse.x*0.03);
  float fish = max(0.80 - 2.4*abs(fdx - 0.034), 0.80 - 2.4*abs(fdx + 0.034)) - 0.05*smoothstep(0.03, 0.0, abs(fdx));
  float fw = smoothstep(-0.03, 0.12, fish - h1);
  h1 = max(h1, fish);
  if (uv.y < h1){
    vec3 c = far;
    float depth = h1 - uv.y;
    float cap = smoothstep(0.50, 0.58, h1) * smoothstep(mix(0.085, 0.17, fw) + 0.05*noise(vec2(x1*18.0, 2.0)), 0.0, depth);
    c = mix(c, snow, cap);
    c = mix(c, hor, 0.28*smoothstep(0.0, 0.35, depth));
    col = c;
  }
  // mid
  float x2 = p.x*1.6 + 11.0 + uTime*0.0035 + uMouse.x*0.11;
  float h2 = 0.26 + 0.17*ridge(x2, 8.0);
  if (uv.y < h2){
    float depth = h2 - uv.y;
    vec3 c = mid;
    c = mix(c, hor, 0.16*smoothstep(0.0, 0.2, depth));
    col = c;
  }
  // near
  float x3 = p.x*2.4 + 23.0 + uMouse.x*0.2;
  float h3 = 0.12 + 0.09*ridge(x3, 15.0);
  if (uv.y < h3){
    float tr = step(0.5, fract((uv.y + 0.004*sin(x3*6.0))*46.0));
    vec3 field = mix(vec3(0.20, 0.42, 0.30), vec3(0.07, 0.12, 0.17), night);
    col = mix(nea, field, 0.38*tr*smoothstep(0.0, 0.02, h3 - uv.y)) * (0.92 + 0.16*noise(vec2(x3*14.0, uv.y*30.0)));
  }

  // Boudhanath stupa and a Newari pagoda sit on the near ridge; prayer flags run between them
  float par = uMouse.x*0.2/2.4;
  float sx0 = uAspect*0.30, ox0 = uAspect*0.64;
  float sx = sx0 - par, ox = ox0 - par;
  float sb = 0.12 + 0.09*ridge(sx0*2.4 + 23.0, 15.0) - 0.004;
  float ob = 0.12 + 0.09*ridge(ox0*2.4 + 23.0, 15.0) - 0.004;
  float sc2 = 0.085;
  // stupa (local units: x across, y up from the ridge)
  vec2 q = vec2((p.x - sx)/sc2, (uv.y - sb)/sc2);
  vec3 lit = mix(vec3(1.0, 0.97, 0.88), vec3(0.45, 0.47, 0.70), night);
  float dome = step(length(vec2(q.x, q.y*1.05)), 0.78) * step(0.0, q.y);
  float plinth = step(abs(q.x), 1.0 - 0.18*floor(q.y*4.0)) * step(0.0, q.y) * step(q.y, 0.12) ;
  float harm = step(abs(q.x), 0.2) * step(0.74, q.y) * step(q.y, 0.98);
  float spire = step(abs(q.x), 0.15 - 0.1*(q.y - 0.98)) * step(0.98, q.y) * step(q.y, 1.55);
  float tip = step(length(vec2(q.x, q.y - 1.62)), 0.08);
  float eyes = step(abs(abs(q.x) - 0.08), 0.03) * step(abs(q.y - 0.86), 0.03);
  vec3 gold = mix(vec3(1.0, 0.76, 0.2), vec3(0.8, 0.6, 0.25), night);
  col = mix(col, lit, max(dome, plinth));
  col = mix(col, gold, max(harm, max(spire, tip)));
  col = mix(col, vec3(0.1, 0.1, 0.25), eyes*harm);
  // pagoda
  vec2 w = vec2((p.x - ox)/sc2, (uv.y - ob)/sc2);
  vec3 wood = mix(vec3(0.42, 0.16, 0.12), vec3(0.12, 0.07, 0.15), night);
  vec3 roofc = mix(vec3(0.78, 0.28, 0.16), vec3(0.22, 0.10, 0.22), night);
  float pg = 0.0, rf = 0.0;
  for (int k = 0; k < 3; k++){
    float fk = float(k);
    float y0 = 0.12 + fk*0.46;
    pg += step(abs(w.x), 0.42 - 0.07*fk) * step(y0, w.y) * step(w.y, y0 + 0.3);
    float rw = 0.92 - 0.14*fk;
    float rv = w.y - (y0 + 0.3);
    rf += step(0.0, rv) * step(rv, 0.15) * step(abs(w.x), rw - rv*1.6);
  }
  pg += step(abs(w.x), 0.5) * step(0.0, w.y) * step(w.y, 0.12);
  float fin = step(abs(w.x), 0.02) * step(1.5, w.y) * step(w.y, 1.75);
  col = mix(col, wood, clamp(pg, 0.0, 1.0));
  col = mix(col, roofc, clamp(rf, 0.0, 1.0));
  col = mix(col, gold, fin);
  // prayer-flag strings: stupa tip -> pagoda finial, and stupa tip -> left edge
  float y1s = sb + sc2*1.62, y2s = ob + sc2*1.72;
  for (int s2 = 0; s2 < 2; s2++){
    float xa = sx, ya = y1s, xb = s2 == 0 ? ox : -0.1, yb = s2 == 0 ? y2s : sb + 0.30;
    float t = (p.x - xa)/(xb - xa);
    if (t > 0.0 && t < 1.0){
      float ly = mix(ya, yb, t) - 0.07*4.0*t*(1.0 - t);
      col = mix(col, vec3(0.1, 0.12, 0.25), step(abs(uv.y - ly), 0.0009));
      float n = s2 == 0 ? 16.0 : 8.0;
      float cell = floor(t*n), fx = fract(t*n);
      float wave = sin(uTime*2.2 + cell*1.7)*0.0028;
      float inFlag = step(0.14, fx) * step(fx, 0.86) * step(uv.y, ly - 0.001) * step(ly - 0.026 + wave*fx, uv.y);
      float ci = mod(cell, 5.0);
      vec3 fc = ci < 1.0 ? vec3(0.11, 0.17, 0.62) : ci < 2.0 ? vec3(1.0) : ci < 3.0 ? vec3(0.85, 0.14, 0.12) : ci < 4.0 ? vec3(0.07, 0.42, 0.22) : vec3(0.98, 0.70, 0.10);
      col = mix(col, fc*mix(1.0, 0.55, night), inFlag);
    }
  }

  // soft vignette keeps the menu bar and dock readable
  col *= 1.0 - 0.18*pow(abs(uv.y - 0.5)*2.0, 3.0);
  gl_FragColor = vec4(col, 1.0);
}`

export default function WallpaperGL() {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let disposed = false
    let cleanup = () => {}

    ;(async () => {
      let THREE: typeof import("three")
      try { THREE = await import("three") } catch { return }
      if (disposed) return
      const canvas = document.createElement("canvas")
      canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .8s ease"
      let renderer: InstanceType<typeof THREE.WebGLRenderer>
      try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "low-power" }) } catch { return }
      if (disposed) { renderer.dispose(); return }
      host.appendChild(canvas)

      const scene = new THREE.Scene()
      const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
      const uni = {
        uTime: { value: 0 },
        uNight: { value: document.documentElement.dataset.theme === "dark" ? 1 : 0 },
        uAspect: { value: 1 },
        uMouse: { value: new THREE.Vector2(0, 0) },
      }
      const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: uni, depthTest: false, depthWrite: false })
      const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)
      quad.frustumCulled = false
      scene.add(quad)

      const motion = document.documentElement.classList.contains("motion-ok")
      let target = uni.uNight.value
      const mo = new MutationObserver(() => { target = document.documentElement.dataset.theme === "dark" ? 1 : 0 })
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })

      const mouse = new THREE.Vector2(0, 0)
      const onMove = (e: PointerEvent) => { mouse.set((e.clientX / innerWidth - 0.5) * 2, -(e.clientY / innerHeight - 0.5) * 2) }
      window.addEventListener("pointermove", onMove, { passive: true })

      const resize = () => {
        const w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5))
        renderer.setSize(w, h, false)
        uni.uAspect.value = w / h
      }
      resize()
      window.addEventListener("resize", resize)

      let raf = 0, last = performance.now(), visible = true
      const io = new IntersectionObserver((e) => { visible = e[0]?.isIntersecting ?? true })
      io.observe(host)
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame)
        if (disposed || !visible || document.hidden) { last = now; return }
        const dt = Math.min(0.05, (now - last) / 1000)
        last = now
        if (motion) uni.uTime.value += dt
        // dawn/dusk: ease toward the theme (about 1.2 s)
        uni.uNight.value += (target - uni.uNight.value) * (1 - Math.exp(-dt * 3.2))
        if (Math.abs(target - uni.uNight.value) < 0.001) uni.uNight.value = target
        if (motion) uni.uMouse.value.lerp(mouse, 1 - Math.exp(-dt * 2.5))
        renderer.render(scene, cam)
      }
      raf = requestAnimationFrame(frame)
      requestAnimationFrame(() => requestAnimationFrame(() => { canvas.style.opacity = "1" }))

      cleanup = () => {
        cancelAnimationFrame(raf)
        mo.disconnect(); io.disconnect()
        window.removeEventListener("pointermove", onMove)
        window.removeEventListener("resize", resize)
        quad.geometry.dispose(); mat.dispose(); renderer.dispose(); canvas.remove()
      }
    })()

    return () => { disposed = true; cleanup() }
  }, [])

  return <div ref={hostRef} className="mac-wall-gl" aria-hidden="true" />
}
