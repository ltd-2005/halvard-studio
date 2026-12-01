import { gsap } from '../lib/motion';
import { prefersReduced, lowPower } from '../lib/env';

/*
  Hero: the finished villa sits on top of its chalk drawing. A wet blot follows the pointer and
  dissolves the photograph to show the drawing underneath; the blot spreads, wobbles and dries
  out behind the pointer like water on paper.

  Two passes on WebGL2:
  1. mask: a low-resolution texture that holds "wetness". Each frame it diffuses a little,
     drifts along a noise field, dries out, and gets a new splat along the pointer's path.
  2. composite: the photo and the drawing, mixed by a noisy threshold of the mask, with a darker
     wet rim, a soft highlight and a little refraction at the edge of the blot.
*/

const VERT = `#version 300 es
in vec2 p; out vec2 uv;
void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const NOISE = `
vec3 hash3(vec2 p) { vec3 q = vec3(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)), dot(p, vec2(419.2, 371.9))); return fract(sin(q) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash3(i).x, b = hash3(i + vec2(1, 0)).x, c = hash3(i + vec2(0, 1)).x, d = hash3(i + vec2(1, 1)).x;
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
`;

const SIM = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D prev; uniform vec2 texel; uniform float aspect, time, dry;
uniform vec2 a, b; uniform float radius, amount;
${NOISE}
float seg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0); return length(pa - ba * h); }
void main() {
  // drift along a slow noise field so the trail wanders like water finding the grain of the paper
  vec2 q = uv * vec2(aspect, 1.0) * 3.0;
  vec2 flow = vec2(fbm(q + time * 0.07) - 0.5, fbm(q + 17.3 - time * 0.05) - 0.5) * texel * 1.6;
  flow.y -= texel.y * 0.18; // a hint of gravity
  vec2 s = uv - flow;
  float c = texture(prev, s).r;
  float n = texture(prev, s + vec2(0.0, texel.y)).r + texture(prev, s - vec2(0.0, texel.y)).r
          + texture(prev, s + vec2(texel.x, 0.0)).r + texture(prev, s - vec2(texel.x, 0.0)).r;
  float m = mix(c, n * 0.25, 0.42);              // spreading
  m = max(m * dry - 0.0035, 0.0);                // drying out
  vec2 pa = vec2(uv.x * aspect, uv.y);
  float d = seg(pa, vec2(a.x * aspect, a.y), vec2(b.x * aspect, b.y));
  float r = radius * (0.84 + 0.32 * fbm(pa * 4.0 + time * 0.35));
  m += smoothstep(r, r * 0.15, d) * amount;
  o = vec4(clamp(m, 0.0, 1.0), 0.0, 0.0, 1.0);
}`;

const COMP = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D photo, chalk, mask; uniform vec2 texel; uniform float aspect, imgAspect, time, reveal, all;
${NOISE}
vec2 cover(vec2 u) {
  vec2 s = aspect > imgAspect ? vec2(1.0, imgAspect / aspect) : vec2(aspect / imgAspect, 1.0);
  return (u - 0.5) * s + vec2(0.5, 0.5);
}
void main() {
  float m = texture(mask, uv).r;
  float mx = texture(mask, uv + vec2(texel.x, 0.0)).r - texture(mask, uv - vec2(texel.x, 0.0)).r;
  float my = texture(mask, uv + vec2(0.0, texel.y)).r - texture(mask, uv - vec2(0.0, texel.y)).r;
  vec2 grad = vec2(mx, my);
  vec2 pa = vec2(uv.x * aspect, uv.y);
  float grain = fbm(pa * 9.0 + time * 0.03) - 0.5;

  // intro: the drawing dissolves into the building in blots
  float intro = smoothstep(reveal - 0.12, reveal + 0.12, fbm(pa * 2.6 + 3.1) * 0.9 + 0.05);
  float w = max(m, max(1.0 - intro, all));
  float t = w + grain * 0.2;
  float v = smoothstep(0.34, 0.5, t);
  float rim = smoothstep(0.27, 0.36, t) - v;      // wet edge on the photo side

  vec2 bend = grad * 0.035 * (rim + v * 0.25);
  vec2 cu = cover(uv);
  vec3 ph = texture(photo, cu + bend).rgb;
  vec3 ch = texture(chalk, cu - bend * 0.6).rgb;

  ph *= 1.0 - rim * 0.16;                        // the paper darkens where it is wet
  vec3 col = mix(ph, ch, v);
  vec3 nrm = normalize(vec3(-grad * 14.0, 1.0));
  float spec = pow(max(dot(nrm, normalize(vec3(-0.4, 0.6, 0.7))), 0.0), 18.0);
  col += spec * (rim + v * 0.15) * 0.22;
  o = vec4(col, 1.0);
}`;

function shader(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
  return s;
}
function program(gl: WebGL2RenderingContext, frag: string) {
  const p = gl.createProgram()!;
  gl.attachShader(p, shader(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, shader(gl, gl.FRAGMENT_SHADER, frag));
  gl.bindAttribLocation(p, 0, 'p');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
  const u: Record<string, WebGLUniformLocation | null> = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i)!.name; u[name] = gl.getUniformLocation(p, name); }
  return { p, u };
}
function texFrom(gl: WebGL2RenderingContext, img: HTMLImageElement) {
  const t = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
function target(gl: WebGL2RenderingContext, w: number, h: number) {
  const t = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fb = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  return { t, fb };
}

export interface Blueprint {
  /** Plays the intro: the drawing dissolves into the photograph. */
  intro(duration?: number): gsap.core.Tween | null;
  /** Shows the whole drawing (true) or the photograph (false). */
  showDrawing(on: boolean): void;
  destroy(): void;
}

/** Mounts the effect on a hero stage that holds .hero-photo, .hero-chalk and canvas.hero-gl. */
export function blueprint(stage: HTMLElement): Blueprint {
  const photo = stage.querySelector('.hero-photo') as HTMLImageElement;
  const chalkImg = stage.querySelector('.hero-chalk') as HTMLImageElement;
  const canvas = stage.querySelector('canvas') as HTMLCanvasElement;
  const state = { reveal: 1.25, all: 0 };

  // Fallback: no WebGL2 or reduced motion. The drawing crossfades in when asked.
  const fallback = (): Blueprint => {
    canvas.remove();
    stage.classList.add('is-static');
    return {
      intro: () => null,
      showDrawing: (on) => stage.classList.toggle('show-drawing', on),
      destroy: () => {},
    };
  };
  if (prefersReduced()) return fallback();
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
  if (!gl) return fallback();

  let sim: ReturnType<typeof program>, comp: ReturnType<typeof program>;
  try { sim = program(gl, SIM); comp = program(gl, COMP); } catch { return fallback(); }

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  let W = 0, H = 0, SW = 0, SH = 0;
  let ping: ReturnType<typeof target>, pong: ReturnType<typeof target>;
  let tPhoto: WebGLTexture | null = null, tChalk: WebGLTexture | null = null, imgAspect = 16 / 9;

  const resize = () => {
    const r = stage.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, lowPower ? 1.25 : 1.75);
    W = Math.max(2, Math.round(r.width * dpr)); H = Math.max(2, Math.round(r.height * dpr));
    canvas.width = W; canvas.height = H;
    const q = lowPower ? 4 : 3, sw = Math.max(64, Math.round(r.width / q)), sh = Math.max(64, Math.round(r.height / q));
    if (sw !== SW || sh !== SH) {
      SW = sw; SH = sh;
      if (ping) { gl.deleteTexture(ping.t); gl.deleteFramebuffer(ping.fb); gl.deleteTexture(pong.t); gl.deleteFramebuffer(pong.fb); }
      ping = target(gl, SW, SH); pong = target(gl, SW, SH);
    }
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(stage);

  const load = (img: HTMLImageElement) => (img.complete && img.naturalWidth ? Promise.resolve() : img.decode().catch(() => new Promise<void>((res) => img.addEventListener('load', () => res(), { once: true }))));
  let ready = false;
  Promise.all([load(photo), load(chalkImg)]).then(() => {
    if (!gl || gl.isContextLost()) return;
    tPhoto = texFrom(gl, photo); tChalk = texFrom(gl, chalkImg);
    imgAspect = photo.naturalWidth / photo.naturalHeight;
    ready = true;
    stage.classList.add('gl-ready');
  });

  // Pointer, in 0..1 with y up. The splat runs from where the pointer was last frame to where it is now.
  const ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, px: 0.5, py: 0.5, speed: 0, active: false, last: -1e9 };
  const setPtr = (cx: number, cy: number) => {
    const r = stage.getBoundingClientRect();
    ptr.tx = (cx - r.left) / r.width; ptr.ty = 1 - (cy - r.top) / r.height;
    const now = performance.now();
    if (!ptr.active || now - ptr.last > 3500) { ptr.x = ptr.px = ptr.tx; ptr.y = ptr.py = ptr.ty; }
    ptr.active = true; ptr.last = now;
  };
  const onMove = (e: PointerEvent) => setPtr(e.clientX, e.clientY);
  const onTouch = (e: TouchEvent) => { const t = e.touches[0]; if (t) setPtr(t.clientX, t.clientY); };
  const onLeave = () => { ptr.active = false; };
  stage.addEventListener('pointermove', onMove, { passive: true });
  stage.addEventListener('pointerdown', onMove, { passive: true });
  stage.addEventListener('pointerleave', onLeave);
  stage.addEventListener('touchmove', onTouch, { passive: true });
  stage.addEventListener('touchstart', onTouch, { passive: true });

  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(stage);

  const start = performance.now();
  let raf = 0, alive = true, prevNow = performance.now();
  const frame = (now: number) => {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (!visible || !ready || document.hidden) return;
    const time = (now - start) / 1000;
    const dt = Math.min((now - prevNow) / 1000, 0.05); prevNow = now;

    // With nobody touching it, a slow ghost path wanders across the house as a hint.
    const idle = now - ptr.last > 3500;
    // The blot trails the real pointer on a soft spring, so its path comes out as smooth curves.
    if (!idle) { const k = 1 - Math.pow(0.74, dt * 60); ptr.x += (ptr.tx - ptr.x) * k; ptr.y += (ptr.ty - ptr.y) * k; }
    let ax = ptr.px, ay = ptr.py, bx = ptr.x, by = ptr.y, amount = 0;
    if (idle && state.reveal < 0.05) {
      const g = time * 0.32;
      const gx = 0.5 + 0.32 * Math.sin(g * 1.3) + 0.06 * Math.sin(g * 3.1);
      const gy = 0.48 + 0.24 * Math.sin(g * 0.9 + 1.2);
      ax = ptr.px; ay = ptr.py; bx = gx; by = gy;
      amount = 0.16;
      ptr.x = ptr.tx = gx; ptr.y = ptr.ty = gy;
    } else if (ptr.active || Math.hypot(ptr.tx - ptr.x, ptr.ty - ptr.y) > 0.002) {
      const d = Math.hypot((bx - ax) * (W / H), by - ay);
      ptr.speed += (Math.min(d * 40, 1) - ptr.speed) * 0.2;
      amount = 0.14 + ptr.speed * 0.45;
    }
    ptr.px = ptr.x; ptr.py = ptr.y;

    // 1. mask
    gl.viewport(0, 0, SW, SH);
    gl.bindFramebuffer(gl.FRAMEBUFFER, pong.fb);
    gl.useProgram(sim.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ping.t);
    gl.uniform1i(sim.u.prev, 0);
    gl.uniform2f(sim.u.texel, 1 / SW, 1 / SH);
    gl.uniform1f(sim.u.aspect, W / H);
    gl.uniform1f(sim.u.time, time);
    gl.uniform1f(sim.u.dry, 0.982);
    gl.uniform2f(sim.u.a, ax, ay);
    gl.uniform2f(sim.u.b, bx, by);
    gl.uniform1f(sim.u.radius, 0.128 + ptr.speed * 0.05);
    gl.uniform1f(sim.u.amount, amount);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    [ping, pong] = [pong, ping];

    // 2. composite
    gl.viewport(0, 0, W, H);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(comp.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tPhoto);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tChalk);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, ping.t);
    gl.uniform1i(comp.u.photo, 0); gl.uniform1i(comp.u.chalk, 1); gl.uniform1i(comp.u.mask, 2);
    gl.uniform2f(comp.u.texel, 1 / SW, 1 / SH);
    gl.uniform1f(comp.u.aspect, W / H);
    gl.uniform1f(comp.u.imgAspect, imgAspect);
    gl.uniform1f(comp.u.time, time);
    gl.uniform1f(comp.u.reveal, state.reveal);
    gl.uniform1f(comp.u.all, state.all);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  raf = requestAnimationFrame(frame);

  return {
    intro(duration = 2.6) {
      return gsap.fromTo(state, { reveal: 1.25 }, { reveal: -0.2, duration, ease: 'power2.inOut' });
    },
    showDrawing(on) {
      gsap.to(state, { all: on ? 1 : 0, duration: 1.4, ease: 'power2.inOut' });
    },
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerdown', onMove);
      stage.removeEventListener('pointerleave', onLeave);
      stage.removeEventListener('touchmove', onTouch);
      stage.removeEventListener('touchstart', onTouch);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
