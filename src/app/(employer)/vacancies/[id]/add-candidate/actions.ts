"use server";

import { refresh } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import {
  readApplicationForm,
  type ApplicationProblem,
} from "@/lib/application";
import { addCandidate as save } from "@/lib/application-data";

export async function addCandidate(
  vacancyId: string,
  form: FormData,
): Promise<ApplicationProblem> {
  const result = readApplicationForm(form);
  if ("errors" in result) return result;

  const problem = await save(vacancyId, result.details);
  if (problem) return problem;

  refresh();
  redirect(`/vacancies/${vacancyId}`, RedirectType.replace);
}
