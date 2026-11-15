import { useEffect, useRef } from 'react'
import { gsap, reducedMotion } from '../lib/motion'

/* A field of contour lines, like a topographic map of sound pressure.
   The terrain drifts, rises under the pointer, and takes its two colours
   from the current theme. Raw WebGL2, one triangle, no libraries. */

const VERT = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`

const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uMs;
uniform float uIntro;
uniform float uScroll;
uniform vec3 uBg;
uniform vec3 uInk;

float h(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float n(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * n(p);
    p = p * 2.03 + vec2(17.1, 9.7);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes.y;
  float t = uTime * 0.04;
  vec2 q = vec2(fbm(uv * 1.3 + vec2(0.0, t)), fbm(uv * 1.3 + vec2(5.2, 1.3) - t));
  float f = fbm(uv * 1.5 + 2.4 * q + vec2(0.0, uScroll * 0.0005));

  vec2 m = uMouse * vec2(uRes.x / uRes.y, 1.0);
  float d = distance(uv, m);
  float pull = exp(-d * d * 9.0);
  f += uMs * 0.55 * pull;
  f += uMs * 0.035 * sin(d * 46.0 - uTime * 3.2) * exp(-d * 2.6);

  float L = f * 17.0;
  float fw = max(fwidth(L), 1e-4);
  float idx = floor(L + 0.5);
  float pd = abs(L - idx) / fw;
  float major = 1.0 - step(0.5, abs(mod(idx, 4.0)));
  float th = mix(0.55, 1.35, major) + uMs * 1.3 * pull;
  float line = 1.0 - smoothstep(th - 0.6, th + 0.6, pd);

  float a = line * mix(0.34, 0.78, major) * uIntro;
  a *= mix(1.0, 0.24, smoothstep(0.3, 0.95, 1.0 - gl_FragCoord.y / uRes.y));
  o = vec4(mix(uBg, uInk, a), 1.0);
}`

function compile(gl, type, src) {
  const s = gl.createShader(type)
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn(gl.getShaderInfoLog(s))
    return null
  }
  return s
}

/* Resolve a CSS custom property to 0..1 rgb. */
function readColor(host, name) {
  const t = document.createElement('i')
  t.style.cssText = `position:absolute;visibility:hidden;color:var(${name})`
  host.appendChild(t)
  const c = getComputedStyle(t).color
  host.removeChild(t)
  const m = c.match(/[\d.]+/g) || [0, 0, 0]
  return [m[0] / 255, m[1] / 255, m[2] / 255]
}

export default function Field({ pointer, theme }) {
  const canvas = useRef(null)
  const colors = useRef({ bg: [0.9, 0.92, 1], ink: [0.1, 0.15, 0.94], tbg: null, tink: null })
  const themeRef = useRef(theme)

  /* Theme change: pick new target colours, the loop fades toward them. */
  useEffect(() => {
    themeRef.current = theme
    const cv = canvas.current
    if (!cv) return
    const host = cv.parentElement
    const id = requestAnimationFrame(() => {
      colors.current.tbg = readColor(host, '--bg')
      colors.current.tink = readColor(host, '--ink')
      if (!colors.current.bg || colors.current.first !== true) {
        colors.current.bg = colors.current.tbg
        colors.current.ink = colors.current.tink
        colors.current.first = true
      }
    })
    return () => cancelAnimationFrame(id)
  }, [theme])

  useEffect(() => {
    const cv = canvas.current
    if (!cv) return
    const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!gl) {
      cv.parentElement.classList.add('no-gl')
      return
    }
    const vs = compile(gl, gl.VERTEX_SHADER, VERT)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
    if (!vs || !fs) {
      cv.parentElement.classList.add('no-gl')
      return
    }
    const prog = gl.createProgram()
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const U = {}
    ;['uRes', 'uTime', 'uMouse', 'uMs', 'uIntro', 'uScroll', 'uBg', 'uInk'].forEach((k) => {
      U[k] = gl.getUniformLocation(prog, k)
    })

    const still = reducedMotion()
    let w = 0
    let h = 0
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1)
      const r = cv.getBoundingClientRect()
      w = Math.max(2, Math.round(r.width * dpr))
      h = Math.max(2, Math.round(r.height * dpr))
      if (cv.width !== w || cv.height !== h) {
        cv.width = w
        cv.height = h
      }
      gl.viewport(0, 0, w, h)
    }
    resize()
    const ro = new ResizeObserver(() => {
      resize()
      if (still) draw(0)
    })
    ro.observe(cv)

    const state = { mx: 0.5, my: 0.5, ms: 0, intro: still ? 1 : 0, t: still ? 30 : 0 }
    let visible = true
    let last = performance.now()

    function draw(dt) {
      const c = colors.current
      if (c.tbg) {
        const k = still ? 1 : Math.min(1, dt * 10)
        for (let i = 0; i < 3; i++) {
          c.bg[i] += (c.tbg[i] - c.bg[i]) * k
          c.ink[i] += (c.tink[i] - c.ink[i]) * k
        }
      }
      gl.uniform2f(U.uRes, w, h)
      gl.uniform1f(U.uTime, state.t)
      gl.uniform2f(U.uMouse, state.mx, state.my)
      gl.uniform1f(U.uMs, state.ms)
      gl.uniform1f(U.uIntro, state.intro)
      gl.uniform1f(U.uScroll, window.scrollY)
      gl.uniform3f(U.uBg, c.bg[0], c.bg[1], c.bg[2])
      /* contour lines are drawn at 42% of the full contrast, so the
         background stays quiet behind the text */
      gl.uniform3f(U.uInk, c.bg[0] + (c.ink[0] - c.bg[0]) * 0.42, c.bg[1] + (c.ink[1] - c.bg[1]) * 0.42, c.bg[2] + (c.ink[2] - c.bg[2]) * 0.42)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(cv)

    /* The page fades between colour worlds, so follow the live values a few
       times a second instead of reading them once. The field is drawn at
       about 30 frames a second, which is plenty for slow contours. */
    let lastRead = 0
    const tick = () => {
      const now = performance.now()
      if (now - last < 32) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!visible || document.hidden) return
      if (now - lastRead > 120) {
        lastRead = now
        colors.current.tbg = readColor(cv.parentElement, '--bg')
        colors.current.tink = readColor(cv.parentElement, '--ink')
      }
      state.t += dt
      state.intro = Math.min(1, state.intro + dt / 2.2)
      const p = pointer.current
      const idle = now - p.moved > 2200
      const target = p.active && !idle ? 1 : 0
      state.ms += (target - state.ms) * Math.min(1, dt * 3)
      const r = cv.getBoundingClientRect()
      const tx = (p.x - r.left) / r.width
      const ty = 1 - (p.y - r.top) / r.height
      state.mx += (tx - state.mx) * Math.min(1, dt * 7)
      state.my += (ty - state.my) * Math.min(1, dt * 7)
      draw(dt)
    }

    if (still) draw(0)
    else gsap.ticker.add(tick)

    return () => {
      gsap.ticker.remove(tick)
      ro.disconnect()
      io.disconnect()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [pointer])

  return <canvas ref={canvas} className="field" aria-hidden="true" />
}
