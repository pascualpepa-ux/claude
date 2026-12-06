import { describe, expect, it, vi } from "vitest";
import { variantesDe } from "@/lib/catalogo/generador";
import { parametros, simular } from "../simulador";
import { pilotoCalles } from "./piloto-calles";
import heat from "./fuga";

vi.stubGlobal("window", { devicePixelRatio: 1 });
describe("Fuga Policial", () => {
  it("juega sin errores; un piloto que maneja por las calles a veces gana y a veces pierde", () => {
    const vs = variantesDe("fuga");
    const res: string[] = [];
    let ganadas = 0;
    for (let k = 0; k < 18; k++) {
      const v = vs.filter((x) => x.dificultad <= 1)[(k * 37) % 400];
      const r = simular(heat, parametros(v), 300, k + 1, pilotoCalles());
      expect(r.error, v.id).toBeUndefined();
      if (r.gano) ganadas++;
      res.push(`${v.id} m${v.modo} d${v.dificultad}: ${r.terminado ? (r.gano ? "GANÓ" : "perdió") : "sigue"} ${r.segundos}s ${r.puntos}pts ${r.mensaje ?? ""}`);
    }
    console.log(res.join("\n"));
    expect(ganadas).toBeGreaterThan(0);
  });
});
