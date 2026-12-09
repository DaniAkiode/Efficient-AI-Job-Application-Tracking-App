"use server";

import { refresh } from "next/cache";
import type { Stage } from "@/lib/pipeline";
import { moveApplication } from "@/lib/pipeline-data";

/** Moves a candidate's application to another stage. Returns a message if it couldn't. */
export async function moveCandidate(
  applicationId: string,
  stage: Stage,
): Promise<string | null> {
  const outcome = await moveApplication(applicationId, stage);

  // Show the board as it now is, even if the candidate has gone.
  refresh();

  return outcome === "not_found"
    ? "This candidate couldn't be moved. They may have been deleted."
    : null;
}
