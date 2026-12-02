import type { Horizon, InvestorProfile, RiskProfile } from "./types";

export interface Question {
  id: "amount" | "horizon" | "drop" | "experience" | "goal" | "share";
  title: string;
  hint: string;
  options: { label: string; detail?: string; value: string; points: number }[];
}

export const QUESTIONS: Question[] = [
  {
    id: "amount",
    title: "¿Cuánto pensás invertir?",
    hint: "Un rango aproximado alcanza. No guardamos este dato en ningún servidor.",
    options: [
      { label: "Hasta US$1.000", value: "<1k", points: 1 },
      { label: "US$1.000 – 10.000", value: "1k-10k", points: 2 },
      { label: "US$10.000 – 50.000", value: "10k-50k", points: 2 },
      { label: "Más de US$50.000", value: ">50k", points: 2 },
    ],
  },
  {
    id: "horizon",
    title: "¿Cuándo vas a necesitar este dinero?",
    hint: "El horizonte cambia qué factores pesan más en el Invertómetro.",
    options: [
      { label: "En 1 mes", detail: "Corto plazo", value: "1m", points: 0 },
      { label: "En 6 meses", value: "6m", points: 1 },
      { label: "En 1 año", value: "1y", points: 2 },
      { label: "En 5 años o más", detail: "Largo plazo", value: "5y", points: 4 },
    ],
  },
  {
    id: "drop",
    title: "Si tu inversión cae un 20% en un mes, ¿qué hacés?",
    hint: "No hay respuesta correcta: queremos saber cómo lo vivirías.",
    options: [
      { label: "Vendo todo para no perder más", value: "sell", points: 0 },
      { label: "Vendo una parte", value: "partial", points: 1 },
      { label: "Espero a que se recupere", value: "hold", points: 3 },
      { label: "Compro más, está barato", value: "buy", points: 4 },
    ],
  },
  {
    id: "experience",
    title: "¿Cuánta experiencia tenés invirtiendo?",
    hint: "",
    options: [
      { label: "Ninguna, es mi primera vez", value: "none", points: 0 },
      { label: "Algo: plazo fijo, fondos", value: "basic", points: 1 },
      { label: "Bastante: acciones y ETFs", value: "mid", points: 2 },
      { label: "Mucha: opero activamente", value: "pro", points: 3 },
    ],
  },
  {
    id: "goal",
    title: "¿Cuál es tu objetivo principal?",
    hint: "",
    options: [
      { label: "Preservar mi capital", detail: "Que no pierda valor", value: "preserve", points: 0 },
      { label: "Generar ingresos", detail: "Dividendos, intereses", value: "income", points: 2 },
      { label: "Hacer crecer mi capital", detail: "Aceptando más riesgo", value: "growth", points: 4 },
    ],
  },
  {
    id: "share",
    title: "¿Qué parte de tus ahorros representa?",
    hint: "Cuanto mayor es la porción, más importa cuidarla.",
    options: [
      { label: "Menos del 10%", value: "<10", points: 3 },
      { label: "Entre 10% y 30%", value: "10-30", points: 2 },
      { label: "Entre 30% y 60%", value: "30-60", points: 1 },
      { label: "Más del 60%", value: ">60", points: 0 },
    ],
  },
];

export type Answers = Partial<Record<Question["id"], string>>;

export function profileFromPoints(points: number): RiskProfile {
  if (points <= 7) return "Conservador";
  if (points <= 13) return "Moderado";
  return "Agresivo";
}

export function buildProfile(answers: Answers): InvestorProfile {
  let points = 0;
  for (const q of QUESTIONS) {
    const opt = q.options.find((o) => o.value === answers[q.id]);
    if (opt) points += opt.points;
  }
  const label = (id: Question["id"]) =>
    QUESTIONS.find((q) => q.id === id)!.options.find((o) => o.value === answers[id])?.label ?? "";
  return {
    profile: profileFromPoints(points),
    points,
    horizon: (answers.horizon as Horizon) ?? "1y",
    amount: label("amount"),
    goal: label("goal"),
    experience: label("experience"),
    createdAt: Date.now(),
  };
}

export const PROFILE_INFO: Record<RiskProfile, { tagline: string; body: string; maxVol: number; color: string }> = {
  Conservador: {
    tagline: "Priorizás dormir tranquilo",
    body: "Preferís estabilidad antes que grandes ganancias. Te convienen activos de baja volatilidad: ETFs amplios, bonos y empresas maduras que pagan dividendos. Evitá concentrarte en acciones muy volátiles.",
    maxVol: 0.2,
    color: "#38bdf8",
  },
  Moderado: {
    tagline: "Buscás equilibrio",
    body: "Aceptás algo de volatilidad a cambio de crecimiento. Una base de ETFs diversificados combinada con algunas acciones de calidad suele encajar bien con vos.",
    maxVol: 0.32,
    color: "#a78bfa",
  },
  Agresivo: {
    tagline: "Vas por el crecimiento",
    body: "Tolerás caídas fuertes si el potencial lo justifica. Podés considerar acciones de alto crecimiento, pero recordá diversificar: incluso los perfiles agresivos pierden cuando todo está en una sola apuesta.",
    maxVol: 1,
    color: "#f97316",
  },
};

export function profileFit(profile: RiskProfile, volatility: number): { ok: boolean; text: string } {
  const max = PROFILE_INFO[profile].maxVol;
  if (volatility <= max)
    return { ok: true, text: `Su volatilidad (${(volatility * 100).toFixed(0)}%) encaja con un perfil ${profile.toLowerCase()}.` };
  return {
    ok: false,
    text: `Su volatilidad (${(volatility * 100).toFixed(0)}%) supera lo recomendable para un perfil ${profile.toLowerCase()} (≤${Math.round(max * 100)}%). Si invertís, que sea una porción pequeña.`,
  };
}
