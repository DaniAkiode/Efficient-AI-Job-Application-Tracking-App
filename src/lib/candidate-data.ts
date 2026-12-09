import "server-only";
import { cache } from "react";
import type { CvType, Source } from "./application";
import { getCvPath } from "./application-data";
import { getCurrentCompanyId } from "./company";
import { isId } from "./id";
import type { Stage, StageChange } from "./pipeline";
import { getDatabase } from "./supabase";

/** One row in the list of candidates. */
export type CandidateSummary = {
  id: string;
  name: string;
  email: string;
  applicationCount: number;
  lastApplied: string;
};

/** Everything an employer can see about one candidate. */
export type Candidate = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  applications: {
    id: string;
    name: string;
    cv_name: string;
    cv_type: CvType;
    source: Source;
    stage: Stage;
    created_at: string;
    vacancy: { id: string; title: string };
    /** Oldest first. */
    stage_changes: StageChange[];
  }[];
};

export async function listCandidates(): Promise<CandidateSummary[]> {
  const database = await getDatabase();
  const { data } = await database
    .from("applicants")
    .select("id, email, applications (name, created_at)")
    .eq("company_id", await getCurrentCompanyId())
    .order("created_at", { referencedTable: "applications", ascending: false })
    .overrideTypes<
      {
        id: string;
        email: string;
        applications: { name: string; created_at: string }[];
      }[],
      { merge: false }
    >()
    .throwOnError();

  return data
    .filter((applicant) => applicant.applications.length > 0)
    .map(({ id, email, applications: [latest, ...rest] }) => ({
      id,
      email,
      name: latest.name,
      applicationCount: rest.length + 1,
      lastApplied: latest.created_at,
    }))
    .sort((a, b) => b.lastApplied.localeCompare(a.lastApplied));
}

export const getCandidate = cache(
  async (id: string): Promise<Candidate | null> => {
    const database = await getDatabase();
    if (!isId(id)) return null;

    const { data } = await database
      .from("applicants")
      .select(
        "id, email, applications (id, name, phone, cv_name, cv_type, source, stage, created_at, vacancy:vacancies (id, title), stage_changes (from_stage, to_stage, created_at))",
      )
      .eq("id", id)
      .eq("company_id", await getCurrentCompanyId())
      .order("created_at", { referencedTable: "applications", ascending: false })
      .maybeSingle()
      .overrideTypes<
        Omit<Candidate, "name" | "phone" | "applications"> & {
          applications: (Candidate["applications"][number] & {
            phone: string | null;
          })[];
        },
        { merge: false }
      >()
      .throwOnError();
    if (!data) return null;

    // Each application keeps the details as they were typed. Show the latest.
    const { applications } = data;
    for (const application of applications) {
      application.stage_changes.sort((a, b) =>
        a.created_at.localeCompare(b.created_at),
      );
    }
    return {
      ...data,
      name: applications[0]?.name ?? data.email,
      phone: applications.find((application) => application.phone)?.phone ?? null,
    };
  },
);

/** Deletes a candidate, all their applications and all their CVs. */
export async function deleteCandidate(id: string) {
  const candidate = await getCandidate(id);
  if (!candidate) return;

  const database = await getDatabase();

  // The CVs go first. If anything fails after that, deleting again finishes the job.
  const cvPaths = candidate.applications.map((application) =>
    getCvPath(application.id, application.cv_type),
  );
  if (cvPaths.length > 0) {
    const { error } = await database.storage.from("cvs").remove(cvPaths);
    if (error) throw error;
  }

  // Their applications are deleted with them.
  await database
    .from("applicants")
    .delete()
    .eq("id", candidate.id)
    .eq("company_id", await getCurrentCompanyId())
    .throwOnError();
}
