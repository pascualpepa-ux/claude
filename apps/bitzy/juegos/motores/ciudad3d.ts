import { conAlfa, mezclarColor, type Tema } from "@/lib/temas";
import { brillo, sinBrillo, texto } from "../runtime/dibujo";

/**
 * Vista 3D en tercera persona (cámara detrás del auto) de la ciudad de Fuga Policial,
 * dibujada con Canvas 2D: proyección en perspectiva + orden por distancia (pintor).
 * Mundo: x, y = plano del piso (las mismas coordenadas del juego), z = altura.
 */

type P3 = [number, number, number];

export interface Escena3D {
  W: number; H: number; C: number; R: number; N: number; tema: Tema; anim: number;
  tipo: number[]; alturaEdificio: (cx: number, cy: number) => number;
  car: { x: number; y: number; ang: number; vx: number; vy: number; boost: number };
  z: number; subiendo: boolean;
  policias: { x: number; y: number; ang: number }[];
  helicoptero: { x: number; y: number; ang: number; activo: boolean };
  bolsas: { x: number; y: number; tomada: boolean }[];
  rayos: { x: number; y: number }[];
  meta: { x: number; y: number; t: string } | null;
}

export interface Camara3D { ang: number; z: number; x: number; y: number }
export const nuevaCamara = (x: number, y: number, ang: number): Camara3D => ({ ang, z: 60, x, y });

const CERCA = 4;

export function dibujarCiudad3D(g: CanvasRenderingContext2D, e: Escena3D, cam: Camara3D) {
  const { W, H, C, R, N, tema, car } = e;
  // ---- cámara: sigue al auto desde atrás, con un poco de retraso al doblar
  let d = car.ang - cam.ang;
  while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  const v = Math.hypot(car.vx, car.vy);
  const marchaAtras = car.vx * Math.cos(car.ang) + car.vy * Math.sin(car.ang) < -20;
  if (!marchaAtras) cam.ang += d * 0.1;
  const dist = 105 + v * 0.06 + e.z * 0.25;
  const altura = e.z + 46 + e.z * 0.2;
  cam.z += (altura - cam.z) * 0.3;
  const objX = car.x - Math.cos(cam.ang) * dist, objY = car.y - Math.sin(cam.ang) * dist;
  cam.x += (objX - cam.x) * 0.35; cam.y += (objY - cam.y) * 0.35;
  const ca = Math.cos(cam.ang), sa = Math.sin(cam.ang);
  const pitch = 0.16 + Math.min(0.3, e.z / 1100);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const focal = W * (0.78 - Math.min(0.12, v / 6000));
  const camZ = cam.z;

  const aCam = (p: P3): P3 => {
    const dx = p[0] - cam.x, dy = p[1] - cam.y, du = p[2] - camZ;
    const f = dx * ca + dy * sa, r = -dx * sa + dy * ca;
    return [r, du * cp + f * sp, f * cp - du * sp]; // derecha, arriba, profundidad
  };
  const pantalla = (q: P3): [number, number] => [W / 2 + (q[0] / q[2]) * focal, H * 0.42 - (q[1] / q[2]) * focal];
  /** Recorta el polígono contra el plano cercano y lo proyecta. */
  const poligono = (pts: P3[]): [number, number][] | null => {
    const qs = pts.map(aCam);
    const out: P3[] = [];
    for (let i = 0; i < qs.length; i++) {
      const a = qs[i], b = qs[(i + 1) % qs.length];
      const ain = a[2] >= CERCA, bin = b[2] >= CERCA;
      if (ain) out.push(a);
      if (ain !== bin) { const t = (CERCA - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, CERCA]); }
    }
    if (out.length < 3) return null;
    return out.map(pantalla);
  };
  const pintar = (pts: P3[], color: string) => {
    const s = poligono(pts); if (!s) return;
    g.fillStyle = color; g.beginPath(); g.moveTo(s[0][0], s[0][1]);
    for (let i = 1; i < s.length; i++) g.lineTo(s[i][0], s[i][1]);
    g.closePath(); g.fill();
  };
  /** Caja alineada a los ejes del mundo o rotada (ang) alrededor de su centro. */
  const caja = (cx: number, cy: number, largo: number, ancho: number, z0: number, z1: number, ang: number, colores: { techo: string; lado: string; frente: string }) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    const esq = [[largo / 2, ancho / 2], [largo / 2, -ancho / 2], [-largo / 2, -ancho / 2], [-largo / 2, ancho / 2]].map(([a, b]) => [cx + a * c - b * s, cy + a * s + b * c]);
    // caras laterales visibles: la cámara está del lado de afuera
    for (let i = 0; i < 4; i++) {
      const p1 = esq[i], p2 = esq[(i + 1) % 4];
      const nx = p2[1] - p1[1], ny = -(p2[0] - p1[0]);
      const mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
      if ((cam.x - mx) * nx + (cam.y - my) * ny <= 0) continue;
      pintar([[p1[0], p1[1], z0], [p2[0], p2[1], z0], [p2[0], p2[1], z1], [p1[0], p1[1], z1]], i % 2 ? colores.lado : colores.frente);
    }
    if (camZ > z1) pintar(esq.map(([x, y]) => [x, y, z1] as P3), colores.techo);
  };
  const punto = (x: number, y: number, z: number) => { const q = aCam([x, y, z]); return q[2] < CERCA ? null : { s: pantalla(q), esc: focal / q[2] }; };

  // ---- cielo y suelo
  const horizonte = H * 0.42 - Math.tan(pitch) * focal;
  const cielo = g.createLinearGradient(0, 0, 0, Math.max(1, horizonte));
  cielo.addColorStop(0, tema.fondo); cielo.addColorStop(1, mezclarColor(tema.fondo2, tema.acento, 0.15));
  g.fillStyle = cielo; g.fillRect(0, 0, W, horizonte + 1);
  // skyline lejano
  g.fillStyle = mezclarColor(tema.fondo2, tema.secundario, 0.15);
  for (let i = 0; i < 24; i++) { const a = ((i * 97) % 360) * (Math.PI / 180); let rel = a - cam.ang; while (rel > Math.PI) rel -= 2 * Math.PI; while (rel < -Math.PI) rel += 2 * Math.PI; if (Math.abs(rel) > 1) continue; const x = W / 2 + Math.tan(rel) * focal; const h = 20 + ((i * 53) % 60); g.fillRect(x - 18, horizonte - h, 36, h); }
  const asfalto = mezclarColor("#2c2c36", tema.fondo, 0.35);
  g.fillStyle = asfalto; g.fillRect(0, horizonte, W, H - horizonte);

  // ---- qué se ve: manzanas cercanas y objetos, ordenados de lejos a cerca
  type Item = { d: number; dibujar: () => void };
  const items: Item[] = [];
  const alcance = 1500;
  const ccx = Math.floor(cam.x / C), ccy = Math.floor(cam.y / C);
  const rango = Math.ceil(alcance / C);
  const delante = (x: number, y: number, margen: number) => (x - cam.x) * ca + (y - cam.y) * sa > -margen;
  // marcas de carril: sólo cerca, para sentir la velocidad
  for (let i = Math.max(0, ccx - 4); i <= Math.min(N, ccx + 5); i++) for (let k = -12; k < 12; k++) {
    const y = Math.floor(cam.y / 60) * 60 + k * 60;
    if (y < 0 || y > N * C) continue;
    if (Math.hypot(i * C - cam.x, y - cam.y) < 900 && delante(i * C, y, 40)) pintar([[i * C - 2, y, 0], [i * C + 2, y, 0], [i * C + 2, y + 24, 0], [i * C - 2, y + 24, 0]], conAlfa("#ffd166", 0.5));
  }
  for (let j = Math.max(0, ccy - 4); j <= Math.min(N, ccy + 5); j++) for (let k = -12; k < 12; k++) {
    const x = Math.floor(cam.x / 60) * 60 + k * 60;
    if (x < 0 || x > N * C) continue;
    if (Math.hypot(x - cam.x, j * C - cam.y) < 900 && delante(x, j * C, 40)) pintar([[x, j * C - 2, 0], [x + 24, j * C - 2, 0], [x + 24, j * C + 2, 0], [x, j * C + 2, 0]], conAlfa("#ffd166", 0.5));
  }
  for (let cx = Math.max(0, ccx - rango); cx < Math.min(N, ccx + rango + 1); cx++) for (let cy = Math.max(0, ccy - rango); cy < Math.min(N, ccy + rango + 1); cy++) {
    const x0 = cx * C + R / 2, y0 = cy * C + R / 2, ww = C - R;
    const mx = x0 + ww / 2, my = y0 + ww / 2;
    if (!delante(mx, my, C)) continue;
    const px = Math.max(x0, Math.min(cam.x, x0 + ww)), py = Math.max(y0, Math.min(cam.y, y0 + ww));
    const dd = Math.hypot(px - cam.x, py - cam.y);
    if (dd > alcance) continue;
    const esParque = e.tipo[cy * N + cx] === 1;
    const h = esParque ? 0 : e.alturaEdificio(cx, cy);
    items.push({ d: dd + 0.5, dibujar: () => {
      const niebla = Math.min(0.7, dd / alcance);
      pintar([[x0 - 8, y0 - 8, 0.5], [x0 + ww + 8, y0 - 8, 0.5], [x0 + ww + 8, y0 + ww + 8, 0.5], [x0 - 8, y0 + ww + 8, 0.5]], mezclarColor("#8a8aa0", tema.fondo, niebla));
      if (esParque) {
        pintar([[x0, y0, 1], [x0 + ww, y0, 1], [x0 + ww, y0 + ww, 1], [x0, y0 + ww, 1]], mezclarColor(mezclarColor(tema.primario, "#0b3d1f", 0.55), tema.fondo, niebla));
        for (let k = 0; k < 4; k++) { const tx = x0 + 30 + (k % 2) * (ww - 60), ty = y0 + 30 + Math.floor(k / 2) * (ww - 60); const pt = punto(tx, ty, 26); if (pt) { g.fillStyle = mezclarColor(mezclarColor(tema.primario, "#000000", 0.3), tema.fondo, niebla); g.beginPath(); g.arc(pt.s[0], pt.s[1], 22 * pt.esc, 0, 6.283); g.fill(); } }
        return;
      }
      const base = mezclarColor(mezclarColor(tema.fondo2, tema.secundario, 0.25), tema.fondo, niebla * 0.8);
      caja(mx, my, ww, ww, 0, h, 0, { techo: mezclarColor(base, "#ffffff", 0.12), lado: mezclarColor(base, "#000000", 0.25), frente: base });
      // ventanas encendidas en las caras que miran a la cámara
      if (dd < 900) {
        const luz = conAlfa(tema.acento, 0.6 * (1 - niebla));
        const caras: [number, number, number, number][] = [];
        if (cam.y < y0) caras.push([x0, y0, 1, 0]); if (cam.y > y0 + ww) caras.push([x0, y0 + ww, 1, 0]);
        if (cam.x < x0) caras.push([x0, y0, 0, 1]); if (cam.x > x0 + ww) caras.push([x0 + ww, y0, 0, 1]);
        for (const [fx, fy, ux, uy] of caras) for (let piso = 0; piso < Math.floor(h / 40); piso++) for (let col = 0; col < 4; col++) {
          if ((cx * 7 + cy * 13 + piso * 5 + col * 3) % 3 !== 0) continue;
          const a = 16 + col * ((ww - 32) / 4), z = 18 + piso * 40;
          pintar([[fx + ux * a, fy + uy * a, z], [fx + ux * (a + 14), fy + uy * (a + 14), z], [fx + ux * (a + 14), fy + uy * (a + 14), z + 16], [fx + ux * a, fy + uy * a, z + 16]], luz);
        }
      }
    } });
  }
  const auto = (x: number, y: number, ang: number, z: number, color: string, policia: boolean) => {
    caja(x, y, 44, 22, z + 3, z + 14, ang, { techo: color, lado: mezclarColor(color, "#000000", 0.3), frente: mezclarColor(color, "#000000", 0.15) });
    caja(x - Math.cos(ang) * 3, y - Math.sin(ang) * 3, 20, 18, z + 14, z + 22, ang, { techo: mezclarColor(color, "#000000", 0.1), lado: "#1a1d2a", frente: "#2a3550" });
    if (policia) {
      const on = Math.floor(e.anim * 8) % 2;
      caja(x - Math.cos(ang) * 3 - Math.sin(ang) * 4, y - Math.sin(ang) * 3 + Math.cos(ang) * 4, 6, 6, z + 22, z + 26, ang, { techo: on ? "#ff2a4d" : "#3b82f6", lado: on ? "#ff2a4d" : "#3b82f6", frente: on ? "#ff2a4d" : "#3b82f6" });
      caja(x - Math.cos(ang) * 3 + Math.sin(ang) * 4, y - Math.sin(ang) * 3 - Math.cos(ang) * 4, 6, 6, z + 22, z + 26, ang, { techo: on ? "#3b82f6" : "#ff2a4d", lado: on ? "#3b82f6" : "#ff2a4d", frente: on ? "#3b82f6" : "#ff2a4d" });
      const pt = punto(x, y, z + 30); if (pt) { brillo(g, on ? "#ff2a4d" : "#3b82f6", 30); g.fillStyle = conAlfa(on ? "#ff2a4d" : "#3b82f6", 0.5); g.beginPath(); g.arc(pt.s[0], pt.s[1], 10 * pt.esc, 0, 6.283); g.fill(); sinBrillo(g); }
    }
  };
  for (const po of e.policias) { const dd = Math.hypot(po.x - cam.x, po.y - cam.y); if (dd < alcance && delante(po.x, po.y, 30)) items.push({ d: dd, dibujar: () => auto(po.x, po.y, po.ang, 0, "#e9eef7", true) }); }
  const sprite = (x: number, y: number, z: number, radio: number, color: string, letra: string) => { const dd = Math.hypot(x - cam.x, y - cam.y); if (dd < alcance && delante(x, y, 0)) items.push({ d: dd, dibujar: () => { const pt = punto(x, y, z); if (!pt) return; brillo(g, color, 18); g.fillStyle = color; g.beginPath(); g.arc(pt.s[0], pt.s[1], radio * pt.esc, 0, 6.283); g.fill(); sinBrillo(g); if (radio * pt.esc > 6) texto(g, letra, pt.s[0], pt.s[1] + 1, radio * pt.esc * 1.1, tema.fondo); } }); };
  for (const b of e.bolsas) if (!b.tomada) sprite(b.x, b.y, 18 + Math.sin(e.anim * 4 + b.x) * 4, 12, tema.acento, "$");
  for (const q of e.rayos) sprite(q.x, q.y, 18 + Math.sin(e.anim * 4 + q.x) * 4, 12, "#7dd3fc", "⚡");
  if (e.meta) { const m = e.meta, dd = Math.hypot(m.x - cam.x, m.y - cam.y); if (delante(m.x, m.y, 0)) items.push({ d: dd, dibujar: () => { const a = punto(m.x, m.y, 0), b = punto(m.x, m.y, 400); if (!a || !b) return; const w = Math.max(6, 40 * a.esc); g.fillStyle = conAlfa(tema.acento, 0.35 + Math.sin(e.anim * 5) * 0.1); g.fillRect(a.s[0] - w / 2, b.s[1], w, a.s[1] - b.s[1]); texto(g, m.t, a.s[0], b.s[1] + 30, 16, tema.acento); } }); }
  if (e.helicoptero.activo) {
    const hc = e.helicoptero, dd = Math.hypot(hc.x - cam.x, hc.y - cam.y);
    if (delante(hc.x, hc.y, 0)) items.push({ d: dd, dibujar: () => {
      caja(hc.x, hc.y, 46, 26, 300, 322, hc.ang, { techo: "#1f2a44", lado: "#151d30", frente: "#26324f" });
      caja(hc.x - Math.cos(hc.ang) * 40, hc.y - Math.sin(hc.ang) * 40, 40, 6, 310, 316, hc.ang, { techo: "#1f2a44", lado: "#151d30", frente: "#26324f" });
      const c = punto(hc.x, hc.y, 326); if (c) { g.strokeStyle = "rgba(220,220,230,.6)"; g.lineWidth = 3; g.beginPath(); const r = 50 * c.esc, a = e.anim * 25; g.moveTo(c.s[0] - Math.cos(a) * r, c.s[1] - Math.sin(a) * r * 0.3); g.lineTo(c.s[0] + Math.cos(a) * r, c.s[1] + Math.sin(a) * r * 0.3); g.stroke(); }
      const piso = punto(hc.x + 30, hc.y + 30, 0), luz = punto(hc.x, hc.y, 300);
      if (piso && luz) { g.fillStyle = "rgba(255,255,220,.09)"; g.beginPath(); g.moveTo(luz.s[0], luz.s[1]); g.lineTo(piso.s[0] - 60 * piso.esc, piso.s[1]); g.lineTo(piso.s[0] + 60 * piso.esc, piso.s[1]); g.fill(); }
    } });
  }
  // el roadster del jugador
  items.push({ d: Math.hypot(car.x - cam.x, car.y - cam.y), dibujar: () => {
    const z = e.z, ang = car.ang, col = tema.secundario;
    const sombra = punto(car.x, car.y, 0);
    if (sombra && z > 2) { g.fillStyle = `rgba(0,0,0,${Math.max(0.12, 0.4 - z / 900)})`; g.beginPath(); g.ellipse(sombra.s[0], sombra.s[1], 26 * sombra.esc, 10 * sombra.esc, 0, 0, 6.283); g.fill(); }
    const c = Math.cos(ang), s = Math.sin(ang);
    // propulsores
    if (z > 1 || e.subiendo) for (const lado of [-6, 6]) { const pt = punto(car.x - c * 24 - s * lado, car.y - s * 24 + c * lado, z + 8); if (pt) { brillo(g, "#7dd3fc", 24); g.fillStyle = conAlfa("#7dd3fc", 0.75 + Math.random() * 0.25); g.beginPath(); g.arc(pt.s[0], pt.s[1], (e.subiendo ? 9 : 5) * pt.esc, 0, 6.283); g.fill(); sinBrillo(g); } }
    if (car.boost > 0) { const pt = punto(car.x - c * 26, car.y - s * 26, z + 6); if (pt) { g.fillStyle = tema.acento; g.beginPath(); g.arc(pt.s[0], pt.s[1], (6 + Math.random() * 5) * pt.esc, 0, 6.283); g.fill(); } }
    // carrocería baja de descapotable, butacas y el piloto (vos)
    caja(car.x, car.y, 46, 24, z + 3, z + 12, ang, { techo: col, lado: mezclarColor(col, "#000000", 0.3), frente: mezclarColor(col, "#000000", 0.15) });
    caja(car.x + c * 15, car.y + s * 15, 6, 20, z + 12, z + 18, ang, { techo: conAlfa("#bfe9ff", 0.7), lado: conAlfa("#bfe9ff", 0.5), frente: conAlfa("#bfe9ff", 0.6) });
    caja(car.x - c * 6 + s * 5, car.y - s * 6 - c * 5, 6, 8, z + 12, z + 21, ang, { techo: "#111", lado: "#16161c", frente: "#1c1c24" });
    caja(car.x - c * 6 - s * 5, car.y - s * 6 + c * 5, 6, 8, z + 12, z + 21, ang, { techo: "#111", lado: "#16161c", frente: "#1c1c24" });
    const cabeza = punto(car.x - c * 3 + s * 5, car.y - s * 3 - c * 5, z + 25);
    if (cabeza) { g.fillStyle = "#c98b5a"; g.beginPath(); g.arc(cabeza.s[0], cabeza.s[1], 5 * cabeza.esc, 0, 6.283); g.fill(); g.fillStyle = "#2a1d14"; g.beginPath(); g.arc(cabeza.s[0], cabeza.s[1] - 1.5 * cabeza.esc, 5 * cabeza.esc, Math.PI, 0); g.fill(); }
    for (const lado of [-8, 8]) { const pt = punto(car.x - c * 23 - s * lado, car.y - s * 23 + c * lado, z + 8); if (pt) { brillo(g, "#ff2a4d", 12); g.fillStyle = "#ff2a4d"; g.fillRect(pt.s[0] - 4 * pt.esc, pt.s[1] - 1.5 * pt.esc, 8 * pt.esc, 3 * pt.esc); sinBrillo(g); } }
  } });
  items.sort((a, b) => b.d - a.d);
  for (const it of items) it.dibujar();
  // velocidad: líneas en los costados cuando vas rápido o volando
  if (v > 380 || e.subiendo) { g.strokeStyle = conAlfa("#ffffff", 0.12); g.lineWidth = 2; for (let i = 0; i < 10; i++) { const y = (i * 71 + e.anim * 600) % H, lado = i % 2 ? W - 40 - (i * 13) % 60 : 40 + (i * 17) % 60; g.beginPath(); g.moveTo(lado, y); g.lineTo(lado, y + 40); g.stroke(); } }
}
