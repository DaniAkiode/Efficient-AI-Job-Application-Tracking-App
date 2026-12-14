import "server-only";
import type { CvType } from "./application";
import { getCvPath } from "./application-data";
import { getCurrentCompanyId } from "./company";
import { getDatabase } from "./supabase";
import { closeVacancy, getVacancy } from "./vacancy-data";

/** How many applications are deleted at a time. */
const batchSize = 100;

/** How many applications would be deleted with one of the current company's vacancies. */
export async function countApplications(vacancyId: string): Promise<number> {
  const vacancy = await getVacancy(vacancyId);
  if (!vacancy) return 0;

  const database = await getDatabase();
  const { count } = await database
    .from("applications")
    .select("id", { count: "exact", head: true })
    .eq("vacancy_id", vacancy.id)
    .throwOnError();

  return count ?? 0;
}

/**
 * Deletes a vacancy with all its applications and CVs. Candidates who haven't
 * applied for anything else are deleted too, so none of their details are kept.
 * If anything fails part-way through, deleting again finishes the job.
 */
export async function deleteVacancy(id: string) {
  const vacancy = await getVacancy(id);
  if (!vacancy) return;

  // Stops anyone applying in the meantime.
  await closeVacancy(vacancy.id);

  while (await deleteSomeApplications(vacancy.id)) {
    // Carry on until there are none left.
  }

  const database = await getDatabase();
  await database
    .from("vacancies")
    .delete()
    .eq("id", vacancy.id)
    .eq("company_id", await getCurrentCompanyId())
    .throwOnError();
}

/** Deletes one batch. Returns false once there was nothing left to delete. */
async function deleteSomeApplications(vacancyId: string): Promise<boolean> {
  const database = await getDatabase();
  const companyId = await getCurrentCompanyId();

  const { data: batch } = await database
    .from("applications")
    .select("id, cv_type, applicants!inner (id, applications (id))")
    .eq("vacancy_id", vacancyId)
    .eq("applicants.company_id", companyId)
    .limit(batchSize)
    .overrideTypes<
      {
        id: string;
        cv_type: CvType;
        applicants: { id: string; applications: { id: string }[] };
      }[],
      { merge: false }
    >()
    .throwOnError();
  if (batch.length === 0) return false;

  // The CVs go first, while we still know which ones they are.
  const { error } = await database.storage
    .from("cvs")
    .remove(batch.map(({ id, cv_type }) => getCvPath(id, cv_type)));
  if (error) throw error;

  // Deleting a candidate deletes their only application with them.
  const onlyAppliedHere = batch
    .filter(({ applicants }) => applicants.applications.length === 1)
    .map(({ applicants }) => applicants.id);
  if (onlyAppliedHere.length > 0) {
    await database
      .from("applicants")
      .delete()
      .in("id", onlyAppliedHere)
      .eq("company_id", companyId)
      .throwOnError();
  }

  await database
    .from("applications")
    .delete()
    .in(
      "id",
      batch.map(({ id }) => id),
    )
    .throwOnError();
  return true;
}
