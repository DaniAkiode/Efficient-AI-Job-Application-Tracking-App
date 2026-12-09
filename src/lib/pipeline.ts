/** The columns of the pipeline board, in order. */
export const stages = {
  applied: "Applied",
  screening: "Screening",
  interview: "Interview",
  offer: "Offer",
  hired: "Hired",
  rejected: "Rejected",
};

export type Stage = keyof typeof stages;

export function isStage(value: unknown): value is Stage {
  return typeof value === "string" && Object.hasOwn(stages, value);
}

/** One move in a candidate's history. */
export type StageChange = {
  from_stage: Stage;
  to_stage: Stage;
  created_at: string;
};
