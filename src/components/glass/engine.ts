// A small WebGL2 "liquid glass" renderer (written for this site, no libraries).
// One full-viewport canvas draws every registered glass surface (rounded rectangles taken from the DOM):
//  - the wallpaper photo is the backdrop texture, sampled through a rim lens (edges pull the picture inward, with slight colour dispersion)
//  - the interior is the same picture, softly blurred (mip-map sampling), tinted by theme
//  - specular light travels along the rim following the pointer, plus a fixed top-edge glint
// Rendering is on demand: a frame is drawn only when a rect, the pointer light or the theme changed.

const VERT = `#version 300 es
void main(){ vec2 p = vec2(float((gl_VertexID<<1)&2), float(gl_VertexID&2)); gl_Position = vec4(p*2.0-1.0, 0.0, 1.0); }`

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uImg, uView, uLight;
uniform float uDpr, uNight, uAlpha;
uniform int uCount;
uniform vec4 uRect[8];
uniform float uRad[8];
out vec4 o;

vec2 imgUV(vec2 p){
  vec2 c = vec2(uView.x*.5, 0.);
  p = (p - c)/1.06 + c;
  float s = max(uView.x/uImg.x, uView.y/uImg.y);
  vec2 size = uImg*s;
  return (p - vec2((uView.x - size.x)*.5, 0.))/size;
}
float sdRR(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q,0.)) + min(max(q.x,q.y),0.) - r; }

void main(){
  vec2 p = gl_FragCoord.xy / uDpr; p.y = uView.y - p.y;
  vec4 acc = vec4(0.);
  for (int i = 0; i < 8; i++){
    if (i >= uCount) break;
    vec4 r = uRect[i];
    vec2 hb = r.zw*.5, c = r.xy + hb, q = p - c;
    float rad = min(uRad[i], min(hb.x, hb.y));
    float d = sdRR(q, hb, rad);
    if (d > 0.75) continue;
    float depth = max(-d, 0.);
    float bez = max(6., min(20., min(r.z, r.w)*.38));
    float t = clamp(1. - depth/bez, 0., 1.);
    float bend = t*t*(3. - 2.*t);
    vec2 n = normalize(vec2(
      sdRR(q + vec2(1.,0.), hb, rad) - sdRR(q - vec2(1.,0.), hb, rad),
      sdRR(q + vec2(0.,1.), hb, rad) - sdRR(q - vec2(0.,1.), hb, rad)) + 1e-5);
    float k = bend * 22.;
    float lodR = mix(2.3, 0.9, bend);
    vec3 base = vec3(
      textureLod(uTex, imgUV(p - n*k*0.975), lodR).r,
      textureLod(uTex, imgUV(p - n*k),      lodR).g,
      textureLod(uTex, imgUV(p - n*k*1.025), lodR).b);
    float lum = dot(base, vec3(.299, .587, .114));
    base = mix(vec3(lum), base, 1.45);
    vec3 tint = mix(vec3(1.0), vec3(.07, .09, .17), uNight);
    float amt = mix(.30, .34, uNight) + .10*smoothstep(.2, .7, lum)*(1.-uNight);
    vec3 col = mix(base, tint, amt);
    // light
    vec2 L = normalize(uLight - c + 1e-4);
    float thin = smoothstep(3.2, 0., depth);
    float s1 = pow(clamp(dot(n, L), 0., 1.), 3.);
    float s2 = pow(clamp(dot(n, -L), 0., 1.), 3.)*.35;
    float top = smoothstep(2., 0., depth)*clamp(-n.y, 0., 1.)*.55;
    float spec = (s1 + s2)*(thin*.16 + bend*.02) + top*.18;
    col += vec3(spec);
    col += vec3(.0)*bend;                 // soft inner glow on the bevel
    float a = clamp(.5 - d, 0., 1.)*uAlpha;
    acc = vec4(col*a, a) + acc*(1. - a);
  }
  o = acc;
}`

export type GlassOpts = { selector: string; alpha: number }

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!
  gl.shaderSource(s, src); gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader")
  return s
}

export class GlassLayer {
  private gl: WebGL2RenderingContext
  private prog: WebGLProgram
  private tex: WebGLTexture
  private u: Record<string, WebGLUniformLocation | null> = {}
  private raf = 0
  private sig = ""
  private dirty = true
  private night = 0
  private nightTarget = 0
  private light = { x: innerWidth / 2, y: 0 }
  private dead = false
  private last = performance.now()
  private cleanups: (() => void)[] = []
  onLost?: () => void

  constructor(private canvas: HTMLCanvasElement, private img: HTMLImageElement, private o: GlassOpts) {
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" })
    if (!gl) throw new Error("no webgl2")
    this.gl = gl
    const prog = gl.createProgram()!
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || "link")
    this.prog = prog
    for (const n of ["uTex", "uImg", "uView", "uLight", "uDpr", "uNight", "uAlpha", "uCount", "uRect", "uRad"]) this.u[n] = gl.getUniformLocation(prog, n)
    this.tex = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, this.tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    const mark = () => { this.dirty = true; this.kick() }
    const move = (e: PointerEvent) => { this.light = { x: e.clientX, y: e.clientY }; mark() }
    const lost = (e: Event) => { e.preventDefault(); this.dispose(); this.onLost?.() }
    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("resize", mark)
    canvas.addEventListener("webglcontextlost", lost)
    const mo = new MutationObserver((m) => { if (m.some((x) => x.type === "childList" || x.attributeName === "class" || x.attributeName === "data-theme")) mark() })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })
    mo.observe(document.body, { childList: true, subtree: true })
    this.cleanups.push(() => { window.removeEventListener("pointermove", move); window.removeEventListener("resize", mark); canvas.removeEventListener("webglcontextlost", lost); mo.disconnect() })
    this.nightTarget = this.night = document.documentElement.dataset.theme === "dark" ? 1 : 0
    // elements animate (dock scale, window drags, popover pop-in), so poll rects while anything is moving
    this.kick()
  }

  private rects() {
    const out: { x: number; y: number; w: number; h: number; r: number }[] = []
    document.querySelectorAll<HTMLElement>(this.o.selector).forEach((el) => {
      const b = el.getBoundingClientRect()
      if (b.width < 4 || b.height < 4) return
      const cs = getComputedStyle(el)
      if (cs.visibility === "hidden" || cs.display === "none") return
      let { left, width } = b
      if (el.classList.contains("mac-dock")) { const gx = parseFloat(el.style.getPropertyValue("--gx")) || 1; const cx = left + width / 2; width *= gx; left = cx - width / 2 }
      const r = parseFloat(cs.borderTopLeftRadius) || 16
      out.push({ x: left, y: b.top, w: width, h: b.height, r })
    })
    return out.slice(0, 8)
  }

  kick() { if (!this.raf && !this.dead) this.raf = requestAnimationFrame(this.frame) }

  private frame = (now: number) => {
    this.raf = 0
    if (this.dead) return
    const dt = Math.min(.05, (now - this.last) / 1000); this.last = now
    const night = document.documentElement.dataset.theme === "dark" ? 1 : 0
    this.nightTarget = night
    if (this.night !== night) { this.night += (night - this.night) * (1 - Math.exp(-dt * 3.2)); if (Math.abs(night - this.night) < .002) this.night = night; this.dirty = true }
    const rects = this.rects()
    const sig = rects.map((r) => [r.x, r.y, r.w, r.h, r.r].map((n) => Math.round(n * 10)).join(",")).join("|")
    if (sig !== this.sig) { this.sig = sig; this.dirty = true }
    if (this.dirty) { this.draw(rects); this.dirty = false }
    // keep polling cheaply while the page may still be animating; the draw above is skipped when nothing changed
    if (!document.hidden) this.raf = requestAnimationFrame(this.frame)
  }

  private draw(rects: { x: number; y: number; w: number; h: number; r: number }[]) {
    const { gl, canvas } = this
    const dpr = Math.min(devicePixelRatio || 1, 2)
    const W = innerWidth, H = innerHeight
    const pw = Math.round(W * dpr), ph = Math.round(H * dpr)
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph }
    gl.viewport(0, 0, pw, ph)
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    if (!rects.length) return
    gl.useProgram(this.prog)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex)
    gl.uniform1i(this.u.uTex, 0)
    gl.uniform2f(this.u.uImg, this.img.naturalWidth, this.img.naturalHeight)
    gl.uniform2f(this.u.uView, W, H)
    gl.uniform2f(this.u.uLight, this.light.x, this.light.y)
    gl.uniform1f(this.u.uDpr, pw / W)
    gl.uniform1f(this.u.uNight, this.night)
    gl.uniform1f(this.u.uAlpha, this.o.alpha)
    gl.uniform1i(this.u.uCount, rects.length)
    const rr = new Float32Array(32), rad = new Float32Array(8)
    rects.forEach((r, i) => { rr.set([r.x, r.y, r.w, r.h], i * 4); rad[i] = r.r })
    gl.uniform4fv(this.u.uRect, rr); gl.uniform1fv(this.u.uRad, rad)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  dispose() {
    this.dead = true
    if (this.raf) cancelAnimationFrame(this.raf)
    this.cleanups.forEach((f) => f())
    try { this.gl.deleteTexture(this.tex); this.gl.deleteProgram(this.prog) } catch {}
  }
}
