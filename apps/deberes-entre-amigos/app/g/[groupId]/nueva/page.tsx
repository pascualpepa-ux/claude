import type { Metadata } from "next";
import { QuestionForm } from "./QuestionForm";

export const metadata: Metadata = { title: "Nueva pregunta" };

export default async function NewQuestionPage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;
  return (
    <section className="card space-y-4">
      <div>
        <h2 className="text-xl font-extrabold">Nueva pregunta</h2>
        <p className="text-sm text-muted">
          Contá bien en qué te trabaste: así tus amigos te explican lo que te falta, no te pasan el resultado.
        </p>
      </div>
      <QuestionForm groupId={groupId} />
    </section>
  );
}
