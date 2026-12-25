import * as THREE from 'three';
import { RUIDO, SEM, SEMILLA, telon, u1, type Uni } from '../luz';

/**
 * Space itself, as something you could touch: a foam that boils (Planck), the wrinkle that inflation
 * stretches without end, and the still relief it leaves, which is the drawing of the seeds.
 */
export const X = {
  /** Foam (0) or the stretched ground (1). */
  uMorf: u1(), uZoom: u1(1), uHierve: u1(),
  /** How many times it has doubled, how rough, and how much of the final drawing shows. */
  uDobla: u1(), uRug: u1(1), uSemK: u1(), uAlt: u1(0.3),
  uLuzX: u1(1), uFuego: u1(), uAncla: { value: new THREE.Vector2() }, uFrio: u1(), uNoche: u1(1),
};
export function crearSuelo(pasos: number) {
  return telon(`${RUIDO}${SEMILLA}
    uniform float uMorf, uZoom, uHierve, uDobla, uRug, uSemK, uAlt, uLuzX, uFuego, uFrio, uNoche; uniform vec2 uAncla;
    float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      #define G2(o) h4(int(i.x + o.x) * 7919 + int(i.y + o.y) * 104729).x
      return mix(mix(G2(vec2(0, 0)), G2(vec2(1, 0)), f.x), mix(G2(vec2(0, 1)), G2(vec2(1, 1)), f.x), f.y) - 0.5; }
    /** The foam: sheets that never decide which side they are on. */
    float esp(vec3 p) { float z = uZoom; vec3 q = (p - vec3(uAncla.x, 0.0, uAncla.y)) / z + vec3(uAncla.x, 0.0, uAncla.y); float y = q.y; q += 0.35 * sin(q.zxy * 1.1 + vec3(uHierve * 0.5, 1.0, 2.0 - uHierve * 0.4)); float g = dot(sin(q * 2.1 + vec3(0.0, uHierve * 0.45, 0.0)), cos(q.yzx * 2.2 + 0.7));
      vec3 r = q * 4.7 + 0.9 * sin(q.yzx * 2.7 - uHierve * 0.7); g += 0.50 * dot(sin(r), cos(r.zxy + uHierve * 1.1)); vec3 w = q * 10.3 + sin(q.zxy * 5.0 + uHierve * 1.5); g += 0.20 * dot(sin(w), cos(w.yzx)); vec3 o = p - uCam; g += 4.5 * exp(-dot(o * vec3(1.0, 1.6, 1.0), o * vec3(1.0, 1.6, 1.0)) * 0.42); return (g + 1.25 * y + 0.62) * 0.135 * z; }
    /** The ground: each wrinkle is born tiny, is stretched, and stays. */
    float alt(vec2 p) { float h = 0.0, e = fract(uDobla), b = floor(uDobla); if (uRug > 0.001) { vec2 q = p - uAncla; for (int i = 0; i < 6; i++) { float k = float(i) + 1.0 - e, w = exp2(-k), id = b + float(i); float a = ss(6.0, 4.4, k) * ss(-0.0, 0.9, k); vec2 o = q / w * 0.36 + 37.0 * vec2(id, -id * 1.7); h += a * pow(w, 1.12) * sin(3.6 * n2(o) + 1.7 * n2(o * 1.9 + 5.0) + id) * 0.55; } h *= uRug; }
      if (uSemK > 0.001) { vec4 s = semilla(p); float ce = distance(p, uCam.xz); h += uSemK * uAlt * (s.a * 1.15 + 0.14 * (s.b - 0.5)) + uSemK * 0.0075 * ss(8.0, 1.5, ce) * sin(p.x * 21.0 + p.y * 33.0 + 5.0 * s.b + 3.0 * s.a); } return h; }
    float mapa(vec3 p) { float e = 1e3, s = 1e3; if (uMorf < 0.999) { e = esp(p); } if (uMorf > 0.001) s = (p.y - alt(p.xz)) * 0.62; return uMorf < 0.001 ? e : uMorf > 0.999 ? s : mix(e, s, uMorf); }
    vec4 cielo(vec3 d, vec2 uv) {
      vec3 col = vec3(0.0); float t = 0.02 + 0.03 * h1(dot(uv, vec2(91.7, 37.3)) + fract(uT)), r = 0.0; bool toca = false; float halo = 0.0; int pasos = ${pasos};
      // (Over the ground: straight to where it could begin.)
      if (uMorf > 0.999) { if (d.y > -0.004) { pasos = uCam.y > 0.8 ? 0 : pasos; } else t += max(0.0, (uCam.y - 0.8) / -d.y); }
      for (int i = 0; i < pasos; i++) { vec3 p = uCam + d * t; r = mapa(p); halo += exp(-abs(r) * 9.0) * exp(-t * 0.10) * min(r + 0.05, 0.3); if (r < 0.0012 * t + 0.0006) { toca = true; break; } t += clamp(r, 0.004 + 0.002 * t, 0.9 + 0.2 * t); if (t > 46.0) break; }
      vec3 frio = mix(vec3(0.10, 0.22, 0.95), vec3(0.12, 0.30, 0.62), uFrio); col += frio * halo * 0.10 * (1.0 - uMorf) * uLuzX;
      if (toca) {
        vec3 p = uCam + d * t; float e = 0.004 + 0.0022 * t; vec2 o = vec2(e, 0.0); vec3 n = normalize(vec3(mapa(p + o.xyy) - mapa(p - o.xyy), mapa(p + o.yxy) - mapa(p - o.yxy), mapa(p + o.yyx) - mapa(p - o.yyx)));
        float mu = max(dot(n, -d), 0.0), fr = pow(1.0 - mu, 3.0), nie = exp(-t * mix(0.13, 0.085, uMorf));
        // A soap film's colours, and the light that comes from inside.
        float cav = clamp(0.5 - 2.6 * mapa(p + n * 0.30 * uZoom) / uZoom + 0.35, 0.0, 1.0), hon = ss(0.9, -1.5, p.y / uZoom), fil = 0.5 + 0.5 * sin(6.2832 * (mu * 1.7 + 0.5 * p.y / uZoom + 0.10 * uHierve)); vec3 film = mix(vec3(0.10, 0.16, 0.85), vec3(0.62, 0.20, 0.80), fil); film = mix(film, vec3(1.0, 0.50, 0.28), pow(fil, 5.0) * 0.45);
        // (The hollows are lit; the skins are dark, with a thin coloured edge.)
        vec3 esp3 = film * (0.030 + 0.42 * fr) * (0.4 + 0.6 * ss(-0.2, 0.9, n.y)) + mix(vec3(0.08, 0.26, 1.0), vec3(0.50, 0.80, 1.0), cav * hon) * cav * cav * (0.10 + 0.95 * hon) + vec3(0.55, 0.72, 1.0) * fr * fr * 0.30; esp3 += vec3(0.75, 0.85, 1.0) * pow(max(dot(reflect(d, n), normalize(vec3(-0.4, 0.75, -0.5))), 0.0), 90.0) * 0.28;
        // The stretched ground: light almost level with it, as on sand under water.
        vec3 L = normalize(vec3(-0.72, 0.34, -0.42)); float dif = max(dot(n, L), 0.0), ras = pow(max(dot(reflect(d, n), L), 0.0), 18.0); vec4 s = uSemK > 0.0 ? semilla(p.xz) : vec4(0.0); 
        float tor = 0.5 + 0.5 * sin(6.2832 * (mu * 1.3 + 0.35 * n.x + 0.2)); vec3 tela = mix(vec3(0.012, 0.016, 0.10), mix(vec3(0.10, 0.18, 0.85), vec3(0.42, 0.16, 0.80), tor), pow(dif, 2.4) * 1.1) + mix(vec3(0.30, 0.50, 1.0), vec3(0.95, 0.55, 0.75), tor) * fr * 0.34;
        vec3 su = mix(tela, mix(vec3(0.008, 0.026, 0.05), vec3(0.20, 0.36, 0.42), pow(dif, 1.6) * 1.5), uFrio); su += mix(vec3(0.45, 0.60, 1.0) * 0.8, vec3(0.6, 0.85, 0.9) * 0.22, uFrio) * ras; su += vec3(0.20, 0.42, 0.7) * fr * 0.06 * uFrio;
        if (uSemK > 0.0) { float ca = n3(vec3(p.xz * 3.1 + 0.5 * sin(p.zx * 2.0 + uT * 0.5), uT * 0.35)); ca = pow(1.0 - abs(2.0 * ca - 1.0), 7.0); su += vec3(0.45, 0.80, 0.85) * ca * 0.55 * uFrio * dif * exp(-t * 0.14); }
        vec3 q = mix(esp3, su, uMorf);
        // The fire runs along the valleys first; then it climbs.
        if (uFuego > 0.0) { float hh = s.a, le = fb(vec3(p.xz * 2.3, uT * 0.55)), dd = length(p.xz - uAncla) * 0.026, f = uFuego * 2.9 - hh * 1.5 - dd * (1.0 - 0.6 * uFuego) - 0.75 * le + 0.12; float fr2 = exp(-pow(f / 0.075, 2.0)), ya = ss(0.0, 0.5, f); float ll = fb(vec3(p.xz * 3.7 + 1.6 * le, uT * 0.9)), te = 1.0 + 1.5 * ya * ll * ll * 3.0; q = mix(q * (1.0 - 0.6 * ya), brasa(te) * (0.10 + 1.15 * ya * pow(ll * 1.75, 3.0)), ss(-0.02, 0.12, f)) + vec3(1.0, 0.46, 0.12) * fr2 * 1.5 + vec3(1.0, 0.22, 0.04) * exp(-abs(min(f, 0.0)) * 5.0) * 0.13 * ss(0.0, 0.1, uFuego); }
        col = col * mix(0.7, 0.2, uMorf) + q * nie * uLuzX;
      }
      if (uFuego > 0.0) { float hz = exp(-abs(d.y + 0.02) * 7.0); col += brasa(1.2 + 1.2 * uFuego) * hz * uFuego * uFuego * 0.45; }
      return vec4(col, 0.0);
    }`, { ...(X as unknown as Uni), ...SEM } as Uni);
}
