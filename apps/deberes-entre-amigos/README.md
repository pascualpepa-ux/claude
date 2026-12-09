# 📚 Deberes entre amigos

Un grupo de amigos del cole se ayuda con los deberes **sin copiarse**: cada uno explica cómo resolvió el ejercicio
y se vota la explicación más clara.

Hecho con Next.js (App Router) + TypeScript + Tailwind CSS + Supabase. Listo para Vercel.

## Qué hace

- **Grupos privados** con código de invitación de 6 letras.
- **Preguntas** con materia, título, enunciado, "en qué me trabé" y foto opcional.
- **Explicaciones** de mínimo 80 caracteres ("Explicá POR QUÉ hacés cada paso").
- **Votos 👍**: uno por explicación, se puede quitar, no se vota la propia. La más votada lleva "⭐ La más clara".
- **Filtros** por materia y "sin responder".
- **Ranking** del grupo (1 punto por cada 👍 recibido) con 🥇🥈🥉.
- **Perfil** con nombre y avatar emoji.

La seguridad está en la base de datos (Row Level Security): aunque alguien toque el código del navegador, no puede
leer ni escribir en grupos de los que no es parte.

---

## Cómo ponerlo en marcha (paso a paso)

### 1. Crear el proyecto en Supabase

1. Entrá a <https://supabase.com>, creá una cuenta y tocá **New project**.
2. Ponele un nombre (ej: `deberes-entre-amigos`), elegí una contraseña para la base y la región más cercana
   (ej: *South America (São Paulo)*). Esperá un par de minutos a que se cree.
3. Andá a **SQL Editor** → **New query**.
4. Abrí el archivo [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql), copiá **todo** su
   contenido, pegalo y tocá **Run**. Tiene que decir *Success*.
   Esto crea las tablas, las reglas de seguridad, el ranking y el lugar para guardar las fotos.

### 2. Configurar el login por mail

1. En Supabase andá a **Authentication** → **URL Configuration**.
2. En **Site URL** poné `http://localhost:3000` (después lo cambiás por la dirección de Vercel).
3. En **Redirect URLs** agregá:
   - `http://localhost:3000/auth/callback`
   - (más adelante) `https://TU-APP.vercel.app/auth/callback`

> 💡 Supabase manda pocos mails por hora con su servidor de prueba. Para usarlo con todo el curso, configurá tu
> propio SMTP en **Authentication → Emails → SMTP Settings** (por ejemplo con Resend o Brevo, que son gratis).

> 💡 El link del mail se tiene que abrir **en el mismo navegador** donde lo pediste. Si querés que funcione
> aunque lo abran en otro lado, en **Authentication → Emails → Magic Link** cambiá el link de la plantilla por:
> `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email`

### 3. Poner las claves en `.env.local`

1. En Supabase andá a **Project Settings** → **API**.
2. Copiá la **Project URL** y la clave **anon public** (o *publishable key*).
3. En la carpeta del proyecto, copiá el archivo de ejemplo:

   ```bash
   cp .env.local.example .env.local
   ```

4. Abrí `.env.local` y pegá tus datos:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```

   La clave *anon* se puede ver en el navegador sin problema: lo que protege los datos son las reglas de la base.
   **Nunca** pongas la clave `service_role` en este proyecto.

### 4. Probarlo en tu compu

Necesitás [Node.js](https://nodejs.org) 20 o más nuevo.

```bash
npm install
```

```bash
npm run dev
```

Abrí <http://localhost:3000>, poné tu mail, tocá el link que te llega y ¡listo!

### 5. Subirlo a Vercel

1. Subí el proyecto a GitHub.
2. Entrá a <https://vercel.com>, iniciá sesión con GitHub y tocá **Add New → Project**.
3. Elegí el repositorio. Si la app está dentro de una carpeta (como `apps/deberes-entre-amigos`), en
   **Root Directory** elegí esa carpeta.
4. En **Environment Variables** agregá las mismas dos variables de tu `.env.local`
   (`NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
5. Tocá **Deploy**. En un minuto te da una dirección tipo `https://deberes-entre-amigos.vercel.app`.
6. Volvé a Supabase → **Authentication → URL Configuration**:
   - Cambiá **Site URL** por tu dirección de Vercel.
   - Agregá `https://TU-APP.vercel.app/auth/callback` en **Redirect URLs**.

¡Pasales el link a tus amigos, creá el grupo y compartí el código! 🎉

---

## Comandos

| Comando             | Para qué sirve                   |
| ------------------- | -------------------------------- |
| `npm run dev`       | Levanta la app en modo desarrollo |
| `npm run build`     | Arma la versión de producción    |
| `npm run typecheck` | Revisa los tipos de TypeScript   |
| `npm test`          | Corre las pruebas                |

## Estructura

```
app/
  page.tsx                 Mis grupos (crear / entrar con código)
  login/                   Login con magic link
  auth/callback/           Vuelta desde el mail
  perfil/                  Nombre y avatar
  g/[groupId]/             Preguntas del grupo + filtros
    nueva/                 Nueva pregunta (con foto)
    p/[questionId]/        Pregunta, explicaciones y votos
    ranking/               Ranking 🥇🥈🥉
  actions.ts, g/[groupId]/actions.ts   Server Actions (guardan en Supabase)
components/                Piezas de la interfaz
lib/                       Supabase, materias, reglas (80 caracteres, códigos…)
supabase/migrations/       SQL completo: tablas, RLS, funciones, vistas, storage
```

## Cómo está armada la base

| Tabla           | Qué guarda                                                 |
| --------------- | ---------------------------------------------------------- |
| `profiles`      | Nombre y avatar de cada usuario (se crea solo al registrarse) |
| `groups`        | Grupos con su código de 6 letras                           |
| `group_members` | Quién está en cada grupo                                   |
| `questions`     | Preguntas (materia, título, enunciado, en qué se trabó, foto) |
| `answers`       | Explicaciones (la base exige ≥ 80 caracteres)              |
| `votes`         | 👍 (uno por persona y explicación; no se puede votar la propia) |

- Se crea un grupo con la función `create_group(nombre)` y se entra con `join_group(código)`.
- Las vistas `question_list`, `answer_scores` y `group_ranking` calculan respuestas, votos y puntos,
  respetando las reglas de seguridad de quien consulta.
- Las fotos van al bucket privado `question-images`, en una carpeta por grupo: solo los miembros las ven.

---

Un proyecto de **Pascual Pepa**.
