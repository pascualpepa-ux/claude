import { crearRng } from "@/lib/rng";
import { conAlfa, mezclarColor, type Tema } from "@/lib/temas";
import { brillo, sinBrillo } from "../runtime/dibujo";

/**
 * Pista en pseudo-3D compartida por el roadster eléctrico y las motos de Gran Premio.
 * Coordenadas: z = distancia sobre la pista, x = posición lateral (-1..1 es el asfalto).
 */
export const SEG = 200;
export const ANCHO_RUTA = 2000;
const VISIBLES = 160;
const PROF_CAM = 1 / Math.tan((50 * Math.PI) / 180);
const RUMBLE = 3;

export interface Segmento { i: number; curva: number; y1: number; y2: number; deco: { x: number; tipo: number } | null; control: boolean }
export interface Pista { segs: Segmento[]; largo: number; meta: number }

export interface OpcionesPista { tramos: number; curvaMax: number; recta?: boolean; colinas?: number; controlCada?: number }

export function crearPista(semilla: number, opc: OpcionesPista): Pista {
  const r = crearRng(semilla);
  const segs: Segmento[] = [];
  let alt = 0;
  const agregar = (n: number, curva: number, subida: number) => {
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) : 1;
      const y1 = alt;
      alt += (subida * 30 * Math.sin(t * Math.PI)) / Math.max(1, n / 20);
      const decorar = segs.length % 5 === 0 && r() < 0.85;
      segs.push({ i: segs.length, curva: curva * (t < 0.2 ? t * 5 : t > 0.8 ? (1 - t) * 5 : 1), y1, y2: alt, deco: decorar ? { x: (r() < 0.5 ? -1 : 1) * (1.5 + r() * 1.5), tipo: Math.floor(r() * 4) } : null, control: false });
    }
  };
  agregar(40, 0, 0);
  const colinas = opc.colinas ?? 1;
  for (let k = 0; k < opc.tramos; k++) {
    const largo = 40 + Math.floor(r() * 60);
    if (opc.recta || r() < 0.3) agregar(largo, 0, (r() - 0.5) * 4 * colinas);
    else agregar(largo, (r() < 0.5 ? -1 : 1) * (1.5 + r() * (opc.curvaMax - 1.5)), (r() - 0.5) * 3 * colinas);
  }
  agregar(60, 0, 0);
  const total = segs.length;
  for (const s of segs) { const corr = (alt * s.i) / total; s.y1 -= corr; s.y2 -= corr + alt / total; }
  const cada = opc.controlCada ?? 150;
  for (let i = 100; i < total; i += cada) segs[i].control = true;
  return { segs, largo: total * SEG, meta: 0 };
}

export const modPista = (p: Pista, z: number) => ((z % p.largo) + p.largo) % p.largo;
export const segDe = (p: Pista, z: number) => p.segs[Math.floor(modPista(p, z) / SEG)];

/** Algo que se dibuja sobre la pista (autos, motos, cargadores...). */
export interface Objeto { z: number; x: number; dibujar(g: CanvasRenderingContext2D, x: number, y: number, ancho: number): void }

export interface Camara { z: number; x: number; altura?: number }

/** Dibuja cielo, montañas, pista, decorado y objetos ordenados de atrás para adelante. */
export function dibujarPista(g: CanvasRenderingContext2D, W: number, H: number, pista: Pista, tema: Tema, cam: Camara, objetos: Objeto[], estilo: { asfalto?: string; bordes?: [string, string]; meta?: boolean } = {}) {
  const cielo = g.createLinearGradient(0, -H, 0, H / 2);
  cielo.addColorStop(0, tema.fondo); cielo.addColorStop(1, tema.fondo2);
  g.fillStyle = cielo; g.fillRect(-W, -H, W * 3, H * 1.5 + 2);
  const base = segDe(pista, cam.z);
  const desfase = (base.i / pista.segs.length) * W * 3 + cam.x * 60;
  g.fillStyle = conAlfa(tema.acento, 0.85);
  brillo(g, tema.acento, 40); g.beginPath(); g.arc(W * 0.72 - (desfase * 0.05) % W, 90, 34, 0, 6.283); g.fill(); sinBrillo(g);
  g.fillStyle = mezclarColor(tema.fondo2, tema.primario, 0.25);
  g.beginPath(); g.moveTo(-W, H / 2 + 20);
  for (let x = -W; x <= W * 2; x += 40) g.lineTo(x, H / 2 - 10 - Math.abs(Math.sin((x + desfase * 0.3) * 0.012)) * 60);
  g.lineTo(W * 2, H / 2 + 20); g.fill();
  g.fillStyle = mezclarColor(tema.fondo2, tema.primario, 0.26); g.fillRect(-W, H / 2 + 19, W * 3, H);

  const zBase = modPista(pista, cam.z);
  const baseI = Math.floor(zBase / SEG);
  const pct = (zBase % SEG) / SEG;
  const camY = (cam.altura ?? 1000) + base.y1 + (base.y2 - base.y1) * pct;
  const proyectar = (y: number, z: number, camX: number) => {
    const esc = PROF_CAM / Math.max(0.1, z - zBase);
    return { x: Math.round(W / 2 - esc * camX * (W / 2)), y: Math.round(H / 2 - esc * (y - camY) * (H / 2)), w: Math.round(esc * ANCHO_RUTA * (W / 2)), esc };
  };
  let x = 0, dx = -base.curva * pct, maxY = H;
  const filas: { y: number; cx: number; w: number; esc: number; s: Segmento; clip: number; vuelta: number }[] = [];
  const asfalto = estilo.asfalto ?? "#3a3a46";
  const [b1, b2] = estilo.bordes ?? [tema.peligro, "#f2f2f2"];
  for (let n = 0; n < VISIBLES; n++) {
    const s = pista.segs[(baseI + n) % pista.segs.length];
    const vuelta = baseI + n >= pista.segs.length ? pista.largo : 0;
    const p1 = proyectar(s.y1, s.i * SEG + vuelta, cam.x * ANCHO_RUTA - x);
    const p2 = proyectar(s.y2, (s.i + 1) * SEG + vuelta, cam.x * ANCHO_RUTA - x - dx);
    x += dx; dx += s.curva;
    filas.push({ y: p1.y, cx: p1.x, w: p1.w, esc: p1.esc, s, clip: maxY, vuelta });
    if (p1.esc <= 0 || p2.y >= maxY || p2.y >= p1.y) continue;
    const oscuro = Math.floor(s.i / RUMBLE) % 2 === 0;
    g.fillStyle = oscuro ? mezclarColor(tema.fondo2, tema.primario, 0.3) : mezclarColor(tema.fondo2, tema.primario, 0.22);
    g.fillRect(-W, p2.y - 1, W * 3, p1.y - p2.y + 2);
    const poli = (aw: number, bw: number, color: string, ox = 0, ox2 = 0) => { g.fillStyle = color; g.beginPath(); g.moveTo(p1.x + ox - aw, p1.y); g.lineTo(p1.x + ox + aw, p1.y); g.lineTo(p2.x + ox2 + bw, p2.y - 1); g.lineTo(p2.x + ox2 - bw, p2.y - 1); g.fill(); };
    poli(p1.w * 1.15, p2.w * 1.15, oscuro ? b1 : b2);
    const esMeta = estilo.meta && s.i < 3;
    poli(p1.w, p2.w, esMeta ? (Math.floor(s.i) % 2 ? "#f2f2f2" : "#111") : s.control ? conAlfa(tema.acento, 0.8) : oscuro ? asfalto : mezclarColor(asfalto, "#ffffff", 0.04));
    if (oscuro) for (const c of [-1 / 3, 1 / 3]) poli(p1.w * 0.02, p2.w * 0.02, "#d8d8d8", p1.w * c * 2, p2.w * c * 2);
    maxY = p2.y;
  }
  // objetos agrupados por segmento
  const porSeg = new Map<number, Objeto[]>();
  for (const o of objetos) { const i = Math.floor(modPista(pista, o.z) / SEG); const l = porSeg.get(i); if (l) l.push(o); else porSeg.set(i, [o]); }
  for (let n = filas.length - 1; n >= 0; n--) {
    const f = filas[n];
    if (f.esc <= 0 || f.y > H + 60) continue;
    const lista = porSeg.get(f.s.i);
    if (!f.s.deco && !lista) continue;
    g.save(); g.beginPath(); g.rect(-W, -H, W * 3, f.clip + H); g.clip();
    if (f.s.deco) {
      const sx = f.cx + f.w * f.s.deco.x, tam = f.w * 0.5;
      if (tam > 1) {
        const t = f.s.deco.tipo;
        if (t === 0) { g.fillStyle = mezclarColor(tema.primario, "#000000", 0.3); g.beginPath(); g.moveTo(sx, f.y - tam * 1.6); g.lineTo(sx + tam * 0.5, f.y); g.lineTo(sx - tam * 0.5, f.y); g.fill(); }
        else if (t === 1) { g.fillStyle = mezclarColor(tema.secundario, "#000000", 0.2); g.fillRect(sx - tam * 0.06, f.y - tam * 1.4, tam * 0.12, tam * 1.4); g.fillStyle = tema.acento; g.fillRect(sx - tam * 0.25, f.y - tam * 1.5, tam * 0.5, tam * 0.15); }
        else if (t === 2) { g.fillStyle = conAlfa(tema.primario, 0.7); g.beginPath(); g.arc(sx, f.y - tam * 0.4, tam * 0.45, 0, 6.283); g.fill(); }
        else { g.fillStyle = "#e9e9ef"; g.fillRect(sx - tam * 0.9, f.y - tam * 0.5, tam * 1.8, tam * 0.5); g.fillStyle = tema.peligro; g.fillRect(sx - tam * 0.9, f.y - tam * 0.5, tam * 1.8, tam * 0.12); }
      }
    }
    if (lista) {
      lista.sort((a, b) => modPista(pista, b.z) - modPista(pista, a.z));
      for (const o of lista) { const ow = f.w; if (ow * 0.3 >= 2) o.dibujar(g, f.cx + f.w * o.x, f.y, ow); }
    }
    g.restore();
  }
}

/** Distancia hacia adelante (0..largo) de b respecto de a. */
export const adelante = (p: Pista, a: number, b: number) => modPista(p, b - a);
