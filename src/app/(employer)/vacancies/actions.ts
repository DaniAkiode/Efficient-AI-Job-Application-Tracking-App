"use server";

import { refresh } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { readVacancyForm, type VacancyErrors } from "@/lib/vacancy";
import * as vacancies from "@/lib/vacancy-data";
import * as deletion from "@/lib/vacancy-deletion";

export async function createVacancy(
  _previous: VacancyErrors,
  form: FormData,
): Promise<VacancyErrors> {
  const result = readVacancyForm(form);
  if ("errors" in result) return result.errors;

  const id = await vacancies.createVacancy(result.details);
  redirect(`/vacancies/${id}`);
}

export async function updateVacancy(
  id: string,
  _previous: VacancyErrors,
  form: FormData,
): Promise<VacancyErrors> {
  const result = readVacancyForm(form);
  if ("errors" in result) return result.errors;

  await vacancies.updateVacancy(id, result.details);
  redirect(`/vacancies/${id}`);
}

export async function publishVacancy(id: string) {
  await vacancies.publishVacancy(id);
  refresh();
}

export async function closeVacancy(id: string) {
  await vacancies.closeVacancy(id);
  refresh();
}

export async function deleteVacancy(id: string) {
  await deletion.deleteVacancy(id);

  // Forget pages visited earlier, so none of them still show the vacancy.
  refresh();
  redirect("/vacancies", RedirectType.replace);
}
