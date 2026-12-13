"use server";

import { refresh } from "next/cache";
import { sendStageUpdate } from "@/lib/candidate-emails";
import type { Stage } from "@/lib/pipeline";
import { moveApplication } from "@/lib/pipeline-data";

/**
 * Moves a candidate's application to another stage, and emails them about it.
 * Returns a message if either didn't work.
 */
export async function moveCandidate(
  applicationId: string,
  stage: Stage,
): Promise<string | null> {
  const outcome = await moveApplication(applicationId, stage);

  // Show the board as it now is, even if the candidate has gone.
  refresh();

  if (outcome === "not_found") {
    return "This candidate couldn't be moved. They may have been deleted.";
  }
  if (outcome === "moved" && !(await sendStageUpdate(applicationId, stage))) {
    return "The candidate was moved, but we couldn't email them. You'll need to tell them yourself.";
  }
  return null;
}
