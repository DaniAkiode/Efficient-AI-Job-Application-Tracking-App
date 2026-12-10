"use server";

import { refresh } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import {
  readApplicationForm,
  type ApplicationProblem,
} from "@/lib/application";
import { saveApplication } from "@/lib/application-data";
import { checkForm, refusalMessages } from "@/lib/protection";

export async function submitApplication(
  slug: string,
  form: FormData,
): Promise<ApplicationProblem> {
  const result = readApplicationForm(form);
  if ("errors" in result) return result;

  const refusal = await checkForm("application");
  if (refusal) return { errors: {}, message: refusalMessages[refusal] };

  const problem = await saveApplication(slug, result.details);
  if (problem) return problem;

  // Forget pages visited earlier, so going back to a vacancy shows the application.
  refresh();

  // Replacing the form in the browser's history stops the back button returning
  // to an application that has already been sent.
  redirect(`/jobs/${slug}/applied`, RedirectType.replace);
}
