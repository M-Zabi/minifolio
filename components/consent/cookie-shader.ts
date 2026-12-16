/** A chocolate-chip cookie, ray-marched: puffy, cracked on top, and it can be bitten. */
export const COOKIE = `#version 300 es
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec2 uTilt;   // towards the pointer, -1..1
uniform float uBite;  // 0 whole, 1 one bite, 2 two bites
uniform float uDark;

out vec4 outColor;

mat2 rot(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }

float hash(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}

// Into the cookie's own frame: facing +z, leaning back, wobbling a little.
vec3 turn(vec3 p) {
  p.xz *= rot(-0.42 - uTilt.x * 0.45 + 0.07 * sin(uTime * 0.9));
  p.yz *= rot(0.40 - uTilt.y * 0.35 + 0.05 * sin(uTime * 1.2 + 1.0));
  p.xy *= rot(0.25);
  return p;
}

const int CHIPS = 9;
vec3 chip(int i) {
  // Position on the face, and size.
  if (i == 0) return vec3(-0.42, 0.36, 0.145);
  if (i == 1) return vec3(0.13, 0.55, 0.115);
  if (i == 2) return vec3(0.55, 0.22, 0.130);
  if (i == 3) return vec3(0.06, 0.08, 0.150);
  if (i == 4) return vec3(-0.60, -0.14, 0.105);
  if (i == 5) return vec3(-0.22, -0.36, 0.140);
  if (i == 6) return vec3(0.36, -0.28, 0.110);
  if (i == 7) return vec3(0.14, -0.64, 0.120);
  return vec3(-0.12, 0.72, 0.075);
}

float crust(float r) { return 0.155 + 0.095 * (1.0 - r * r); }

float bite(vec3 p, float a, float size) {
  // Four tooth marks in an arc, coming in from the rim.
  float d = 1e3;
  for (int i = 0; i < 4; i++) {
    float k = (float(i) - 1.5) * 0.235;
    vec2 c = vec2(cos(a + k), sin(a + k)) * (1.02 - 0.20 * cos(k * 2.6));
    d = min(d, length(vec3(p.xy - c, p.z * 0.35)) - 0.215 * size);
  }
  return d;
}

// Distance, and what's there: 0 dough, 1 chocolate, 2 fresh crumb inside a bite.
vec2 map(vec3 q) {
  vec3 p = turn(q);
  float a = atan(p.y, p.x), r = length(p.xy);
  float rim = 0.93 + 0.018 * sin(a * 5.0 + 1.0) + 0.012 * sin(a * 9.0);
  vec2 w = vec2(r - (rim - 0.15), abs(p.z) - crust(min(r, 1.0)) + 0.15);
  float d = length(max(w, 0.0)) + min(max(w.x, w.y), 0.0) - 0.15;
  d -= 0.018 * (noise(p * 5.0) - 0.5) * step(0.0, p.z);

  vec2 res = vec2(d, 0.0);
  for (int i = 0; i < CHIPS; i++) {
    vec3 c = chip(i);
    vec3 o = p - vec3(c.xy, crust(length(c.xy)) + 0.012);
    float m = (length(o / vec3(1.0, 0.88, 0.62)) - c.z) * 0.62;
    if (m < res.x) res = vec2(m, 1.0);
  }

  float cut = 1e3;
  if (uBite > 0.0) cut = min(cut, bite(p, 0.62, clamp(uBite, 0.0, 1.0)));
  if (uBite > 1.0) cut = min(cut, bite(p, -0.12, clamp(uBite - 1.0, 0.0, 1.0)));
  if (-cut > res.x) res = vec2(-cut, res.y > 0.5 ? 1.0 : 2.0);
  return res;
}

vec3 normalAt(vec3 p) {
  vec3 n = vec3(0.0);
  for (int i = min(int(uTime), 0); i < 4; i++) {
    vec3 e = 0.5773 * (2.0 * vec3(float(((i + 3) >> 1) & 1), float((i >> 1) & 1), float(i & 1)) - 1.0);
    n += e * map(p + e * 0.003).x;
  }
  return normalize(n);
}

void main() {
  vec2 uv = (2.0 * gl_FragCoord.xy - uRes) / min(uRes.x, uRes.y);
  vec3 ro = vec3(0.0, 0.0, 3.4), rd = normalize(vec3(uv * 0.335, -1.0));
  float px = 2.0 * 0.335 * 3.4 / min(uRes.x, uRes.y);
  float t = 2.2, near = 1e3, at = t;
  bool hit = false;
  for (int i = 0; i < 70; i++) {
    float d = map(ro + rd * t).x;
    if (d < near) { near = d; at = t; }
    if (d < 0.0012) { hit = true; break; }
    t += d * 0.85;
    if (t > 4.8) break;
  }
  float alpha = hit ? 1.0 : 1.0 - smoothstep(0.0, px * 1.3, near);
  if (alpha <= 0.0) { outColor = vec4(0.0); return; }

  vec3 p = ro + rd * (hit ? t : at);
  vec3 n = normalAt(p), s = turn(p);
  float kind = map(p).y;
  vec3 light = normalize(vec3(-0.5, 0.75, 0.62));
  float r = length(s.xy);

  // Cracks in the crust, and a fine sandy grain.
  float vein = abs(noise(s * vec3(5.5, 5.5, 2.0) + 3.0) - 0.5) + 0.35 * abs(noise(s * 13.0) - 0.5);
  float crack = (1.0 - smoothstep(0.012, 0.050, vein)) * smoothstep(0.90, 0.70, r) * step(0.02, s.z);
  float grain = noise(s * 42.0);

  vec3 dough = mix(vec3(0.66, 0.245, 0.052), vec3(0.40, 0.115, 0.020), smoothstep(0.45, 0.98, r));
  dough = mix(dough, vec3(0.82, 0.36, 0.10), 0.30 * smoothstep(0.35, 0.8, noise(s * 3.0 + 9.0)));
  dough *= 0.92 + 0.16 * grain;
  dough *= 1.0 - 0.55 * crack;
  vec3 crumb = mix(vec3(0.90, 0.56, 0.25), vec3(0.62, 0.30, 0.09), noise(s * 18.0)) * (0.85 + 0.3 * grain);
  vec3 cocoa = vec3(0.105, 0.032, 0.014);
  vec3 base = kind < 0.5 ? dough : kind < 1.5 ? cocoa : crumb;

  float wrap = dot(n, light) * 0.5 + 0.5;
  float lit = smoothstep(0.18, 0.95, wrap);
  // Contact shade where chocolate meets dough, and in the corners of a bite.
  float open = clamp(map(p + n * 0.07).x / 0.07, 0.0, 1.0);
  vec3 col = base * (mix(vec3(0.34, 0.24, 0.22), vec3(1.22, 1.14, 1.04), lit)) * mix(0.55, 1.0, open);
  vec3 halfway = normalize(light - rd);
  float shine = pow(max(dot(n, halfway), 0.0), kind > 0.5 && kind < 1.5 ? 46.0 : 14.0);
  col += (kind > 0.5 && kind < 1.5 ? vec3(0.50, 0.42, 0.38) : vec3(0.13, 0.09, 0.05)) * shine;
  col += pow(1.0 - clamp(dot(n, -rd), 0.0, 1.0), 3.0) * mix(vec3(0.16, 0.07, 0.02), vec3(0.42, 0.18, 0.07), uDark);

  col = col * (2.51 * col + 0.03) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(0.4545));
  outColor = vec4(col * alpha, alpha);
}`;
