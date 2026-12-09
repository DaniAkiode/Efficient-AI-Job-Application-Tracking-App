"use server";

import { refresh } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import * as candidates from "@/lib/candidate-data";

export async function deleteCandidate(id: string) {
  await candidates.deleteCandidate(id);

  // Forget pages visited earlier, so none of them still show the candidate.
  refresh();
  redirect("/candidates", RedirectType.replace);
}
