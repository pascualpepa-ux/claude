import { describe, expect, it, vi } from "vitest";
import { variantesDe } from "@/lib/catalogo/generador";
import { buscar } from "@/lib/catalogo/consultas";
import { parametros, simular } from "../simulador";
import type { ApiJuego } from "../runtime/tipos";
import electrico from "./electrico";
import motogp from "./motogp";

vi.stubGlobal("window", { devicePixelRatio: 1 });

/** Mantiene el vehículo en el centro de la pista compensando la curva. */
function centrar(api: ApiJuego, s: Record<string, number | boolean>, eje = 0.06) {
  const e = api.entrada; e.desactivar("izq"); e.desactivar("der");
  const x = (s.x as number) - (s.curva as number) * (s.pct as number) * 0.18;
  if (x > eje) e.activar("izq"); else if (x < -eje) e.activar("der");
}

describe("roadster eléctrico", () => {
  it("arrancada: salir con la verde y usar el turbo gana en dificultad fácil", () => {
    let ganadas = 0;
    const vs = variantesDe("electrico").filter((v) => v.modo === 0 && v.dificultad === 0).slice(0, 6);
    for (const v of vs) {
      const r = simular(electrico, parametros(v), 60, 1, (api, _t, s) => { if (s!.verde) api.entrada.activar("a"); centrar(api, s!); });
      expect(r.error).toBeUndefined();
      if (r.gano) ganadas++;
    }
    expect(ganadas).toBeGreaterThanOrEqual(5);
  });
  it("arrancada: apretar antes de la verde es largada en falso", () => {
    const v = variantesDe("electrico").find((x) => x.modo === 0)!;
    const r = simular(electrico, parametros(v), 10, 1, (api) => api.entrada.activar("a"));
    expect(r.terminado && !r.gano).toBe(true);
  });
  it("autonomía y contrarreloj: un piloto prolijo termina sin errores", () => {
    for (const modo of [1, 2]) {
      const vs = variantesDe("electrico").filter((v) => v.modo === modo && v.dificultad <= 1).slice(0, 4);
      let ganadas = 0;
      for (const v of vs) {
        const r = simular(electrico, parametros(v), 200, 1, (api, _t, s) => centrar(api, s!));
        expect(r.error).toBeUndefined();
        if (r.gano) ganadas++;
      }
      expect(ganadas, `modo ${modo}`).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("moto gran premio", () => {
  it("clasificación y carrera: un piloto prolijo puede ganar", () => {
    for (const modo of [0, 1]) {
      const vs = variantesDe("motogp").filter((v) => v.modo === modo && v.dificultad === 0).slice(0, 4);
      let ganadas = 0;
      for (const v of vs) {
        const r = simular(motogp, parametros(v), 300, 1, (api, _t, s) => { centrar(api, s!); if (Math.abs(s!.curva as number) < 1) api.entrada.activar("a"); else api.entrada.desactivar("a"); });
        expect(r.error).toBeUndefined();
        if (r.gano) ganadas++;
      }
      expect(ganadas, `modo ${modo}`).toBeGreaterThanOrEqual(2);
    }
  });
  it("caballitos: manteniendo la rueda en la zona verde se llega a la meta", () => {
    const vs = variantesDe("motogp").filter((v) => v.modo === 2 && v.dificultad <= 1).slice(0, 4);
    let ganadas = 0;
    for (const v of vs) {
      const r = simular(motogp, parametros(v), 70, 1, (api, _t, s) => { centrar(api, s!); if ((s!.w as number) < 0.68) api.entrada.activar("a"); else api.entrada.desactivar("a"); });
      expect(r.error).toBeUndefined();
      if (r.gano) ganadas++;
    }
    expect(ganadas).toBeGreaterThanOrEqual(3);
  });
  it("el buscador encuentra tesla, roadster, moto y motogp", () => {
    expect(buscar({ q: "tesla" })[0].motor).toBe("electrico");
    expect(buscar({ q: "roadster" })[0].motor).toBe("electrico");
    expect(buscar({ q: "moto gp" })[0].motor).toBe("motogp");
    expect(buscar({ q: "motogp" })[0].motor).toBe("motogp");
  });
});
