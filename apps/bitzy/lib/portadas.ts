import { crearRng, entre, type Rng } from "./rng";
import { conAlfa, mezclarColor, temaPorId, type Tema } from "./temas";
import type { Juego } from "./catalogo/tipos";

/**
 * Portadas generadas por código (SVG, 320×200): mismo juego → misma portada.
 * Cada motor dibuja su escena y la temática pone colores y ambiente.
 */
const W = 320;
const H = 200;

function ambiente(t: Tema, rng: Rng): string {
  let s = "";
  const n = 26;
  for (let i = 0; i < n; i++) {
    const x = entre(rng, 0, W).toFixed(1);
    const y = entre(rng, 0, H).toFixed(1);
    const r = entre(rng, 0.6, 2.6).toFixed(1);
    const a = entre(rng, 0.25, 0.8).toFixed(2);
    switch (t.ambiente) {
      case "estrellas": s += `<circle cx="${x}" cy="${y}" r="${(+r * 0.6).toFixed(1)}" fill="#fff" opacity="${a}"/>`; break;
      case "burbujas": s += `<circle cx="${x}" cy="${y}" r="${(+r * 2.2).toFixed(1)}" fill="none" stroke="${t.primario}" stroke-width="1" opacity="${a}"/>`; break;
      case "nieve": s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${a}"/>`; break;
      case "brasas": s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${t.secundario}" opacity="${a}"/>`; break;
      case "hojas": s += `<ellipse cx="${x}" cy="${y}" rx="${(+r * 2).toFixed(1)}" ry="${r}" fill="${t.primario}" opacity="${a}" transform="rotate(${Math.floor(rng() * 180)} ${x} ${y})"/>`; break;
      case "lluvia": s += `<line x1="${x}" y1="${y}" x2="${(+x - 4).toFixed(1)}" y2="${(+y + 12).toFixed(1)}" stroke="${t.secundario}" stroke-width="1" opacity="${a}"/>`; break;
      case "pixeles": s += `<rect x="${x}" y="${y}" width="${(+r * 2).toFixed(1)}" height="${(+r * 2).toFixed(1)}" fill="${i % 2 ? t.primario : t.secundario}" opacity="${(+a * 0.6).toFixed(2)}"/>`; break;
      case "luciernagas": s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${t.acento}" opacity="${a}"/>`; break;
      case "polvo": s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${t.primario}" opacity="${(+a * 0.5).toFixed(2)}"/>`; break;
      case "niebla": s += `<ellipse cx="${x}" cy="${y}" rx="${(+r * 18).toFixed(0)}" ry="${(+r * 4).toFixed(0)}" fill="#fff" opacity="${(+a * 0.07).toFixed(3)}"/>`; break;
    }
  }
  return s;
}

const glow = (c: string) => `filter="url(#g)" style="color:${c}"`;

function escena(motor: string, t: Tema, rng: Rng, mapa: number): string {
  const p = t.primario, s2 = t.secundario, a = t.acento, d = t.peligro;
  switch (motor) {
    case "serpiente": {
      let path = "";
      let x = 40 + rng() * 30, y = 70 + rng() * 60;
      const pts: string[] = [];
      for (let i = 0; i < 9; i++) { pts.push(`${x.toFixed(0)},${y.toFixed(0)}`); x += 26; y += Math.sin(i * 1.1 + mapa) * 26; }
      path = `<polyline points="${pts.join(" ")}" fill="none" stroke="${p}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" ${glow(p)}/>`;
      const [hx, hy] = pts[pts.length - 1].split(",").map(Number);
      return `${path}<circle cx="${hx}" cy="${hy}" r="14" fill="${s2}"/><circle cx="${hx + 4}" cy="${hy - 4}" r="3" fill="#111"/><circle cx="${Math.min(W - 24, hx + 40)}" cy="${Math.max(30, Math.min(H - 20, hy + Math.round(rng() * 40 - 20)))}" r="9" fill="${d}" ${glow(d)}/>`;
    }
    case "corredor": {
      let s = `<rect x="0" y="150" width="${W}" height="50" fill="${conAlfa(p, 0.25)}"/><line x1="0" y1="150" x2="${W}" y2="150" stroke="${p}" stroke-width="3"/>`;
      for (let i = 0; i < 3; i++) { const ox = 150 + i * 60 + rng() * 20; s += `<rect x="${ox}" y="${120 + rng() * 10}" width="18" height="40" rx="3" fill="${d}"/>`; }
      s += `<g transform="translate(70 96)" ${glow(s2)}><circle cx="14" cy="8" r="9" fill="${s2}"/><path d="M14 18 L10 38 L0 52 M10 38 L22 52 M12 24 L-2 30 M12 24 L28 18" stroke="${s2}" stroke-width="6" stroke-linecap="round" fill="none"/></g>`;
      for (let i = 0; i < 5; i++) s += `<circle cx="${120 + i * 34}" cy="${70 + Math.sin(i) * 10}" r="6" fill="${a}"/>`;
      return s;
    }
    case "plataformas": {
      let s = "";
      for (let i = 0; i < 5; i++) { const px = 10 + i * 64 + rng() * 10; const py = 170 - i * 22 - rng() * 14; s += `<rect x="${px}" y="${py}" width="${50 + rng() * 20}" height="14" rx="4" fill="${p}" opacity="0.9"/>`; if (i % 2) s += `<path d="M${px + 20} ${py} l6 -9 l6 9z" fill="${a}"/>`; }
      s += `<rect x="70" y="118" width="26" height="26" rx="6" fill="${s2}" ${glow(s2)}/><circle cx="88" cy="128" r="3" fill="#111"/>`;
      s += `<line x1="292" y1="40" x2="292" y2="88" stroke="#fff" stroke-width="3"/><path d="M292 40 l22 8 l-22 8z" fill="${a}"/>`;
      return s;
    }
    case "naves": {
      let s = "";
      for (let i = 0; i < 6; i++) { const ex = 40 + i * 48 + rng() * 10; const ey = 30 + (i % 2) * 26 + rng() * 10; s += `<path d="M${ex} ${ey} l12 -8 l12 8 l-6 10 h-12z" fill="${d}"/>`; }
      for (let i = 0; i < 5; i++) s += `<rect x="${158}" y="${70 + i * 16}" width="4" height="10" rx="2" fill="${a}"/>`;
      s += `<path d="M160 120 l26 50 l-26 -10 l-26 10z" fill="${p}" ${glow(p)}/><circle cx="160" cy="146" r="5" fill="${s2}"/>`;
      return s;
    }
    case "rompebloques": {
      let s = "";
      const cols = [p, s2, a, d];
      for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) if (rng() > 0.15) s += `<rect x="${14 + c * 33}" y="${20 + r * 16}" width="30" height="12" rx="3" fill="${cols[(r + mapa) % 4]}" opacity="0.92"/>`;
      s += `<rect x="120" y="176" width="80" height="10" rx="5" fill="#fff"/><circle cx="${150 + rng() * 40}" cy="140" r="7" fill="#fff" ${glow("#fff")}/>`;
      return s;
    }
    case "defensa": {
      const s = `<path d="M-10 60 H110 V150 H220 V40 H330" fill="none" stroke="${conAlfa(s2, 0.55)}" stroke-width="26" stroke-linejoin="round"/>`;
      let t2 = "";
      const torres = [[70, 110], [160, 110], [260, 90], [180, 60]];
      for (const [x, y] of torres) t2 += `<circle cx="${x}" cy="${y}" r="15" fill="${p}" ${glow(p)}/><rect x="${x - 3}" y="${y - 22}" width="6" height="16" fill="${a}"/>`;
      for (let i = 0; i < 4; i++) t2 += `<circle cx="${20 + i * 26}" cy="60" r="7" fill="${d}"/>`;
      return s + t2;
    }
    case "gemas": {
      let s = "";
      const cols = [p, s2, a, d, "#ffffff"];
      for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
        const x = 52 + c * 36, y = 36 + r * 36; const col = cols[Math.floor(rng() * cols.length)];
        s += `<path d="M${x} ${y - 13} l13 13 l-13 13 l-13 -13z" fill="${col}" opacity="0.95"/><path d="M${x} ${y - 13} l13 13 h-13z" fill="#fff" opacity="0.25"/>`;
      }
      return s;
    }
    case "carreras": {
      let s = `<path d="M130 70 L190 70 L300 200 L20 200 Z" fill="${conAlfa("#000000", 0.45)}"/>`;
      for (let i = 0; i < 4; i++) s += `<rect x="${157 - i * 2}" y="${80 + i * 30}" width="${6 + i * 4}" height="${10 + i * 6}" fill="${a}"/>`;
      s += `<rect x="0" y="62" width="${W}" height="10" fill="${conAlfa(p, 0.4)}"/>`;
      s += `<g ${glow(s2)}><rect x="128" y="150" width="64" height="34" rx="9" fill="${s2}"/><rect x="138" y="140" width="44" height="18" rx="5" fill="${mezclarColor(s2, "#000000", 0.35)}"/><rect x="122" y="174" width="12" height="14" rx="3" fill="#111"/><rect x="186" y="174" width="12" height="14" rx="3" fill="#111"/></g>`;
      s += `<rect x="${90 + rng() * 30}" y="98" width="24" height="16" rx="4" fill="${d}"/>`;
      return s;
    }
    case "ritmo": {
      let s = "";
      const cols = [p, s2, a, d];
      for (let i = 0; i < 4; i++) {
        s += `<rect x="${70 + i * 46}" y="0" width="40" height="${H}" fill="${conAlfa(cols[i], 0.12)}"/>`;
        for (let k = 0; k < 3; k++) if (rng() > 0.3) s += `<rect x="${74 + i * 46}" y="${20 + k * 50 + rng() * 20}" width="32" height="12" rx="6" fill="${cols[i]}" ${glow(cols[i])}/>`;
      }
      s += `<rect x="64" y="160" width="192" height="4" fill="#fff" opacity="0.8"/>`;
      return s;
    }
    case "hockey": {
      let s = `<rect x="30" y="22" width="260" height="156" rx="30" fill="${conAlfa("#ffffff", 0.06)}" stroke="${p}" stroke-width="3"/>`;
      s += `<line x1="160" y1="22" x2="160" y2="178" stroke="${p}" stroke-width="2" opacity="0.6"/><circle cx="160" cy="100" r="26" fill="none" stroke="${p}" stroke-width="2" opacity="0.6"/>`;
      s += `<rect x="24" y="76" width="8" height="48" fill="${a}"/><rect x="288" y="76" width="8" height="48" fill="${a}"/>`;
      s += `<circle cx="90" cy="${90 + rng() * 20}" r="16" fill="${s2}" ${glow(s2)}/><circle cx="236" cy="${90 + rng() * 20}" r="16" fill="${d}" ${glow(d)}/><circle cx="${150 + rng() * 30}" cy="${80 + rng() * 40}" r="8" fill="#fff"/>`;
      return s;
    }
    case "fuga": {
      let s = `<rect width="${W}" height="${H}" fill="#0a0a12" opacity=".55"/>`;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
        const x = 8 + i * 80, y = 6 + j * 68;
        s += `<rect x="${x}" y="${y}" width="56" height="46" fill="${mezclarColor(t.fondo2, s2, 0.25)}"/>`;
        for (let k = 0; k < 4; k++) if (rng() < 0.55) s += `<rect x="${x + 6 + (k % 2) * 26}" y="${y + 6 + Math.floor(k / 2) * 20}" width="8" height="8" fill="${a}" opacity=".7"/>`;
      }
      s += `<line x1="0" y1="${62 + 6}" x2="${W}" y2="68" stroke="#ffd166" stroke-width="2" stroke-dasharray="10 10" opacity=".6"/><line x1="0" y1="136" x2="${W}" y2="136" stroke="#ffd166" stroke-width="2" stroke-dasharray="10 10" opacity=".6"/>`;
      s += `<circle cx="210" cy="136" r="46" fill="#ff2a4d" opacity=".16"/><circle cx="268" cy="132" r="40" fill="#3b82f6" opacity=".16"/>`;
      s += `<g transform="translate(130 134)" ${glow(s2)}><rect x="-22" y="-11" width="44" height="22" rx="7" fill="${s2}"/><rect x="-6" y="-8" width="15" height="16" fill="#000" opacity=".5"/></g>`;
      for (const [x, y] of [[214, 130], [270, 140]]) s += `<g transform="translate(${x} ${y})"><rect x="-21" y="-11" width="42" height="22" rx="7" fill="#e9eef7"/><rect x="-4" y="-9" width="5" height="7" fill="#ff2a4d"/><rect x="-4" y="2" width="5" height="7" fill="#3b82f6"/></g>`;
      s += `<text x="${W - 14}" y="30" text-anchor="end" font-family="sans-serif" font-size="22" fill="#ffd166">★★★<tspan fill="#ffffff" opacity=".35">☆☆</tspan></text>`;
      s += `<circle cx="${60 + rng() * 40}" cy="70" r="9" fill="${a}"/><text x="${70 + rng() * 0}" y="74" font-size="11" font-weight="900" fill="${t.fondo}" text-anchor="middle" font-family="sans-serif"></text>`;
      return s;
    }
    case "montana": {
      let path = "M0 200 ";
      const pts: [number, number][] = [];
      for (let x = 0; x <= W; x += 10) { const y = 140 - Math.sin(x * 0.018 + mapa) * 30 - Math.sin(x * 0.041 + mapa * 2) * 12; pts.push([x, y]); path += `L${x} ${y.toFixed(1)} `; }
      path += `L${W} 200 Z`;
      const [cx, cy] = pts[13];
      const [nx, ny] = pts[16];
      const ang = (Math.atan2(ny - cy, nx - cx) * 180) / Math.PI;
      return `<path d="${path}" fill="${mezclarColor(t.fondo2, s2, 0.3)}"/><path d="${path.replace(/Z$/, "")}" fill="none" stroke="${p}" stroke-width="6"/>
<g transform="translate(${cx + 10} ${cy - 22}) rotate(${ang.toFixed(1)})" ${glow(s2)}><path d="M-34 6 L-30 -6 L-8 -8 L4 -20 L20 -20 L26 -8 L36 -4 L36 8 Z" fill="${s2}"/><path d="M6 -17 L18 -17 L22 -9 L3 -9Z" fill="#bfe9ff"/><circle cx="-22" cy="12" r="10" fill="#15151c"/><circle cx="24" cy="12" r="10" fill="#15151c"/><circle cx="-22" cy="12" r="4" fill="#999"/><circle cx="24" cy="12" r="4" fill="#999"/></g>
<rect x="${250 + rng() * 30}" y="70" width="18" height="24" rx="3" fill="${d}"/><circle cx="210" cy="70" r="6" fill="${a}"/><circle cx="226" cy="64" r="6" fill="${a}"/>`;
    }
    case "derrape": {
      const rx = 115 + rng() * 15, ry = 62 + rng() * 10;
      let s = `<ellipse cx="160" cy="100" rx="${rx + 16}" ry="${ry + 16}" fill="none" stroke="#f2f2f2" stroke-width="40" stroke-dasharray="14 14"/><ellipse cx="160" cy="100" rx="${rx}" ry="${ry}" fill="none" stroke="#3b3b48" stroke-width="40"/>`;
      s += `<ellipse cx="160" cy="100" rx="${rx}" ry="${ry}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="10 12" opacity=".5"/>`;
      const autos = [[0.9, s2], [1.35, d], [1.6, a]] as const;
      for (const [k, c] of autos) { const x = 160 + Math.cos(k) * rx, y = 100 + Math.sin(k) * ry; const ang = (Math.atan2(Math.cos(k) * ry, -Math.sin(k) * rx) * 180) / Math.PI; s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(0)})" ${c === s2 ? glow(s2) : ""}><rect x="-14" y="-7" width="28" height="14" rx="4" fill="${c}"/><rect x="-3" y="-5" width="9" height="10" fill="#000" opacity=".5"/></g>`; }
      s += `<path d="M${160 + Math.cos(0.9) * rx - 30} ${100 + Math.sin(0.9) * ry - 18} q 20 6 26 16" stroke="#111" stroke-width="3" fill="none" opacity=".5"/>`;
      return s;
    }
    case "estacionar": {
      let s = `<rect width="${W}" height="${H}" fill="#2b2d36" opacity=".55"/>`;
      const libre = 2 + Math.floor(rng() * 5);
      const cols = [d, a, p, "#e5e7eb", "#64748b"];
      for (let k = 0; k < 9; k++) {
        const x = 14 + k * 34;
        s += `<line x1="${x}" y1="10" x2="${x}" y2="80" stroke="#fff" stroke-width="2" opacity=".6"/>`;
        if (k === libre) s += `<rect x="${x + 3}" y="14" width="28" height="62" fill="${a}" opacity=".25" stroke="${a}" stroke-width="2" stroke-dasharray="5 4"/><text x="${x + 17}" y="52" font-family="sans-serif" font-weight="900" font-size="18" fill="${a}" text-anchor="middle">P</text>`;
        else s += `<rect x="${x + 5}" y="${20 + rng() * 6}" width="24" height="48" rx="6" fill="${cols[k % cols.length]}"/>`;
      }
      const lx = 14 + libre * 34 + 17;
      s += `<g transform="translate(${lx + 40} 140) rotate(-60)" ${glow(s2)}><rect x="-26" y="-13" width="52" height="26" rx="7" fill="${s2}"/><rect x="-4" y="-9" width="16" height="18" fill="#000" opacity=".5"/></g>`;
      s += `<path d="M${lx + 20} 120 Q ${lx} 100 ${lx} 84" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="6 5" opacity=".7"/>`;
      return s;
    }
    case "electrico": {
      let s = `<rect width="${W}" height="${H}" fill="#0a0a12" opacity=".55"/>`;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
        const x = 8 + i * 80, y = 6 + j * 68;
        s += `<rect x="${x}" y="${y}" width="56" height="46" fill="${mezclarColor(t.fondo2, s2, 0.25)}"/>`;
        for (let k = 0; k < 4; k++) if (rng() < 0.55) s += `<rect x="${x + 6 + (k % 2) * 26}" y="${y + 6 + Math.floor(k / 2) * 20}" width="8" height="8" fill="${a}" opacity=".7"/>`;
      }
      for (const [x, y] of [[60, 136], [250, 68]]) s += `<g transform="translate(${x} ${y})"><rect x="-21" y="-11" width="42" height="22" rx="7" fill="#e9eef7"/><rect x="-4" y="-9" width="5" height="7" fill="#ff2a4d"/><rect x="-4" y="2" width="5" height="7" fill="#3b82f6"/></g><circle cx="${x}" cy="${y}" r="40" fill="#ff2a4d" opacity=".12"/>`;
      s += `<ellipse cx="${178}" cy="${128}" rx="30" ry="14" fill="#000" opacity=".35"/>`;
      s += `<g transform="translate(150 96) rotate(-20) scale(1.6)" ${glow(s2)}><path d="M-22 -4 L-36 0 L-22 4Z M-22 -10 L-34 -7 L-22 -3Z" fill="#7dd3fc" opacity=".9"/><path d="M-22 -10 Q-24 0 -22 10 L14 11 Q25 8 25 0 Q25 -8 14 -11Z" fill="${s2}"/><rect x="-10" y="-8" width="15" height="16" rx="4" fill="#111"/><path d="M6 -8 L10 -7 L10 7 L6 8Z" fill="#bfe9ff" opacity=".7"/></g>`;
      s += `<g transform="translate(268 150)"><ellipse rx="20" ry="12" fill="#1f2a44"/><rect x="-44" y="-3" width="28" height="6" fill="#1f2a44"/><line x1="-34" y1="0" x2="34" y2="0" stroke="#ddd" stroke-width="3" opacity=".6"/><line x1="0" y1="-34" x2="0" y2="34" stroke="#ddd" stroke-width="3" opacity=".6"/></g>`;
      s += `<text x="${W - 14}" y="30" text-anchor="end" font-family="sans-serif" font-size="22" fill="#ffd166">★★★★<tspan fill="#ffffff" opacity=".35">☆</tspan></text>`;
      return s;
    }
    case "motogp": {
      const lean = (rng() - 0.5) * 30;
      let s = `<g transform="rotate(${(-lean * 0.4).toFixed(1)} 160 140)"><path d="M-40 230 L120 96 L200 96 L360 230 Z" fill="#33343e"/><path d="M120 96 L-40 230 L-60 230 L112 96 Z" fill="${d}"/><path d="M200 96 L360 230 L380 230 L208 96 Z" fill="#f2f2f2"/></g>`;
      s += `<g transform="translate(${118 + rng() * 80} 110) scale(.35)"><ellipse cx="0" cy="-60" rx="17" ry="14" fill="${a}"/><circle cx="0" cy="-78" r="10" fill="#fff"/><rect x="-8" y="-26" width="16" height="28" rx="7" fill="#111"/></g>`;
      s += `<g transform="translate(160 196) rotate(${lean.toFixed(1)})" ${glow(s2)}><rect x="-10" y="-34" width="20" height="36" rx="9" fill="#15151c"/><path d="M-20 -40 L20 -40 L15 -62 L-15 -62 Z" fill="${s2}"/><text x="0" y="-46" font-family="sans-serif" font-weight="900" font-size="13" fill="#fff" text-anchor="middle">46</text><ellipse cx="0" cy="-80" rx="22" ry="18" fill="${s2}" opacity=".8"/><path d="M-18 -80 L-32 -68 M18 -80 L32 -68" stroke="${s2}" stroke-width="8" stroke-linecap="round"/><circle cx="0" cy="-100" r="13" fill="${a}"/><rect x="-10" y="-103" width="20" height="5" fill="#000" opacity=".5"/></g>`;
      return s;
    }
    default:
      return `<circle cx="160" cy="100" r="40" fill="${p}" ${glow(p)}/>`;
  }
}

function escapar(t: string) {
  return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function portadaSvg(j: Pick<Juego, "motor" | "tema" | "semilla" | "mapa" | "dificultad" | "nombre">, opciones: { titulo?: boolean } = {}): string {
  const t = temaPorId(j.tema);
  const rng = crearRng(j.semilla);
  const ang = Math.floor(rng() * 360);
  const titulo = opciones.titulo
    ? `<rect x="0" y="${H - 46}" width="${W}" height="46" fill="url(#sombra)"/><text x="14" y="${H - 16}" font-family="Outfit, system-ui, sans-serif" font-weight="800" font-size="19" fill="#fff">${escapar(j.nombre.length > 30 ? j.nombre.slice(0, 29) + "…" : j.nombre)}</text>`
    : "";
  const puntos = Array.from({ length: 5 }, (_, i) => `<circle cx="${W - 14 - i * 9}" cy="12" r="3" fill="${i < j.dificultad + 1 ? t.acento : "rgba(255,255,255,.25)"}"/>`).reverse().join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><linearGradient id="f" gradientTransform="rotate(${ang} .5 .5)"><stop offset="0" stop-color="${t.fondo}"/><stop offset="1" stop-color="${t.fondo2}"/></linearGradient><radialGradient id="l" cx="${(0.3 + rng() * 0.4).toFixed(2)}" cy="0.35" r="0.7"><stop offset="0" stop-color="${t.primario}" stop-opacity="0.28"/><stop offset="1" stop-color="${t.primario}" stop-opacity="0"/></radialGradient><linearGradient id="sombra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.75"/></linearGradient><filter id="g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect width="${W}" height="${H}" fill="url(#f)"/><rect width="${W}" height="${H}" fill="url(#l)"/>${ambiente(t, rng)}${escena(j.motor, t, rng, j.mapa)}${puntos}${titulo}</svg>`;
}

export const urlPortada = (id: string) => `/api/portada/${id}`;

const MOTOR_POR_GENERO: Record<string, string> = { esquivar: "naves", disparos: "naves", plataformas: "plataformas", atrapar: "gemas" };

/** Portada de un juego de la comunidad (generada a partir de su estilo y título). */
export function portadaComunidadSvg(j: { id: string; titulo: string; estilo: string; genero: string }, conTitulo = true): string {
  return portadaSvg({ motor: MOTOR_POR_GENERO[j.genero] ?? "naves", tema: j.estilo, semilla: hashSimple(j.id), mapa: 2, dificultad: 1, nombre: j.titulo }, { titulo: conTitulo });
}

function hashSimple(t: string) {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return h >>> 0;
}
