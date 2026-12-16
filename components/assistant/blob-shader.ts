/**
 * Blot, drawn entirely on the GPU: a cat made of ink jelly. One ray-marched shape (mochi body, soft
 * ears, paws, a swaying tail) melted together, lit so that thin parts glow like a lava lamp, with
 * ember tabby stripes and a face painted on. No meshes, textures or 3D library.
 */

export const VERTEX = `#version 300 es
void main() {
  // One oversized triangle covers the canvas.
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const FRAGMENT = `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTime;    // body clock, runs faster when Blot is busy
uniform vec2 uLook;     // where the face points, -1..1
uniform float uEnergy;  // 0 calm, 1 wobbling
uniform float uOrbit;   // droplets: 0 absorbed, 1 circling
uniform float uHeat;    // glow of the stripes
uniform float uLid;     // 0 shut, 1 open
uniform float uSmile;   // 0 open eyes, 1 happy arcs
uniform float uTalk;    // how wide the mouth is
uniform float uEars;    // 0 relaxed, 1 pricked up
uniform float uTwitch;  // -1 left ear, 1 right ear, 0 neither
uniform float uKnead;   // how hard the paws are at it
uniform float uPoke;    // squash from a click, springs back to 0
uniform float uDark;    // 1 on the dark theme
uniform float uFine;    // 1 on large canvases: whiskers, toes, bubbles

out vec4 outColor;

#define STEPS 64
const vec3 INK = vec3(0.014, 0.008, 0.015);
const vec3 EMBER = vec3(1.0, 0.150, 0.045);
const vec3 PEACH = vec3(1.0, 0.270, 0.125);
const vec3 HEAD = vec3(0.0, 0.08, 0.03);

mat2 rot(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c, -s, s, c);
}

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

float hash(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

float ellipsoid(vec3 p, vec3 r) {
  float k = length(p / r);
  return k * (k - 1.0) / max(length(p / (r * r)), 1e-4);
}

float capsule(vec3 p, vec3 a, vec3 b, float ra, float rb) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - mix(ra, rb, h);
}

// Into the head's own frame, so ears and face turn together.
vec3 toHead(vec3 p) {
  p -= HEAD;
  p.xz *= rot(-uLook.x * 0.46);
  p.yz *= rot(uLook.y * 0.34);
  return p;
}

// The whole cat, squashed by a poke and breathing.
vec3 settle(vec3 p) {
  float breath = 0.012 * sin(uTime * 1.5);
  float y = p.y + 0.84; // squash towards the floor, not the middle
  y *= 1.0 + uPoke * 0.42 - breath;
  p.xz *= 1.0 - uPoke * 0.16 + breath * 0.7;
  // Jelly: a slow sway that grows towards the top.
  p.x += (0.022 + 0.035 * uEnergy) * sin(uTime * 1.9) * y;
  return vec3(p.x, y - 0.84, p.z);
}

// One rounded drip: how far it hangs at angle a.
float drip(float a, float at, float width, float len) {
  float x = (a - at) / width;
  return len * pow(max(1.0 - x * x, 0.0), 0.75);
}

// Ink poured over the jelly like a glaze, running down in drips that creep a little.
// Positive inside the glaze, in units of height.
float glaze(vec3 p) {
  float a = atan(p.x, p.z + 0.20);
  float creep = 0.018 * sin(uTime * 0.7 + a * 2.0);
  float run = 0.020 * sin(a * 5.0);
  run = -smin(-run, -drip(a, -1.42, 0.20, 0.17), 0.07);
  run = -smin(-run, -drip(a, -0.86, 0.17, 0.27 + creep), 0.07);
  run = -smin(-run, -drip(a, -0.40, 0.12, 0.13), 0.07);
  run = -smin(-run, -drip(a, 0.06, 0.16, 0.20 - creep), 0.07);
  run = -smin(-run, -drip(a, 0.52, 0.13, 0.11), 0.07);
  run = -smin(-run, -drip(a, 0.98, 0.18, 0.29 + creep), 0.07);
  run = -smin(-run, -drip(a, 1.52, 0.20, 0.15), 0.07);
  return p.y + 0.365 + run;
}

float map(vec3 q) {
  vec3 p = settle(q);
  float t = uTime;

  // Mochi: a round head sunk into a wider loaf.
  vec3 h = toHead(p);
  float d = ellipsoid(h, vec3(0.80, 0.66, 0.66));
  d = smin(d, ellipsoid(p - vec3(0.0, -0.50, -0.02), vec3(0.76, 0.40, 0.62)), 0.26);
  d -= 0.020 * smoothstep(-0.02, 0.05, glaze(p)); // the glaze has some thickness
  float ripple = sin(p.x * 6.0 + t * 1.7) * sin(p.y * 7.0 - t * 1.5) * sin(p.z * 6.5 + t * 1.3);
  d -= ripple * 0.016 * (0.35 + uEnergy);

  // Ears: soft cones, flattened front to back. Relaxed they fall outwards.
  float side = h.x < 0.0 ? -1.0 : 1.0;
  float flick = uTwitch * side > 0.5 ? 0.16 * sin(t * 26.0) : 0.0;
  vec3 e = vec3(abs(h.x), h.y, h.z * 1.45);
  vec3 tip = vec3(mix(0.74, 0.58, uEars) + flick, mix(0.66, 0.83, uEars) - abs(flick) * 0.3, -0.04);
  d = smin(d, capsule(e, vec3(0.42, 0.36, 0.0), tip, 0.285, 0.070) * 0.84, 0.13);

  // Front paws, kneading in turn.
  float press = sin(t * 4.2 + (p.x < 0.0 ? 3.14159 : 0.0)) * uKnead;
  d = smin(d, length((vec3(abs(p.x), p.y, p.z) - vec3(0.27, -0.71 + 0.07 * press, 0.60 + 0.03 * press)) * vec3(1.0, 1.12, 0.92)) - 0.155, 0.10);

  // Tail: out from behind, then up into a swaying hook. Only worth measuring on its own side.
  if (p.x > 0.28) {
    vec3 a0 = vec3(0.46, -0.64, -0.34), a1 = vec3(1.30, -0.80, -0.26);
    vec3 a2 = vec3(1.16 + 0.10 * sin(t * 1.3), 0.06, -0.10), a3 = vec3(0.90 + 0.20 * sin(t * 1.3 - 0.9), 0.36, -0.02);
    float tail = 1e3;
    vec3 from = a0;
    for (int i = 1; i <= 10; i++) {
      float k = float(i) / 10.0, j = 1.0 - k;
      vec3 to = a0 * j * j * j + a1 * 3.0 * j * j * k + a2 * 3.0 * j * k * k + a3 * k * k * k;
      tail = min(tail, capsule(p, from, to, 0.135, 0.135) + 0.028 * k);
      from = to;
    }
    d = smin(d, tail, 0.12);
  }

  // It sits: a soft, flat bottom that spreads like a puddle.
  float floorCut = -(p.y + 0.84);
  float m = max(0.10 - abs(d - floorCut), 0.0) / 0.10;
  d = max(d, floorCut) + m * m * 0.025;

  // Two droplets that peel off when it's thinking, and melt back in.
  for (int i = 0; i < 2; i++) {
    float w = float(i);
    float g = t * (1.15 + 0.2 * w) + w * 3.14159;
    vec3 o = vec3(cos(g) * 0.98, 0.42 + 0.22 * sin(g * 1.4 + w), sin(g) * 0.62 - 0.30);
    o = mix(vec3(0.0, -0.1, 0.0), o, uOrbit);
    d = smin(d, length(p - o) - mix(0.10, 0.10 - 0.02 * w, uOrbit), 0.16);
  }
  return d;
}

// The loop (rather than four calls) stops some drivers inlining map() four times.
vec3 normalAt(vec3 p) {
  vec3 n = vec3(0.0);
  for (int i = min(int(uTime), 0); i < 4; i++) {
    vec3 e = 0.5773 * (2.0 * vec3(float(((i + 3) >> 1) & 1), float((i >> 1) & 1), float(i & 1)) - 1.0);
    n += e * map(p + e * 0.003);
  }
  return normalize(n);
}

// A small photo studio: a four-paned window, a soft lamp, and light off the paper below.
vec3 studio(vec3 r) {
  vec3 c = mix(vec3(0.02), vec3(0.20, 0.18, 0.18), smoothstep(-0.1, 1.0, r.y));
  vec3 k = normalize(vec3(-0.55, 0.72, 0.50));
  vec3 kx = normalize(cross(vec3(0.0, 1.0, 0.0), k)), ky = cross(k, kx);
  vec2 w = vec2(dot(r, kx), dot(r, ky)) / max(dot(r, k), 0.05);
  vec2 edge = smoothstep(vec2(0.46, 0.38), vec2(0.40, 0.32), abs(w));
  vec2 bars = smoothstep(vec2(0.012), vec2(0.04), abs(w - vec2(0.04, 0.02)));
  c += edge.x * edge.y * mix(0.25, 1.0, bars.x * bars.y) * step(0.0, dot(r, k)) * vec3(1.0, 0.97, 0.94) * 2.6;
  // A second, small and soft light: wet things have more than one glint.
  c += smoothstep(0.955, 0.985, dot(r, normalize(vec3(0.62, 0.50, 0.60)))) * vec3(1.0, 0.86, 0.78) * 1.1;
  c += smoothstep(0.1, -0.95, r.y) * mix(vec3(0.34, 0.25, 0.20), vec3(0.30, 0.08, 0.04), uDark);
  return c;
}

float fill(float d) {
  float w = max(fwidth(d), 0.0015);
  return 1.0 - smoothstep(-w, w, d);
}

float arc(vec2 p, float r, float thick) {
  return abs(length(p) - r) - thick;
}

void main() {
  vec2 uv = (2.0 * gl_FragCoord.xy - uRes) / min(uRes.x, uRes.y);
  vec3 ro = vec3(0.0, 0.06, 3.5);
  vec3 rd = normalize(vec3(uv * 0.40 - vec2(0.0, 0.012), -1.0));
  float px = 2.0 * 0.40 * 3.5 / min(uRes.x, uRes.y);

  // Skip everything outside the sphere Blot can reach.
  float b = dot(ro, rd);
  float h = b * b - (dot(ro, ro) - 1.50 * 1.50);
  if (h < 0.0) { outColor = vec4(0.0); return; }
  h = sqrt(h);

  float t = -b - h, far = -b + h;
  float nearest = 1e3, tNear = t;
  bool hit = false;
  for (int i = 0; i < STEPS; i++) {
    float d = map(ro + rd * t);
    if (d < nearest) { nearest = d; tNear = t; }
    if (d < 0.0012) { hit = true; break; }
    t += d * 0.78;
    if (t > far) break;
  }

  float alpha = hit ? 1.0 : 1.0 - smoothstep(0.0, px * 1.4, nearest);
  float haze = exp(-max(nearest, 0.0) * 7.0) * (0.10 + 0.14 * uHeat) * uDark;
  if (alpha <= 0.0) {
    haze *= smoothstep(1.4, 1.0, length(uv));
    outColor = vec4(pow(PEACH, vec3(0.4545)) * haze, haze * 0.75);
    return;
  }

  vec3 p = ro + rd * (hit ? t : tNear);
  vec3 n = normalAt(p);
  vec3 s = settle(p);
  vec3 q = toHead(s);
  vec3 light = normalize(vec3(-0.55, 0.72, 0.50));

  // Jelly. Where there's little ink behind the surface, light gets through: ears, paws, tail, edges.
  float behind = clamp(-map(p - n * 0.30) / 0.30, 0.0, 1.0);
  float lit = clamp(-map(p - light * 0.0 - n * 0.14) / 0.14, 0.0, 1.0);
  float thin = 1.0 - 0.62 * behind - 0.38 * lit;
  float ndv = clamp(dot(n, -rd), 0.0, 1.0);
  float wrap = clamp(dot(n, light) * 0.5 + 0.5, 0.0, 1.0);
  float through = clamp(thin * 1.15 + 0.50 * pow(1.0 - ndv, 2.2), 0.0, 1.0);
  // Jelly below, ink glaze on top; both let light through where they're thin.
  float g = glaze(s);
  float ink = smoothstep(-0.012, 0.012, g) * (1.0 - smoothstep(0.86, 0.92, s.x));
  vec3 jelly = PEACH * (0.14 + 0.27 * wrap) + vec3(1.0, 0.34, 0.20) * through * 0.24;
  // A warm tummy, as if it had just eaten a lamp.
  vec3 belly = (s - vec3(0.0, -0.60, 0.60)) * vec3(1.5, 2.2, 1.2);
  jelly += vec3(1.0, 0.25, 0.12) * exp(-dot(belly, belly)) * (0.20 + 0.12 * uHeat);
  vec3 glass = INK * (0.8 + 1.8 * wrap) + PEACH * (0.30 + 0.30 * wrap) * through * through * 0.95;
  vec3 col = mix(jelly, glass, ink);
  // The drips cast a thin shadow on the jelly under them.
  col *= 1.0 - 0.45 * (1.0 - ink) * smoothstep(-0.10, 0.0, g);

  // Bubbles hanging in the jelly, a little below the surface and slowly rising.
  if (uFine > 0.5) {
    vec3 in3 = (s + rd * 0.16) * 6.5 - vec3(0.0, uTime * 0.16, 0.0);
    vec3 cell = floor(in3);
    float r0 = hash(cell);
    vec3 at = fract(in3) - 0.5 - (vec3(hash(cell + 3.1), hash(cell + 7.7), hash(cell + 12.3)) - 0.5) * 0.5;
    float ball = length(at) - (0.06 + 0.12 * r0);
    float bubble = step(0.72, r0) * (1.0 - smoothstep(0.0, 0.05, abs(ball)));
    col += vec3(1.0, 0.55, 0.36) * bubble * 0.22 * (1.0 - ink);
  }

  // Tabby stripes: ember, seen through the ink. Three on the brow, some on the flanks and tail.
  float cheek = abs(q.x);
  float brow = 1e3;
  brow = min(brow, length(vec2(q.x * 1.0, max(abs(q.y - 0.50) - 0.085, 0.0))) - 0.024);
  brow = min(brow, length(vec2(cheek - 0.125 - (q.y - 0.47) * 0.20, max(abs(q.y - 0.475) - 0.06, 0.0))) - 0.021);
  float stripes = (1.0 - smoothstep(0.0, 0.028, brow)) * step(0.0, q.z) * smoothstep(0.62, 0.50, length(vec2(q.x, q.y - 0.42)) + 0.2);
  float flank = abs(fract((s.y + 0.20 * abs(s.x)) * 4.6 + 0.2) - 0.5) * 2.0;
  stripes = max(stripes, (1.0 - smoothstep(0.16, 0.34, flank)) * smoothstep(0.56, 0.74, abs(s.x)) * smoothstep(0.20, 0.0, s.y) * smoothstep(-0.80, -0.62, s.y) * step(s.x, 0.86));
  float ring = abs(fract(s.y * 5.0 + 0.1) - 0.5) * 2.0;
  stripes = max(stripes, (1.0 - smoothstep(0.22, 0.42, ring)) * smoothstep(0.88, 0.94, s.x) * smoothstep(-0.42, -0.30, s.y));
  float run = 0.75 + 0.25 * sin(uTime * 2.0 - s.y * 5.0);
  col += EMBER * stripes * uHeat * run * 0.95;

  // Wet: a hard clear coat over the soft body.
  float fres = 0.045 + 0.955 * pow(1.0 - ndv, 5.0);
  col += studio(reflect(rd, n)) * mix(0.20, 1.0, fres) * 0.85;
  float rim = pow(1.0 - ndv, 3.0);
  col += rim * mix(vec3(0.16, 0.06, 0.04), vec3(0.75, 0.26, 0.15), uDark);

  // Inner ears.
  vec2 ear = vec2(cheek - mix(0.57, 0.51, uEars), q.y - mix(0.52, 0.59, uEars));
  ear *= rot(mix(-0.62, -0.30, uEars));
  float inner = length(vec2(ear.x * 1.75, ear.y * (ear.y > 0.0 ? 0.92 : 1.25))) - 0.155;
  float front = smoothstep(0.02, 0.30, n.z);
  col = mix(col, vec3(1.0, 0.27, 0.18) * (0.36 + 0.42 * wrap), (1.0 - smoothstep(-0.06, 0.015, inner)) * front * 0.92);

  // Toes.
  if (uFine > 0.5 && s.y < -0.56 && s.z > 0.5) {
    float toe = min(abs(abs(abs(s.x) - 0.27) - 0.045) + 0.0, 1.0);
    col *= 1.0 - 0.6 * (1.0 - smoothstep(0.004, 0.013, toe)) * smoothstep(-0.60, -0.66, s.y) * smoothstep(-0.80, -0.74, s.y) * smoothstep(0.66, 0.70, s.z);
  }

  // ---- The face, on the head's own front.
  vec3 dir = normalize(q / vec3(0.80, 0.66, 0.66));
  if (dir.z > 0.0 && q.y > -0.42 && q.y < 0.46) {
    vec2 f = dir.xy;
    vec3 cream = vec3(1.0, 0.80, 0.64);

    // Blush.
    vec2 bl = (vec2(abs(f.x) - 0.590, f.y + 0.275)) * vec2(1.0, 1.55);
    col += vec3(1.0, 0.20, 0.15) * 0.42 * exp(-dot(bl, bl) * 74.0);

    // Eyes: enormous, wide apart, low on the face. That's most of what cute is.
    vec2 e = vec2(abs(f.x) - 0.345, f.y + 0.055);
    float sideSign = f.x < 0.0 ? -1.0 : 1.0;
    float lid = clamp(uLid, 0.0, 1.15);
    float shut = max(step(lid, 0.22), step(0.5, uSmile));
    if (shut > 0.5) {
      vec2 c = uSmile > 0.5 ? vec2(e.x, e.y + 0.070) : vec2(e.x, e.y - 0.080);
      float half0 = uSmile > 0.5 ? -c.y + 0.030 : c.y + 0.030;
      float line = max(arc(c, 0.135, 0.020), half0);
      col = mix(col, cream * 1.15, fill(line));
    } else {
      vec2 r = e / vec2(0.198, 0.224 * min(lid, 1.05));
      float ball = (length(r) - 1.0) * 0.20;
      col = mix(col, vec3(0.006, 0.004, 0.006), fill(ball - 0.016));
      vec2 i = r - vec2(uLook.x * sideSign * 0.10, uLook.y * 0.10);
      // Honey below, vermilion above, and a pupil wide open with affection.
      vec3 iris = mix(vec3(1.0, 0.46, 0.10), vec3(0.85, 0.11, 0.03), smoothstep(-0.75, 0.60, i.y)) * 1.1;
      iris = mix(iris, vec3(0.010, 0.006, 0.010), fill((length(i * vec2(1.04, 0.98)) - 0.82) * 0.20));
      iris += vec3(1.0, 0.34, 0.10) * 0.50 * exp(-dot(i - vec2(0.0, -0.52), i - vec2(0.0, -0.52)) * 7.0);
      vec2 w0 = vec2(r.x * sideSign, r.y);
      iris = mix(iris, vec3(1.35), fill((length(w0 - vec2(-0.30, 0.36)) - 0.31) * 0.18));
      iris = mix(iris, vec3(1.15), fill((length(w0 - vec2(0.34, -0.36)) - 0.15) * 0.18));
      iris = mix(iris, vec3(1.1), fill((length(w0 - vec2(0.14, 0.58)) - 0.085) * 0.18));
      col = mix(col, iris, fill(ball));
    }

    // Nose, and a mouth like a small w that opens to talk.
    vec2 m = f - vec2(0.0, -0.245);
    float nose = max(abs(m.x) * 0.80 + m.y * 0.62 - 0.026, -m.y - 0.026) - 0.012;
    float open = uTalk * 0.085;
    vec2 mo = m - vec2(0.0, -0.105 - open * 0.45);
    float hole = (length(mo / vec2(0.052 + open * 0.25, 0.010 + open)) - 1.0) * 0.05;
    if (uTalk > 0.06) {
      vec3 throat = mix(vec3(0.30, 0.015, 0.02), vec3(1.0, 0.30, 0.26), smoothstep(-0.2, -0.75, mo.y / (0.010 + open)));
      col = mix(col, throat, fill(hole));
    }
    vec2 w = vec2(abs(m.x) - 0.056, m.y + 0.058);
    float smileLine = max(arc(w, 0.056, 0.0105), w.y + 0.004);
    col = mix(col, cream, fill(smileLine) * 0.95);
    col = mix(col, vec3(1.0, 0.27, 0.19) * 1.1, fill(nose));

    if (uFine > 0.5) {
      // Whiskers.
      float wx = abs(f.x);
      float whisk = 1e3;
      for (int i = -1; i <= 1; i++) {
        float k = float(i);
        float y = -0.215 + k * 0.062 + (wx - 0.62) * k * 0.30 + 0.10 * (wx - 0.62) * (wx - 0.62);
        whisk = min(whisk, max(abs(f.y - y) - 0.0052 * smoothstep(0.96, 0.66, wx), max(0.64 - wx, wx - 0.95)));
      }
      col = mix(col, cream, fill(whisk) * 0.62);
    }
  }

  // Filmic shoulder, then to sRGB. Premultiplied alpha.
  col = col * (2.51 * col + 0.03) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(0.4545));
  vec3 halo = pow(PEACH, vec3(0.4545)) * haze;
  outColor = vec4(col * alpha + halo * (1.0 - alpha), alpha + haze * 0.75 * (1.0 - alpha));
}`;
