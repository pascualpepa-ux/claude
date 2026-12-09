"use client";

import { useOptimistic, useState, useTransition } from "react";
import { toggleVote } from "../../actions";

type Props = {
  groupId: string;
  questionId: string;
  answerId: string;
  votes: number;
  votedByMe: boolean;
  isMine: boolean;
};

export function VoteButton({ groupId, questionId, answerId, votes, votedByMe, isMine }: Props) {
  const [state, setOptimistic] = useOptimistic({ votes, votedByMe });
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (isMine) {
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-2 text-sm font-bold text-muted"
        title="No podés votar tu propia explicación"
      >
        👍 {votes}
      </span>
    );
  }

  function onClick() {
    const next = !state.votedByMe;
    setError(null);
    startTransition(async () => {
      setOptimistic({ votes: state.votes + (next ? 1 : -1), votedByMe: next });
      const result = await toggleVote(groupId, questionId, answerId, next);
      if (result.error) setError(result.error);
    });
  }

  return (
    <span className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        aria-pressed={state.votedByMe}
        aria-label={state.votedByMe ? "Quitar mi voto" : "Votar esta explicación"}
        className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-extrabold transition active:scale-90 ${
          state.votedByMe
            ? "bg-vote text-white shadow-[0_6px_14px_-6px_rgba(23,178,106,0.9)]"
            : "bg-vote-soft text-vote-dark ring-1 ring-vote/30 hover:bg-vote/15"
        }`}
      >
        👍 {state.votes}
      </button>
      {error && <span className="text-xs font-semibold text-rose-600">{error}</span>}
    </span>
  );
}
