import type { SubjectId } from "@/lib/subjects";

export type Profile = { id: string; name: string; avatar: string };

export type Group = { id: string; name: string; invite_code: string; created_by: string; created_at: string };

export type QuestionRow = {
  id: string;
  group_id: string;
  author_id: string;
  subject: SubjectId;
  title: string;
  body: string;
  stuck_on: string;
  image_path: string | null;
  created_at: string;
  author_name: string | null;
  author_avatar: string | null;
  answers_count: number;
};

export type AnswerRow = {
  id: string;
  question_id: string;
  author_id: string;
  body: string;
  created_at: string;
  author_name: string | null;
  author_avatar: string | null;
  votes_count: number;
  voted_by_me: boolean;
};

export type RankingRow = {
  group_id: string;
  user_id: string;
  name: string;
  avatar: string;
  points: number;
  answers_count: number;
};

/** Estado que devuelven los Server Actions usados con useActionState. */
export type FormState = { error?: string; ok?: boolean };
