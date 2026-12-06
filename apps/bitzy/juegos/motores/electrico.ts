import { conAlfa, mezclarColor } from "@/lib/temas";
import { brillo, rectRed, sinBrillo, texto } from "../runtime/dibujo";
import type { ModuloMotor } from "../runtime/tipos";
import { adelante, crearPista, dibujarPista, modPista, SEG, segDe, type Objeto } from "./pista3d";

const W = 800;
const H = 450;
const POR_KM = SEG * 50;
const META_ARRANCADA = 600 * SEG; // "400 metros"

interface Auto { z: number; x: number; vel: number; color: string; rival: boolean }

/**
 * Roadster eléctrico: un descapotable eléctrico de dos plazas.
 * Modos: arrancada contra un rival, autonomía (llegar lejos sin quedarte sin batería) y contrarreloj.
 */
const modulo: ModuloMotor = {
  ancho: W,
  alto: H,
  tactil: "lados",
  crear(api) {
    const { p, tema, rng } = api;
    const modo = p.modo;
    const pista = crearPista(p.semilla + p.mapa * 977, modo === 0 ? { tramos: 16, curvaMax: 0, recta: true, colinas: 0.6 } : { tramos: 12 + p.mapa * 2, curvaMax: 4 + p.dificultad, controlCada: modo === 1 ? 170 : 140 });
    const velMax = SEG * 60 * (0.9 + p.velocidad * 0.15);
    const jug = { z: 0, x: modo === 0 ? -0.45 : 0, vel: 0, bat: 100, boost: false, choque: 0, salida: 0 };
    let cuenta = modo === 0 ? 3.2 : 0;
    let verde = modo !== 0;
    let tiempoVerde = 0;
    let reloj = modo === 2 ? 30 - p.dificultad * 1.5 : 0;
    let dist = 0, anim = 0, terminado = false, ultimoControl = -1, hudT = 0;
    const autos: Auto[] = [];
    const colores = [tema.peligro, tema.acento, tema.primario, "#e6e6e6", mezclarColor(tema.secundario, tema.peligro, 0.5), "#22262e"];
    const rival = { z: 0, x: 0.45, vel: 0, fuerza: 0.8 + p.dificultad * 0.07 * p.mult, reaccion: 0.35 - p.dificultad * 0.05 };
    if (modo !== 0) {
      const n = modo === 1 ? 22 + p.dificultad * 5 : 10 + p.dificultad * 3;
      for (let i = 0; i < n; i++) autos.push({ z: 3000 + rng() * (pista.largo - 6000), x: (Math.floor(rng() * 3) - 1) * 0.6, vel: velMax * (0.25 + rng() * 0.3), color: colores[Math.floor(rng() * colores.length)], rival: false });
    }
    // rayos de carga sobre la ruta (modo autonomía)
    const rayos: { z: number; x: number; vivo: boolean }[] = [];
    if (modo === 1) for (let z = 4000; z < pista.largo - 2000; z += SEG * (22 + Math.floor(rng() * 18))) rayos.push({ z, x: (Math.floor(rng() * 3) - 1) * 0.6, vivo: true });

    const kmh = () => Math.round((jug.vel / velMax) * 250);
    const hud = () => {
      const d = [{ etiqueta: "Velocidad", valor: `${kmh()} km/h` }, { etiqueta: "Batería", valor: `${Math.ceil(jug.bat)}%` }];
      if (modo === 0) d.push({ etiqueta: "Metros", valor: String(Math.min(400, Math.floor((jug.z / META_ARRANCADA) * 400))) });
      if (modo === 1) d.push({ etiqueta: "Km", valor: `${(dist / POR_KM).toFixed(1)}/40` });
      if (modo === 2) d.push({ etiqueta: "Tiempo", valor: String(Math.max(0, Math.ceil(reloj))) });
      api.hud(d);
    };

    const terminar = (gano: boolean, mensaje: string) => { if (terminado) return; terminado = true; api.fin({ gano, mensaje }); };

    return {
      sonda: () => ({ x: jug.x, curva: segDe(pista, jug.z).curva, pct: jug.vel / velMax, bat: jug.bat, verde, cuenta }),
      actualizar(dt) {
        anim += dt;
        const e = api.entrada;
        if (terminado) { jug.vel *= 0.985; jug.z += jug.vel * dt; return; }
        // semáforo de la arrancada
        if (!verde) {
          const antes = Math.ceil(cuenta);
          cuenta -= dt;
          if (Math.ceil(cuenta) !== antes && cuenta > 0) api.sonido.efecto("tic");
          if (e.pulsado("a") || e.pulsado("arriba")) { terminar(false, "¡Largada en falso! Saliste antes de la luz verde."); return; }
          if (cuenta <= 0) { verde = true; api.sonido.efecto("nivel"); api.aviso("¡VERDE!", "#3ddc97"); }
          hudT -= dt; if (hudT <= 0) { hudT = 0.2; hud(); }
          return;
        }
        if (modo === 0) {
          tiempoVerde += dt;
          if (jug.salida === 0 && (e.pulsado("a") || e.pulsado("arriba"))) {
            const r = tiempoVerde;
            jug.salida = r < 0.25 ? 1.5 : r < 0.6 ? 1.15 : 1;
            api.aviso(r < 0.25 ? "¡Salida perfecta!" : r < 0.6 ? "Buena salida" : "Salida lenta", tema.acento);
          }
          if (jug.salida === 0 && tiempoVerde > 1.2) jug.salida = 0.85;
        }
        const pct = jug.vel / velMax;
        const fuera = Math.abs(jug.x) > 1;
        const frena = e.presionado("abajo") || e.presionado("b");
        jug.boost = (e.presionado("a") || e.presionado("arriba")) && jug.bat > 0 && (modo !== 0 || jug.salida > 0);
        jug.choque = Math.max(0, jug.choque - dt);
        const sinBateria = modo === 1 && jug.bat <= 0;
        const tope = velMax * (jug.boost ? 1.4 : 1) * (fuera ? 0.45 : 1) * (sinBateria ? 0.35 : 1);
        if (frena) {
          jug.vel -= velMax * 1.6 * dt;
          if (modo === 1 && jug.vel > 0) jug.bat = Math.min(100, jug.bat + dt * 5 * pct); // frenado regenerativo
        } else if (modo !== 0 || jug.salida > 0) {
          const torque = modo === 0 ? 1 + (jug.salida - 1) * Math.max(0, 1 - tiempoVerde / 2.5) : 1;
          jug.vel += velMax * (jug.boost ? 1.3 : modo === 0 ? 0.9 : 0.6) * torque * dt * (1 - Math.min(0.9, pct * 0.55));
        }
        if (jug.vel > tope) jug.vel -= velMax * (fuera ? 2 : 0.8) * dt;
        jug.vel = Math.max(0, jug.vel);
        // batería
        if (modo === 0) { if (jug.boost) jug.bat = Math.max(0, jug.bat - dt * 28); }
        else if (modo === 1) jug.bat = Math.max(0, jug.bat - dt * (0.5 + 1.7 * pct * pct) * (jug.boost ? 3.5 : 1) * (0.8 + p.dificultad * 0.1));
        else if (jug.boost) jug.bat = Math.max(0, jug.bat - dt * 22);
        // dirección
        const seg = segDe(pista, jug.z);
        jug.x += e.eje("izq", "der") * dt * 2.4 * Math.min(1, pct * 1.6 + 0.1);
        jug.x -= seg.curva * pct * pct * dt * 0.42;
        jug.x = Math.max(-2.4, Math.min(2.4, jug.x));
        if (fuera && pct > 0.3) api.temblor(2);
        const antes = jug.z;
        jug.z += jug.vel * dt;
        dist += jug.vel * dt;
        // fin de cada modo
        if (modo === 0) {
          const antesR = rival.z;
          if (tiempoVerde > rival.reaccion) { const pr = rival.vel / velMax; rival.vel += velMax * 0.9 * rival.fuerza * dt * (1 - Math.min(0.9, pr * 0.55)); rival.vel = Math.min(rival.vel, velMax * (0.78 + rival.fuerza * 0.24)); }
          rival.z += rival.vel * dt;
          if (rival.z >= META_ARRANCADA && antesR < META_ARRANCADA && jug.z < META_ARRANCADA) api.aviso("El rival cruzó la meta", tema.peligro);
          if (jug.z >= META_ARRANCADA) {
            const gano = rival.z < META_ARRANCADA || antes >= META_ARRANCADA;
            api.sumar(Math.max(0, Math.round(3000 - tiempoVerde * 100)));
            terminar(gano, gano ? `¡Ganaste la arrancada en ${tiempoVerde.toFixed(2)} s!` : `El rival llegó primero. Tu tiempo: ${tiempoVerde.toFixed(2)} s.`);
            return;
          }
        } else if (modo === 1) {
          if (dist / POR_KM >= 40) { api.sumar(Math.round(jug.bat * 20)); terminar(true, `¡Llegaste a 40 km con ${Math.ceil(jug.bat)}% de batería!`); return; }
          if (sinBateria && jug.vel < velMax * 0.05) { terminar(false, `Te quedaste sin batería a los ${(dist / POR_KM).toFixed(1)} km.`); return; }
        } else {
          reloj -= dt;
          if (Math.floor(jug.z / pista.largo) > Math.floor(antes / pista.largo)) { api.sumar(Math.round(reloj * 100)); terminar(true, "¡Vuelta completa a tiempo!"); return; }
          if (reloj <= 0) { terminar(false, "Se acabó el tiempo."); return; }
        }
        // estaciones de carga / puntos de control
        const sI = Math.floor(modPista(pista, jug.z) / SEG);
        if (pista.segs[sI].control && sI !== ultimoControl && modo !== 0) {
          ultimoControl = sI;
          if (modo === 1) { jug.bat = Math.min(100, jug.bat + 30); api.aviso("⚡ Supercargador +30%", tema.acento); }
          else { const extra = 14 - p.dificultad; reloj += extra; jug.bat = Math.min(100, jug.bat + 40); api.aviso(`+${extra} s · ⚡ +40%`, tema.acento); }
          api.sonido.efecto("moneda");
        }
        for (const r of rayos) {
          if (!r.vivo) continue;
          const d = adelante(pista, jug.z, r.z);
          if ((d < SEG * 0.8 || d > pista.largo - SEG * 0.3) && Math.abs(r.x - jug.x) < 0.4) { r.vivo = false; jug.bat = Math.min(100, jug.bat + 8); api.sumar(50); api.sonido.efecto("moneda"); }
        }
        for (const a of autos) {
          a.z = modPista(pista, a.z + a.vel * dt);
          const d = adelante(pista, jug.z, a.z);
          if ((d < SEG * 0.6 || d > pista.largo - SEG * 0.2) && Math.abs(a.x - jug.x) < 0.42 && jug.vel > a.vel && jug.choque <= 0) {
            jug.vel = a.vel * 0.7; jug.choque = 0.6; jug.x += jug.x > a.x ? 0.25 : -0.25;
            if (modo === 1) jug.bat = Math.max(0, jug.bat - 6);
            api.temblor(10); api.sonido.efecto("golpe"); api.particulas.explotar(W / 2, H - 70, a.color, 14, 220, 4);
          }
        }
        api.fijarPuntos(Math.floor(dist / 100));
        hudT -= dt; if (hudT <= 0) { hudT = 0.15; hud(); }
      },
      dibujar(g) {
        const objetos: Objeto[] = [];
        const dibAuto = (color: string) => (gg: CanvasRenderingContext2D, x: number, y: number, w: number) => {
          const aw = w * 0.32, ah = aw * 0.55;
          gg.fillStyle = "rgba(0,0,0,.35)"; gg.fillRect(x - aw / 2, y - ah * 0.15, aw, ah * 0.2);
          gg.fillStyle = color; rectRed(gg, x - aw / 2, y - ah, aw, ah * 0.85, aw * 0.12); gg.fill();
          gg.fillStyle = conAlfa("#000000", 0.45); gg.fillRect(x - aw * 0.32, y - ah * 0.95, aw * 0.64, ah * 0.3);
          gg.fillStyle = "#ff3355"; gg.fillRect(x - aw * 0.45, y - ah * 0.45, aw * 0.15, ah * 0.12); gg.fillRect(x + aw * 0.3, y - ah * 0.45, aw * 0.15, ah * 0.12);
        };
        for (const a of autos) objetos.push({ z: a.z, x: a.x, dibujar: dibAuto(a.color) });
        if (modo === 0) objetos.push({ z: rival.z, x: rival.x, dibujar: dibAuto(tema.peligro) });
        for (const r of rayos) if (r.vivo) objetos.push({ z: r.z, x: r.x, dibujar: (gg, x, y, w) => { const t = w * 0.12; gg.fillStyle = tema.acento; brillo(gg, tema.acento, 14); gg.beginPath(); gg.moveTo(x + t * 0.2, y - t * 2.2); gg.lineTo(x - t * 0.6, y - t * 0.9); gg.lineTo(x, y - t * 0.9); gg.lineTo(x - t * 0.3, y); gg.lineTo(x + t * 0.6, y - t * 1.3); gg.lineTo(x, y - t * 1.3); gg.fill(); sinBrillo(gg); } });
        if (modo === 0) {
          // pórtico de la meta
          objetos.push({ z: META_ARRANCADA, x: 0, dibujar: (gg, x, y, w) => { gg.fillStyle = "#e5e7eb"; gg.fillRect(x - w * 1.2, y - w * 0.9, w * 0.05, w * 0.9); gg.fillRect(x + w * 1.15, y - w * 0.9, w * 0.05, w * 0.9); for (let i = 0; i < 16; i++) { gg.fillStyle = i % 2 ? "#111" : "#fff"; gg.fillRect(x - w * 1.2 + (i * w * 2.4) / 16, y - w * 0.95, (w * 2.4) / 16, w * 0.12); } } });
        }
        dibujarPista(g, W, H, pista, tema, { z: jug.z, x: jug.x }, objetos, { asfalto: modo === 0 ? "#2f3038" : undefined, bordes: modo === 0 ? ["#f2f2f2", "#2b2b33"] : undefined });

        // roadster del jugador (visto de atrás): descapotable bajo de dos plazas
        const pct = jug.vel / velMax;
        const bote = Math.sin(anim * 30) * pct * 1.2;
        g.save(); g.translate(W / 2, H - 56 + bote); g.rotate(api.entrada.eje("izq", "der") * 0.05);
        if (jug.boost) { brillo(g, "#7dd3fc", 30); g.fillStyle = conAlfa("#7dd3fc", 0.5 + Math.random() * 0.3); g.beginPath(); g.ellipse(0, 22, 74, 10, 0, 0, 6.283); g.fill(); sinBrillo(g); }
        g.fillStyle = "rgba(0,0,0,.45)"; g.beginPath(); g.ellipse(0, 22, 76, 9, 0, 0, 6.283); g.fill();
        const color = tema.secundario;
        g.fillStyle = "#111"; rectRed(g, -70, -2, 20, 24, 5); g.fill(); rectRed(g, 50, -2, 20, 24, 5); g.fill();
        brillo(g, color, 12);
        g.fillStyle = color; g.beginPath(); g.moveTo(-72, 14); g.quadraticCurveTo(-74, -10, -50, -16); g.lineTo(50, -16); g.quadraticCurveTo(74, -10, 72, 14); g.closePath(); g.fill(); sinBrillo(g);
        g.fillStyle = mezclarColor(color, "#ffffff", 0.25); g.fillRect(-48, -16, 96, 4);
        // habitáculo abierto con dos butacas
        g.fillStyle = "#0d0d12"; rectRed(g, -42, -30, 84, 16, 6); g.fill();
        g.fillStyle = mezclarColor(color, "#000000", 0.55); rectRed(g, -34, -40, 24, 22, 7); g.fill(); rectRed(g, 10, -40, 24, 22, 7); g.fill();
        g.fillStyle = conAlfa("#ffffff", 0.25); g.fillRect(-46, -32, 92, 3);
        // barra de luz trasera
        brillo(g, "#ff2a4d", 16); g.fillStyle = "#ff2a4d"; g.fillRect(-62, -6, 124, 4); g.fillRect(-66, -8, 16, 8); g.fillRect(50, -8, 16, 8); sinBrillo(g);
        g.fillStyle = "#0b0b10"; g.fillRect(-30, 4, 60, 9);
        g.fillStyle = "#cbd5e1"; g.font = "800 7px sans-serif"; g.textAlign = "center"; g.fillText("ELÉCTRICO", 0, 11);
        g.restore();

        // batería
        const bx = 24, by = H - 36;
        g.strokeStyle = conAlfa("#ffffff", 0.7); g.lineWidth = 2; g.strokeRect(bx, by, 96, 20); g.fillStyle = conAlfa("#ffffff", 0.7); g.fillRect(bx + 96, by + 6, 4, 8);
        const c = jug.bat > 40 ? "#3ddc97" : jug.bat > 15 ? "#ffd166" : "#ff3355";
        g.fillStyle = c; g.fillRect(bx + 2, by + 2, (92 * jug.bat) / 100, 16);
        texto(g, `⚡ ${Math.ceil(jug.bat)}%`, bx + 50, by - 12, 14, c);
        texto(g, `${kmh()} km/h`, W - 80, H - 30, 22, jug.boost ? "#7dd3fc" : tema.texto);
        if (modo === 0) {
          // semáforo y barra de progreso
          if (!verde || tiempoVerde < 1) {
            g.fillStyle = "rgba(10,10,16,.85)"; rectRed(g, W / 2 - 70, 26, 140, 44, 12); g.fill();
            for (let i = 0; i < 3; i++) {
              const encendida = !verde && cuenta <= 3 - i;
              g.fillStyle = verde ? "#3ddc97" : encendida ? "#ff3355" : "#3a3a46";
              if (verde || encendida) brillo(g, g.fillStyle as string, 16);
              g.beginPath(); g.arc(W / 2 - 40 + i * 40, 48, 13, 0, 6.283); g.fill(); sinBrillo(g);
            }
            if (!verde) texto(g, "Esperá la verde y apretá ESPACIO", W / 2, 92, 16, tema.texto);
          }
          const yo = Math.min(1, jug.z / META_ARRANCADA), el = Math.min(1, rival.z / META_ARRANCADA);
          g.fillStyle = conAlfa("#ffffff", 0.15); g.fillRect(W / 2 - 150, H - 18, 300, 6);
          g.fillStyle = tema.secundario; g.fillRect(W / 2 - 150 + 300 * yo - 4, H - 22, 8, 14);
          g.fillStyle = tema.peligro; g.fillRect(W / 2 - 150 + 300 * el - 4, H - 22, 8, 14);
        }
      },
    };
  },
};

export default modulo;
