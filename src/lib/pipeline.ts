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

const stageOrder = Object.keys(stages);

/**
 * Whether candidates are emailed about a move. Moves backwards are usually
 * corrections, so they send nothing.
 */
export function sendsUpdate(from: Stage, to: Stage) {
  return stageOrder.indexOf(to) > stageOrder.indexOf(from);
}

/** One move in a candidate's history. */
export type StageChange = {
  from_stage: Stage;
  to_stage: Stage;
  created_at: string;
};
