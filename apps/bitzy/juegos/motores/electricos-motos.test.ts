import { describe, expect, it, vi } from "vitest";
import { variantesDe } from "@/lib/catalogo/generador";
import { buscar } from "@/lib/catalogo/consultas";
import { parametros, simular } from "../simulador";
import type { ApiJuego } from "../runtime/tipos";
import electrico from "./electrico";
import { pilotoCalles } from "./piloto-calles";
import motogp from "./motogp";

vi.stubGlobal("window", { devicePixelRatio: 1 });

/** Mantiene el vehículo en el centro de la pista compensando la curva. */
function centrar(api: ApiJuego, s: Record<string, number | boolean>, eje = 0.06) {
  const e = api.entrada; e.desactivar("izq"); e.desactivar("der");
  const x = (s.x as number) - (s.curva as number) * (s.pct as number) * 0.18;
  if (x > eje) e.activar("izq"); else if (x < -eje) e.activar("der");
}

describe("roadster eléctrico (ciudad con policía y vuelo)", () => {
  it("juega sin errores y un piloto que maneja por las calles puede ganar", () => {
    const vs = variantesDe("electrico").filter((x) => x.dificultad <= 1);
    let ganadas = 0;
    for (let k = 0; k < 12; k++) {
      const v = vs[(k * 37) % vs.length];
      const r = simular(electrico, parametros(v), 300, k + 1, pilotoCalles());
      expect(r.error, v.id).toBeUndefined();
      if (r.gano) ganadas++;
    }
    expect(ganadas).toBeGreaterThan(0);
  }, 60_000);
  it("volando no te atrapan: la policía no te puede rodear en el aire", () => {
    const v = variantesDe("electrico").find((x) => x.modo === 1 && x.dificultad === 0)!;
    let maxAlt = 0, maxArresto = 0;
    simular(electrico, parametros(v), 40, 1, (api, _t, s) => {
      const e = api.entrada; e.desactivar("izq"); e.desactivar("der");
      maxAlt = Math.max(maxAlt, s!.alt as number);
      if ((s!.alt as number) > 0.3) maxArresto = Math.max(maxArresto, s!.arresto as number);
      if ((s!.energia as number) > 30) e.activar("a"); else e.desactivar("a");
      e.activar("abajo");
    });
    expect(maxAlt).toBeGreaterThan(0.9);
    expect(maxArresto).toBeLessThan(3);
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
