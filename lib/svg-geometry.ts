/** Small vector helpers for generating organic SVG shapes (flames, serpents, ribbons). */

export type P = [number, number];

export const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
export const mul = (a: P, k: number): P => [a[0] * k, a[1] * k];
export const norm = (a: P): P => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};
export const rot = (a: P, ang: number): P => [a[0] * Math.cos(ang) - a[1] * Math.sin(ang), a[0] * Math.sin(ang) + a[1] * Math.cos(ang)];
const f = (n: number) => n.toFixed(2);

/** A closed Catmull-Rom curve through the points, as cubic Béziers. */
export function smoothClosed(pts: P[], tension = 1) {
  const n = pts.length;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1 = add(p1, mul(sub(p2, p0), tension / 6));
    const c2 = sub(p2, mul(sub(p3, p1), tension / 6));
    d += ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d}Z`;
}

/** An open Catmull-Rom curve through the points. */
export function smoothOpen(pts: P[]) {
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = add(p1, mul(sub(p2, p0), 1 / 6));
    const c2 = sub(p2, mul(sub(p3, p1), 1 / 6));
    d += ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

/** The unit tangent and normal of a polyline at index i. */
export function frameAt(spine: P[], i: number) {
  const a = spine[Math.max(0, i - 1)];
  const b = spine[Math.min(spine.length - 1, i + 1)];
  const t = norm(sub(b, a));
  return { t, n: [-t[1], t[0]] as P };
}

/** A ribbon around a spine, with separate half-widths per side and a rounded cap at the start. */
export function ribbon(spine: P[], left: number[], right: number[]) {
  const L: P[] = [];
  const R: P[] = [];
  for (let i = 0; i < spine.length; i++) {
    const { n } = frameAt(spine, i);
    L.push(add(spine[i], mul(n, left[i])));
    R.push(sub(spine[i], mul(n, right[i])));
  }
  const { t: t0, n: n0 } = frameAt(spine, 0);
  const cap: P[] = [];
  const w = (left[0] + right[0]) / 2;
  for (let k = 1; k < 6; k++) {
    const phi = (k / 6) * Math.PI;
    cap.push(add(spine[0], add(mul(n0, -Math.cos(phi) * w), mul(t0, -Math.sin(phi) * w * 0.8))));
  }
  return smoothClosed([...L, ...R.reverse(), ...cap]);
}
