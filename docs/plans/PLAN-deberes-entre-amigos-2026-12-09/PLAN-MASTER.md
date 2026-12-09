---
task: deberes-entre-amigos
workflow: WF-FEATURE (liviano)
created: 2026-12-09
updated: 2026-12-09
status: done
---

# PLAN — Deberes entre amigos

Web (Next.js App Router + TypeScript + Tailwind + Supabase) donde un grupo de amigos se explica
cómo resolvió los deberes y vota la explicación más clara. Código en `apps/deberes-entre-amigos/`.

Plan confirmado por el usuario el 2026-12-09 ("si hace lo que sea").

## Fases

| # | Fase | Estado |
|---|------|--------|
| 1 | Base del proyecto (Next.js, Tailwind, Supabase SSR, middleware, layout + footer) | ✅ |
| 2 | Migración SQL: tablas, RLS, RPC create_group/join_group, vistas, storage | ✅ |
| 3 | Pantallas: login, grupos, preguntas, explicaciones, votos, filtros, ranking, perfil | ✅ |
| 4 | Diseño mobile-first (azul #3b5bfd, verde #17b26a, tarjetas redondeadas) | ✅ |
| 5 | Verificación (build/typecheck/lint) + README con guía Supabase/Vercel | ✅ |

## Lịch sử cập nhật

| Fecha | Cambio |
|-------|--------|
| 2026-12-09 | Plan creado y confirmado |
| 2026-12-09 | Fases 1–5 completas: build OK, 5 tests OK, RLS probada en Postgres 16, screenshots mobile revisados |
