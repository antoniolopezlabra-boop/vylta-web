/* Partículas de RectorIA: galaxia, ciudad, escuela y futuros. Es una impresión visual, no muestra datos. */
(function () {
"use strict";
function dice(seed) { let n = seed; return () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; }; }
function build(count, parts, random) {
    const out = new Float32Array(count * 4), all = parts.reduce((sum, part) => sum + part.weight, 0), order = [];
    parts.forEach((part, i) => { for (let k = Math.round(part.weight / all * count); k > 0; k--)
        order.push(i); });
    while (order.length < count)
        order.push(0);
    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
    }
    for (let i = 0; i < count; i++)
        out.set(parts[order[i]].at(), i * 4);
    return out;
}
function whirl(count) {
    const r = dice(7), near = () => (r() + r() + r() - 1.5) / 1.5;
    return build(count, [
        { weight: 70, at: () => { const d = 0.42 + 1.25 * r() ** 1.7, arm = Math.floor(r() * 3) * Math.PI * 2 / 3, a = arm + d * 3.4 + near() * 0.85; return [Math.cos(a) * d, near() * 0.05 * (0.4 + d), Math.sin(a) * d, d < 0.55 ? 0.9 : r() * 0.25]; } },
        { weight: 13, at: () => { const a = r() * Math.PI * 2, d = 0.4 + near() * 0.03; return [Math.cos(a) * d, near() * 0.015, Math.sin(a) * d, 1]; } },
        { weight: 8, at: () => { const a = r() * Math.PI * 2, d = 0.06 * r(), y = (r() - 0.5) * 2 * 0.95; return [Math.cos(a) * d * (0.3 + Math.abs(y)), y, Math.sin(a) * d * (0.3 + Math.abs(y)), 0.7]; } },
    ], r);
}
function city(count) {
    const r = dice(11), places = Array.from({ length: 90 }, (_, i) => { const d = 0.3 + 1.2 * Math.sqrt(i / 90), a = i * 2.39996 + r() * 0.5; return { x: Math.cos(a) * d, z: Math.sin(a) * d, h: 0.1 + 0.9 * r() ** 2.4 }; }), ring = (d) => ({ weight: 7 * d, at: () => { const a = r() * Math.PI * 2; return [Math.cos(a) * d, -0.42, Math.sin(a) * d, 0]; } });
    const sum = places.reduce((all, item) => all + 0.25 + item.h, 0) || 1;
    return build(count, [ring(0.5), ring(1), ring(1.5),
        ...places.map((p) => ({ weight: 70 * (0.25 + p.h) / sum, at: () => { const up = r() < 0.16 ? 1 : r(), a = r() * 7, d = 0.012 + (up === 1 ? 0.012 : 0); return [p.x + Math.cos(a) * d, -0.42 + up * p.h * 0.5, p.z + Math.sin(a) * d, up === 1 ? 0.55 : 0]; } })),
        { weight: 9, at: () => { const y = r(), a = r() * 7, d = 0.022 + 0.05 * (1 - y) ** 4; return [Math.cos(a) * d, -0.42 + y * 0.95, Math.sin(a) * d, 1]; } },
        { weight: 4, at: () => { const a = r() * Math.PI * 2, d = 0.15; return [Math.cos(a) * d, -0.42, Math.sin(a) * d, 1]; } }], r);
}
function school(count) {
    const r = dice(23), jitter = () => (r() - 0.5) * 0.006, parts = [];
    const line = (a, b, gold = 0.1, dense = 1) => parts.push({ weight: Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 10 * dense, at: () => { const t = r(); return [a[0] + (b[0] - a[0]) * t + jitter(), a[1] + (b[1] - a[1]) * t + jitter(), a[2] + (b[2] - a[2]) * t + jitter(), gold]; } });
    const face = (o, u, v, weight, gold = 0) => parts.push({ weight, at: () => { const s = r(), t = r(); return [o[0] + u[0] * s + v[0] * t, o[1] + u[1] * s + v[1] * t, o[2] + u[2] * s + v[2] * t, gold]; } });
    const box = (x0, x1, y0, y1, z0, z1, gold = 0.1) => { for (const y of [y0, y1]) {
        line([x0, y, z0], [x1, y, z0], gold);
        line([x0, y, z1], [x1, y, z1], gold);
        line([x0, y, z0], [x0, y, z1], gold);
        line([x1, y, z0], [x1, y, z1], gold);
    } for (const x of [x0, x1])
        for (const z of [z0, z1])
            line([x, y0, z], [x, y1, z], gold); };
    const F = -0.5;
    for (let i = 0; i < 3; i++)
        box(-0.42 - i * 0.05, 0.42 + i * 0.05, F + 0.1 - i * 0.05, F + 0.15 - i * 0.05, 0.42, 0.56 + i * 0.07, 0.3);
    box(-0.4, 0.4, F + 0.15, 0.28, -0.4, 0.4);
    box(-1.25, -0.4, F, 0.1, -0.32, 0.26);
    box(0.4, 1.25, F, 0.1, -0.32, 0.26);
    for (const side of [-1, 1]) {
        line([side * 0.48, 0.28, 0.46], [0, 0.56, 0.46], 0.9, 2.2);
        line([side * 0.48, 0.28, -0.4], [0, 0.56, -0.4], 0.3);
    }
    line([-0.48, 0.28, 0.46], [0.48, 0.28, 0.46], 0.9, 2.2);
    line([0, 0.56, 0.46], [0, 0.56, -0.4], 0.5);
    for (let i = 0; i < 6; i++) {
        const x = -0.36 + i * 0.144;
        for (const d of [-0.017, 0.017])
            line([x + d, F + 0.15, 0.46], [x + d, 0.28, 0.46], 0.35, 1.5);
    }
    parts.push({ weight: 5, at: () => { const a = r() * 7; return [Math.cos(a) * 0.075, 0.4 + Math.sin(a) * 0.075, 0.47, 1]; } });
    for (const side of [-1, 1])
        for (let i = 0; i < 4; i++)
            for (let j = 0; j < 2; j++) {
                const x = side * (0.5 + i * 0.19), y = F + 0.1 + j * 0.25;
                face([x, y, 0.27], [side * 0.11, 0, 0], [0, 0.15, 0], 2.6, (i * 3 + j * 5 + (side > 0 ? 1 : 0)) % 4 === 0 ? 0.25 : 0.95);
            }
    face([-1.25, 0.1, -0.32], [0.85, 0, 0], [0, 0, 0.58], 5);
    face([0.4, 0.1, -0.32], [0.85, 0, 0], [0, 0, 0.58], 5);
    line([0, 0.56, 0.1], [0, 0.95, 0.1], 0.4, 1.4);
    face([0, 0.78, 0.1], [0.26, -0.02, 0.03], [0, 0.16, 0], 7, 1);
    parts.push({ weight: 34, at: () => { const a = r() * Math.PI * 2, d = 0.4 + 1.35 * Math.sqrt(r()); return [Math.cos(a) * d, F - 0.02, Math.sin(a) * d * 0.72, 0]; } });
    return build(count, parts, r);
}
function futures(count) {
    const r = dice(31), ends = [[0.62, 0.1, 1], [0.34, -0.5, 0.1], [0.05, 0.42, 0.05], [-0.22, -0.18, 0.05], [-0.5, 0.3, 0]], ease = (t) => t * t * (3 - 2 * t), past = (t) => -0.12 + 0.13 * Math.sin(t * 7.5) * (1 - t * 0.4);
    const fork = past(1);
    return build(count, [
        { weight: 24, at: () => { const t = r(), a = r() * 7, d = 0.026 * Math.sqrt(r()); return [-1.7 + t * 1.45, past(t) + Math.cos(a) * d, Math.sin(a) * d, 0.12]; } },
        ...ends.map(([y, z, gold], i) => ({ weight: i ? 10 : 24, at: () => { const t = r() ** 0.85, a = r() * 7, d = (i ? 0.012 : 0.024) * Math.sqrt(r()) * (1 + t); return [-0.25 + t * 1.9, fork + (y - fork) * ease(t) + Math.cos(a) * d, z * ease(t) + Math.sin(a) * d, gold]; } })),
        ...ends.map(([y, z, gold], i) => ({ weight: i ? 2.2 : 7, at: () => { const u = r() * 2 - 1, a = r() * 7, d = i ? 0.045 : 0.085, q = Math.sqrt(1 - u * u); return [1.65 + Math.cos(a) * q * d, y + u * d, z + Math.sin(a) * q * d, gold]; } })),
        { weight: 16, at: () => { const across = r() < 0.5, k = Math.floor(r() * (across ? 7 : 13)); return across ? [-1.8 + r() * 3.6, -0.72, -0.75 + k * 0.25, 0] : [-1.8 + k * 0.3, -0.72, -0.75 + r() * 1.5, 0]; } },
    ], r);
}
"use strict";
const STAGES = [{ name: 'Reúne', tilt: 0.55, swirl: 1, wave: 0, zoom: 0.92, lift: 0.04 }, { name: 'Ubica', tilt: 0.62, swirl: 0, wave: 0, zoom: 0.76, lift: 0.2 }, { name: 'Entiende', tilt: 0.22, swirl: 0, wave: 0, zoom: 0.98, lift: -0.13 }, { name: 'Anticipa', tilt: 0.16, swirl: 0, wave: 1, zoom: 0.9, lift: 0.02 }];
const HOLD = 7, CHANGE = 2.9, STREAMS = 340, TRAIL = 16;
const VIEW = `precision highp float;
uniform float time, aspect, unit, tilt, turn, zoom; uniform vec2 centre;
vec4 seen(vec3 p, out float near) { float c = cos(turn), s = sin(turn); p.xz = mat2(c, s, -s, c) * p.xz; c = cos(tilt); s = sin(tilt); p.yz = mat2(c, s, -s, c) * p.yz; near = 3.4 / (3.4 - p.z); return vec4(p.x * near * zoom / aspect + centre.x, p.y * near * zoom + centre.y, 0., 1.); }`;
const MATTER = `${VIEW}
attribute vec4 from, to; attribute vec2 seed; uniform float step_; uniform vec2 swirl, wave, glow; varying vec4 ink;
vec3 alive(vec3 p, float whirl, float flow) { float r = length(p.xz) + .15, a = whirl * time * .42 / r; p.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xz; p.y += flow * sin(p.x * 3.2 - time * 1.7) * .035; return p; }
void main() {
  float m = clamp(step_ * 1.7 - seed.x * .7, 0., 1.); m = m * m * (3. - 2. * m); float loose = sin(m * 3.14159);
  vec3 p = mix(alive(from.xyz, swirl.x, wave.x), alive(to.xyz, swirl.y, wave.y), m);
  float a = loose * (1.2 + seed.y * 2.); p.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xz;
  p += loose * .34 * vec3(sin(p.y * 4. + seed.x * 6.3 + time), sin(p.z * 4. + seed.y * 6.3 + time * .8), sin(p.x * 4. + seed.x * 9. - time)) ;
  p += .006 * sin(time * 2. + seed.x * 40. + vec3(0., 2., 4.));
  float near; gl_Position = seen(p, near); float gold = mix(from.w, to.w, m), blink = .72 + .28 * sin(time * (1. + seed.y * 2.5) + seed.x * 60.);
  gl_PointSize = unit * near * near * (.8 + seed.y * .8 + gold * .5) * glow.x;
  vec3 cold = mix(vec3(.30, .52, 1.), mix(vec3(.25, .85, .80), vec3(.66, .55, 1.), step(.5, seed.y)), step(.62, seed.x));
  ink = vec4(mix(cold, vec3(1., .80, .42), gold), glow.y * blink * smoothstep(.55, 1.35, near));
}`;
const ARRIVAL = `${VIEW}
attribute vec4 seed; attribute float tail; uniform vec2 glow; varying vec4 ink;
void main() {
  float life = fract(seed.x + time * (.07 + seed.y * .09)), t = life - tail * .011 * (.4 + life), far = 1. - t, d = .25 + 3.9 * far * far, a = seed.z * 6.2832 + (1. - far) * (1.1 + seed.w * 1.6);
  vec3 p = vec3(cos(a) * d, (seed.w - .5) * 2.3 * far + .12 * sin(t * 9. + seed.x * 20.), sin(a) * d * .75);
  float near; gl_Position = seen(p, near); gl_PointSize = unit * near * (1.7 - tail * .075) * glow.x;
  float shine = smoothstep(0., .16, t) * smoothstep(1., .86, t) * (1. - tail / 16.); vec3 cold = mix(vec3(.45, .66, 1.), vec3(.32, .92, .84), step(.6, seed.y));
  ink = vec4(mix(cold, vec3(1., .82, .48), step(.82, seed.w)), glow.y * shine * .85);
}`;
const LIGHT = 'precision mediump float; varying vec4 ink; void main() { float d = length(gl_PointCoord - .5) * 2.; float a = exp(-d * d * 3.2) * step(d, 1.); gl_FragColor = vec4(ink.rgb * ink.a * a, ink.a * a); }';
function engine(canvas) {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, failIfMajorPerformanceCaveat: true });
    if (!gl)
        return null;
    const program = (vertex) => {
        const made = gl.createProgram();
        for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, LIGHT]]) {
            const part = gl.createShader(type);
            gl.shaderSource(part, text);
            gl.compileShader(part);
            gl.attachShader(made, part);
        }
        gl.linkProgram(made);
        return gl.getProgramParameter(made, gl.LINK_STATUS) ? made : null;
    };
    const matter = program(MATTER), arrival = program(ARRIVAL);
    if (!matter || !arrival)
        return null;
    let count = canvas.clientWidth < 480 ? 8000 : 16000, finest = 1.75;
    const buffer = (data) => { const made = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, made); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return made; };
    const figures = [whirl(count), city(count), school(count), futures(count)].map(buffer), seeds = buffer(Float32Array.from({ length: count * 2 }, () => Math.random()));
    const lines = new Float32Array(STREAMS * TRAIL * 5);
    for (let i = 0; i < STREAMS; i++) {
        const own = [Math.random(), Math.random(), Math.random(), Math.random()];
        for (let k = 0; k < TRAIL; k++)
            lines.set([...own, k], (i * TRAIL + k) * 5);
    }
    const streams = buffer(lines), feed = (made, name, from, size, stride = 0, offset = 0) => { const at = gl.getAttribLocation(made, name); gl.bindBuffer(gl.ARRAY_BUFFER, from); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, offset); };
    let ratio = 1, W = 1, H = 1, lean = 0;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
    return {
        size() { ratio = Math.min(finest, devicePixelRatio || 1); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio); gl.viewport(0, 0, canvas.width, canvas.height); },
        ease() { count = Math.round(count / 2); finest = 1; this.size(); },
        draw(clock, pointer) {
            const whole = Math.floor(clock / HOLD), inside = clock - whole * HOLD, next = whole % STAGES.length, last = whole ? (whole - 1) % STAGES.length : next, step = whole ? Math.min(1, inside / CHANGE) : 1, soft = step * step * (3 - 2 * step), a = STAGES[last], b = STAGES[next], wide = true, zoom = Math.min(0.94, W / H * 0.62);
            lean += (pointer - lean) * 0.04;
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            for (const made of [arrival, matter]) {
                gl.useProgram(made);
                const set = (name, ...v) => { const at = gl.getUniformLocation(made, name); if (v.length === 1)
                    gl.uniform1f(at, v[0]);
                else
                    gl.uniform2f(at, v[0], v[1]); };
                set('time', clock);
                set('aspect', W / H);
                set('tilt', a.tilt + (b.tilt - a.tilt) * soft);
                set('turn', Math.sin(clock * 0.23) * 0.42 + lean * 0.35);
                set('zoom', zoom * (a.zoom + (b.zoom - a.zoom) * soft));
                set('centre', 0, +(canvas.dataset.y || 0) + (a.lift + (b.lift - a.lift) * soft) * zoom);
                if (made === arrival) {
                    feed(made, 'seed', streams, 4, 20);
                    feed(made, 'tail', streams, 1, 20, 16);
                }
                else {
                    feed(made, 'from', figures[last], 4);
                    feed(made, 'to', figures[next], 4);
                    feed(made, 'seed', seeds, 2);
                    set('step_', step);
                    set('swirl', a.swirl, b.swirl);
                    set('wave', a.wave, b.wave);
                }
                for (const [size, power] of [[4.2, 0.022], [0.8, wide ? 0.6 : 0.42]]) {
                    set('unit', H * ratio * zoom * (wide ? 0.0072 : 0.0098));
                    set('glow', size, power);
                    gl.drawArrays(gl.POINTS, 0, made === arrival ? STREAMS * TRAIL : count);
                }
            }
            return next;
        },
        end() { for (const item of [...figures, seeds, streams])
            gl.deleteBuffer(item); gl.deleteProgram(matter); gl.deleteProgram(arrival); },
    };
}

for (const canvas of document.querySelectorAll('[data-galaxia]')) {
  const scene = engine(canvas); if (!scene) continue;
  canvas.parentNode.classList.add('viva');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame = 0, seen = false, last = 0, clock = 0, pointer = 0, slow = 0;
  const loop = now => { if (now - last > 34 && ++slow === 40) scene.ease(); clock += Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; scene.draw(clock, pointer); frame = requestAnimationFrame(loop) };
  const run = () => { cancelAnimationFrame(frame); if (seen && !document.hidden && !still) { last = performance.now(); frame = requestAnimationFrame(loop) } };
  new ResizeObserver(() => { scene.size(); scene.draw(clock, pointer) }).observe(canvas);
  new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; run() }).observe(canvas);
  document.addEventListener('visibilitychange', run);
  addEventListener('pointermove', e => { const b = canvas.getBoundingClientRect(); pointer = Math.max(-1, Math.min(1, (e.clientX - b.left) / b.width * 2 - 1)) }, { passive: true });
}
})();
