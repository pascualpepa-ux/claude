import { conAlfa, mezclarColor } from "@/lib/temas";
import { brillo, rectRed, sinBrillo, texto } from "../runtime/dibujo";
import type { ModuloMotor } from "../runtime/tipos";
import { adelante, crearPista, dibujarPista, SEG, segDe, type Objeto } from "./pista3d";

const W = 800;
const H = 450;

interface Moto { z: number; x: number; vel: number; color: string; num: number; vueltas: number; lean: number }

/** Moto de pista vista de atrás: rueda, colín con número y piloto agachado. */
function dibujarMoto(g: CanvasRenderingContext2D, x: number, y: number, esc: number, color: string, casco: string, num: number, lean: number, caballito = 0) {
  g.save(); g.translate(x, y); g.scale(esc, esc); g.rotate(lean);
  g.fillStyle = "rgba(0,0,0,.4)"; g.beginPath(); g.ellipse(0, 2, 22, 5, 0, 0, 6.283); g.fill();
  if (caballito > 0.05) {
    // la rueda delantera asoma por arriba del piloto
    g.fillStyle = "#15151c"; rectRed(g, -6, -86 - caballito * 30, 12, 26, 6); g.fill();
    g.fillStyle = color; rectRed(g, -10, -66 - caballito * 24, 20, 14, 5); g.fill();
  }
  g.fillStyle = "#15151c"; rectRed(g, -8, -26, 16, 28, 7); g.fill(); // rueda trasera
  g.fillStyle = "#3a3a46"; g.fillRect(-12, -34, 24, 6); // escape y basculante
  g.fillStyle = color; g.beginPath(); g.moveTo(-16, -30); g.lineTo(16, -30); g.lineTo(12, -48); g.lineTo(-12, -48); g.closePath(); g.fill(); // colín
  g.fillStyle = "#fff"; g.font = "900 11px sans-serif"; g.textAlign = "center"; g.fillText(String(num), 0, -35);
  g.fillStyle = "#ff3355"; g.fillRect(-8, -30, 16, 3);
  // piloto agachado
  g.fillStyle = mezclarColor(color, "#000000", 0.35); g.beginPath(); g.ellipse(0, -60, 17 + caballito * 2, 14, 0, 0, 6.283); g.fill();
  g.fillStyle = mezclarColor(color, "#ffffff", 0.2); g.fillRect(-15, -64, 30, 4);
  g.strokeStyle = mezclarColor(color, "#000000", 0.35); g.lineWidth = 6; g.lineCap = "round";
  g.beginPath(); g.moveTo(-14, -60); g.lineTo(-24, -52); g.moveTo(14, -60); g.lineTo(24, -52); g.stroke();
  g.fillStyle = casco; g.beginPath(); g.arc(0, -76 - caballito * 6, 10, 0, 6.283); g.fill();
  g.fillStyle = conAlfa("#000000", 0.5); g.fillRect(-8, -78 - caballito * 6, 16, 4);
  g.restore();
}

/**
 * Moto Gran Premio: motos de velocidad en circuito. Inclinate en las curvas, agachate en las rectas
 * y peleá el podio. Modos: carrera, clasificación (vuelta rápida) y caballitos.
 */
const modulo: ModuloMotor = {
  ancho: W,
  alto: H,
  tactil: "lados",
  crear(api) {
    const { p, tema, rng } = api;
    const modo = p.modo;
    const pista = crearPista(p.semilla + p.mapa * 1231, modo === 2 ? { tramos: 18, curvaMax: 2.2, colinas: 0.5, controlCada: 9999 } : { tramos: 10 + p.mapa * 2, curvaMax: 4.5 + p.dificultad * 0.8, controlCada: 9999 });
    const velMax = SEG * 62 * (0.9 + p.velocidad * 0.15);
    const vueltasMeta = modo === 0 ? 3 : 1;
    const jug = { z: 0, x: 0, vel: 0, lean: 0, caido: 0, w: 0, vueltas: 0, choque: 0, agachado: false };
    const motos: Moto[] = [];
    const colores = [tema.peligro, tema.acento, tema.primario, "#e6e6e6", "#22c55e", "#f97316", "#3b82f6", "#a855f7", mezclarColor(tema.secundario, tema.peligro, 0.5)];
    if (modo === 0) for (let i = 0; i < 9; i++) motos.push({ z: (i + 1) * SEG * 3, x: i % 3 === 0 ? 0 : i % 3 === 1 ? -0.5 : 0.5, vel: 0, color: colores[i], num: 2 + Math.floor(rng() * 97), vueltas: 0, lean: 0 });
    const ritmo = motos.map((_, i) => (0.7 + i * 0.022 + rng() * 0.03) * (0.88 + p.mult * 0.1));
    const objetivoVuelta = modo === 1 ? 3 + pista.largo / (velMax * (0.66 + p.dificultad * 0.045)) : 0;
    const metaCaballito = 2600 + p.dificultad * 700;
    let reloj = modo === 2 ? 60 : 0;
    let tiempo = 0, anim = 0, terminado = false, posicion = 10, hudT = 0, racha = 0;

    const hud = () => {
      const d = [{ etiqueta: "Velocidad", valor: `${Math.round((jug.vel / velMax) * 310)} km/h` }];
      if (modo === 0) { d.push({ etiqueta: "Vuelta", valor: `${Math.min(vueltasMeta, jug.vueltas + 1)}/${vueltasMeta}` }); d.push({ etiqueta: "Puesto", valor: `${posicion}º` }); }
      if (modo === 1) { d.push({ etiqueta: "Tiempo", valor: tiempo.toFixed(1) }); d.push({ etiqueta: "Récord a batir", valor: objetivoVuelta.toFixed(1) }); }
      if (modo === 2) { d.push({ etiqueta: "Tiempo", valor: String(Math.max(0, Math.ceil(reloj))) }); d.push({ etiqueta: "Meta", valor: String(metaCaballito) }); }
      api.hud(d);
    };
    const terminar = (gano: boolean, mensaje: string) => { if (!terminado) { terminado = true; api.fin({ gano, mensaje }); } };
    const caer = (motivo: string) => {
      jug.caido = 2.2; jug.vel = 0; jug.w = 0; racha = 0;
      api.temblor(16); api.sonido.efecto("golpe"); api.particulas.explotar(W / 2, H - 60, "#c8a26b", 24, 260, 5);
      api.aviso(motivo, tema.peligro);
    };

    return {
      sonda: () => ({ x: jug.x, curva: segDe(pista, jug.z).curva, pct: jug.vel / velMax, lean: jug.lean, w: jug.w, caido: jug.caido > 0 }),
      actualizar(dt) {
        anim += dt;
        if (terminado) { jug.vel *= 0.985; jug.z += jug.vel * dt; jug.lean *= 0.95; return; }
        const e = api.entrada;
        tiempo += dt;
        if (modo === 2) { reloj -= dt; if (reloj <= 0) { terminar(api.puntos >= metaCaballito, api.puntos >= metaCaballito ? `¡${api.puntos} puntos de caballito!` : `Hiciste ${api.puntos} puntos. Necesitabas ${metaCaballito}.`); return; } }
        if (modo === 1 && tiempo > objetivoVuelta + 25) { terminar(false, "La vuelta se hizo demasiado larga."); return; }
        if (jug.caido > 0) {
          jug.caido -= dt;
          jug.x *= 0.9; jug.lean *= 0.9;
          if (jug.caido <= 0) { jug.x = 0; api.aviso("¡Otra vez arriba!", tema.acento); }
        } else {
          const pct = jug.vel / velMax;
          const fuera = Math.abs(jug.x) > 1;
          const frena = e.presionado("abajo") || e.presionado("b");
          const boton = e.presionado("a") || e.presionado("arriba");
          jug.agachado = modo !== 2 && boton;
          // inclinación
          const objetivo = e.eje("izq", "der") * (jug.agachado ? 0.7 : 1);
          jug.lean += (objetivo - jug.lean) * Math.min(1, dt * (jug.agachado ? 3 : 6));
          const tope = velMax * (jug.agachado ? 1.12 : 1) * (fuera ? 0.4 : 1) * (1 - Math.abs(jug.lean) * 0.12);
          if (frena) jug.vel -= velMax * 1.5 * dt;
          else jug.vel += velMax * 0.6 * dt * (1 - Math.min(0.9, pct * 0.55));
          if (jug.vel > tope) jug.vel -= velMax * (fuera ? 2.2 : 0.8) * dt;
          jug.vel = Math.max(0, jug.vel);
          const seg = segDe(pista, jug.z);
          jug.x += jug.lean * dt * 2.3 * Math.min(1, pct * 1.5 + 0.1);
          jug.x -= seg.curva * pct * pct * dt * 0.44;
          if (fuera && pct > 0.25) api.temblor(2);
          if (Math.abs(jug.x) > 1.75) caer("¡Te fuiste a la grava!");
          // caballito
          if (modo === 2 && jug.caido <= 0) {
            if (boton && pct > 0.15) jug.w += dt * (1 + pct * 0.6);
            else jug.w -= dt * 1.6;
            if (jug.w > 0.6) jug.w += dt * 0.5 * (jug.w - 0.6) * 3; // cuanto más alto, más se va para atrás
            jug.w = Math.max(0, jug.w);
            if (jug.w >= 1) { caer("¡Te diste vuelta!"); api.sumar(-300); }
            else if (jug.w > 0.3) {
              const zona = jug.w > 0.55 && jug.w < 0.9 ? 2 : 1;
              racha += dt;
              api.sumar(dt * 60 * zona * (0.5 + pct) * (1 + Math.min(2, racha * 0.25)));
            } else racha = 0;
          }
        }
        const antes = jug.z;
        jug.z += jug.vel * dt;
        if (Math.floor(jug.z / pista.largo) > Math.floor(antes / pista.largo)) {
          jug.vueltas++;
          if (modo === 1) { const gano = tiempo <= objetivoVuelta; api.fijarPuntos(Math.max(0, Math.round((objetivoVuelta - tiempo) * 200 + 1000))); terminar(gano, gano ? `¡Pole position! ${tiempo.toFixed(2)} s` : `Vuelta en ${tiempo.toFixed(2)} s. El récord era ${objetivoVuelta.toFixed(2)} s.`); return; }
          if (modo === 0) {
            if (jug.vueltas >= vueltasMeta) { api.fijarPuntos(api.puntos + (11 - posicion) * 100); terminar(posicion <= 3, posicion <= 3 ? `¡Terminaste ${posicion}º, al podio!` : `Terminaste ${posicion}º. Necesitabas el podio.`); return; }
            api.aviso(jug.vueltas === vueltasMeta - 1 ? "¡Última vuelta!" : `Vuelta ${jug.vueltas + 1}`, tema.acento); api.sonido.efecto("nivel");
          }
        }
        // rivales
        jug.choque = Math.max(0, jug.choque - dt);
        motos.forEach((m, i) => {
          const sm = segDe(pista, m.z);
          const lento = Math.abs(sm.curva) > 3.5 ? 0.9 : 1;
          const objetivoVel = velMax * ritmo[i] * lento;
          m.vel += (objetivoVel - m.vel) * Math.min(1, dt * 0.8);
          m.lean += (-sm.curva * 0.12 - m.lean) * Math.min(1, dt * 4);
          m.x += (-sm.curva * 0.03 - m.x * 0.4) * dt;
          for (const o of motos) if (o !== m && adelante(pista, m.z, o.z) < SEG * 2 && Math.abs(o.x - m.x) < 0.35) m.x += (m.x > o.x ? 1 : -1) * dt * 1.1;
          m.x = Math.max(-0.85, Math.min(0.85, m.x));
          const antesM = m.z;
          m.z += m.vel * dt;
          if (Math.floor(m.z / pista.largo) > Math.floor(antesM / pista.largo)) m.vueltas++;
          const d = adelante(pista, jug.z, m.z);
          if (jug.caido <= 0 && (d < SEG * 0.5 || d > pista.largo - SEG * 0.15) && Math.abs(m.x - jug.x) < 0.28 && jug.vel > m.vel && jug.choque <= 0) {
            jug.choque = 0.7; jug.vel = m.vel * 0.75; jug.x += jug.x > m.x ? 0.22 : -0.22;
            api.temblor(8); api.sonido.efecto("golpe");
          }
        });
        if (modo === 0) {
          const yo = jug.vueltas * pista.largo + (jug.z % pista.largo);
          posicion = 1 + motos.filter((m) => m.vueltas * pista.largo + (m.z % pista.largo) > yo).length;
          api.fijarPuntos(Math.floor(jug.z / 120) + (11 - posicion) * 30);
        }
        if (modo === 1) api.fijarPuntos(Math.floor(jug.z / 120));
        hudT -= dt; if (hudT <= 0) { hudT = 0.15; hud(); }
      },
      dibujar(g) {
        const objetos: Objeto[] = motos.map((m) => ({ z: m.z, x: m.x, dibujar: (gg, x, y, w) => dibujarMoto(gg, x, y, w / 260, m.color, "#f2f2f2", m.num, m.lean) }));
        // el horizonte se inclina con la moto
        g.save();
        g.translate(W / 2, H * 0.62); g.rotate(-jug.lean * 0.2); g.scale(1.12, 1.12); g.translate(-W / 2, -H * 0.62);
        dibujarPista(g, W, H, pista, tema, { z: jug.z, x: jug.x, altura: 850 }, objetos, { meta: modo !== 2, bordes: [tema.peligro, "#f2f2f2"] });
        g.restore();
        const pct = jug.vel / velMax;
        const bote = Math.sin(anim * 34) * pct;
        if (jug.caido > 0) {
          g.save(); g.translate(W / 2, H - 40); g.rotate(1.3);
          dibujarMoto(g, 0, 0, 1.25, tema.secundario, tema.acento, 46, 0);
          g.restore();
          texto(g, "¡Caída!", W / 2, H / 2 - 40, 34, tema.peligro);
        } else {
          if (jug.agachado) { g.fillStyle = conAlfa("#ffffff", 0.12); for (let i = 0; i < 8; i++) { const lx = ((i * 137 + anim * 900) % W); g.fillRect(lx, 120 + ((i * 53) % 200), 2, 40); } }
          dibujarMoto(g, W / 2, H - 14 + bote, 1.45, tema.secundario, tema.acento, 46, jug.lean * 0.55, jug.w);
        }
        // velocímetro e inclinación
        g.strokeStyle = conAlfa("#ffffff", 0.15); g.lineWidth = 8; g.beginPath(); g.arc(70, H - 50, 34, Math.PI * 0.75, Math.PI * 2.25); g.stroke();
        g.strokeStyle = jug.agachado ? tema.acento : tema.primario; g.beginPath(); g.arc(70, H - 50, 34, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * Math.min(1, pct / 1.12))); g.stroke();
        texto(g, String(Math.round(pct * 310)), 70, H - 52, 18, tema.texto);
        texto(g, `${Math.round(Math.abs(jug.lean) * 58)}°`, W - 70, H - 40, 20, Math.abs(jug.lean) > 0.8 ? tema.acento : tema.texto);
        if (modo === 0 && !terminado) texto(g, `${posicion}º`, W - 60, 40, 40, posicion <= 3 ? tema.acento : tema.texto);
        if (modo === 1) { const delta = tiempo - (objetivoVuelta * jug.z) / pista.largo; texto(g, `${delta <= 0 ? "−" : "+"}${Math.abs(delta).toFixed(2)}`, W / 2, 40, 28, delta <= 0 ? "#3ddc97" : tema.peligro); }
        if (modo === 2) {
          g.fillStyle = conAlfa("#ffffff", 0.15); g.fillRect(W - 40, 90, 14, 200);
          g.fillStyle = conAlfa("#3ddc97", 0.45); g.fillRect(W - 40, 90 + 200 * (1 - 0.9), 14, 200 * 0.35);
          const c = jug.w > 0.9 ? tema.peligro : jug.w > 0.55 ? "#3ddc97" : tema.acento;
          brillo(g, c, 12); g.fillStyle = c; g.fillRect(W - 46, 90 + 200 * (1 - Math.min(1, jug.w)) - 3, 26, 6); sinBrillo(g);
          texto(g, "Caballito", W - 33, 76, 12, tema.texto);
          if (anim < 4) texto(g, "Mantené ESPACIO para levantar la rueda · soltá antes de darte vuelta", W / 2, 40, 16, tema.texto);
        }
      },
    };
  },
};

export default modulo;
