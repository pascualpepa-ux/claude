import type { Metadata } from "next";
import { safeNext } from "@/lib/redirect";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Entrar" };

type Props = { searchParams: Promise<{ enviado?: string; next?: string; error?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { enviado, next, error } = await searchParams;

  return (
    <div className="space-y-6 pt-4">
      <section className="text-center">
        <div className="mx-auto mb-4 grid size-20 place-items-center rounded-[1.75rem] bg-brand text-5xl shadow-[0_12px_30px_-10px_rgba(59,91,253,0.8)]">
          🤝
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">Deberes entre amigos</h1>
        <p className="mx-auto mt-2 max-w-sm text-muted">
          Nos ayudamos con la tarea <strong className="text-ink">sin copiarnos</strong>: explicamos cómo lo resolvimos
          y votamos la explicación más clara.
        </p>
      </section>

      {enviado ? (
        <section className="card space-y-3 text-center">
          <div className="text-5xl">📬</div>
          <h2 className="text-xl font-extrabold">¡Revisá tu mail!</h2>
          <p className="text-muted">
            Te mandamos un link a <strong className="break-all text-ink">{enviado}</strong>. Abrilo desde este mismo
            celular o compu y listo, ya entrás.
          </p>
          <p className="text-sm text-muted">¿No llegó? Fijate en spam o volvé a pedirlo.</p>
          <a href="/login" className="btn-ghost w-full">
            Usar otro mail
          </a>
        </section>
      ) : (
        <section className="card space-y-4">
          <div>
            <h2 className="text-xl font-extrabold">Entrá con tu mail</h2>
            <p className="text-sm text-muted">Sin contraseñas: te mandamos un link mágico ✨</p>
          </div>
          {error && (
            <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800 ring-1 ring-amber-200">
              Ese link ya venció o no es válido. Pedí uno nuevo.
            </p>
          )}
          <LoginForm next={safeNext(next)} />
        </section>
      )}

      <ul className="grid grid-cols-3 gap-2 text-center text-xs font-semibold text-muted">
        <li className="card p-3">
          <div className="text-2xl">🙋</div>Preguntá en qué te trabaste
        </li>
        <li className="card p-3">
          <div className="text-2xl">🧠</div>Explicá el porqué
        </li>
        <li className="card p-3">
          <div className="text-2xl">👍</div>Votá la más clara
        </li>
      </ul>
    </div>
  );
}
