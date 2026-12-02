# Invertómetro

Web app (Next.js 14 + TypeScript + Tailwind) que puntúa acciones y ETFs de 0 a 100 según el horizonte de inversión, con desglose transparente y análisis con IA (Claude).

## Ejecutar

```bash
cd apps/invertometro
npm install
cp .env.example .env.local   # opcional: agregar claves
npm run dev                   # http://localhost:3000
npm test                      # tests del motor de score y perfil
```

| Variable | Para qué | Sin ella |
|---|---|---|
| `ANTHROPIC_API_KEY` | Análisis redactado por Claude | Análisis automático por reglas |
| `ANTHROPIC_MODEL` | Modelo (default `claude-sonnet-5-5`) | — |
| `FINNHUB_API_KEY` | Precio, P/E, crecimiento, analistas y noticias en tiempo real | Datos de referencia (modo demo) |

Las claves solo se usan en las rutas de API del servidor; nunca llegan al navegador.

## Cómo se calcula el score

Seis factores (0-100 cada uno): momentum, valoración (P/E futuro vs sector), crecimiento de ganancias, consenso + precio objetivo de analistas, estabilidad (volatilidad) y sentimiento de noticias. Los pesos cambian por horizonte (`lib/score.ts → WEIGHTS`): a 1 mes dominan momentum y volatilidad; a 5+ años, crecimiento y valoración. Un factor que no aplica (p. ej. P/E de un bono) cuenta como neutral (50).

## Estructura

- `lib/score.ts` — motor del Invertómetro
- `lib/profile.ts` — cuestionario y perfil de inversor
- `lib/market.ts` — datos (Finnhub o demo)
- `lib/analysis.ts` — análisis con Claude + respaldo por reglas
- `app/` — páginas (mercado, perfil, detalle de activo) y rutas de API

> Herramienta educativa: no constituye asesoramiento financiero.
