import "server-only";
import type { Source } from "./application";
import { getCurrentCompanyId } from "./company";
import { stages, type Stage } from "./pipeline";
import { getDatabase } from "./supabase";
import type { Vacancy } from "./vacancy";
import { listVacancies } from "./vacancy-data";

export type RecentApplication = {
  id: string;
  applicant_id: string;
  name: string;
  source: Source;
  stage: Stage;
  created_at: string;
  vacancy: { id: string; title: string };
};

export type Dashboard = {
  vacancies: (Vacancy & { candidates: number; inApplied: number })[];
  /** Every application, across all vacancies, by the stage it's at. */
  stageTotals: Record<Stage, number>;
  totalApplications: number;
  recent: RecentApplication[];
};

const recentCount = 5;

export async function getDashboard(): Promise<Dashboard> {
  const database = await getDatabase();
  const companyId = await getCurrentCompanyId();

  const [vacancies, counts, recent] = await Promise.all([
    listVacancies(),
    database
      .rpc("count_applications", { p_company_id: companyId })
      .throwOnError(),
    database
      .from("applications")
      .select(
        "id, applicant_id, name, source, stage, created_at, vacancies!inner (id, title)",
      )
      .eq("vacancies.company_id", companyId)
      .order("created_at", { ascending: false })
      .limit(recentCount)
      .overrideTypes<
        (Omit<RecentApplication, "vacancy"> & {
          vacancies: RecentApplication["vacancy"];
        })[],
        { merge: false }
      >()
      .throwOnError(),
  ]);

  const stageTotals = Object.fromEntries(
    Object.keys(stages).map((stage) => [stage, 0]),
  ) as Record<Stage, number>;
  const byVacancy = new Map<string, { candidates: number; inApplied: number }>();

  const rows: { vacancy_id: string; stage: Stage; total: number }[] =
    counts.data;
  for (const { vacancy_id, stage, total } of rows) {
    stageTotals[stage] += total;
    const vacancy = byVacancy.get(vacancy_id) ?? { candidates: 0, inApplied: 0 };
    vacancy.candidates += total;
    if (stage === "applied") vacancy.inApplied += total;
    byVacancy.set(vacancy_id, vacancy);
  }

  return {
    vacancies: vacancies.map((vacancy) => ({
      ...vacancy,
      ...(byVacancy.get(vacancy.id) ?? { candidates: 0, inApplied: 0 }),
    })),
    stageTotals,
    totalApplications: Object.values(stageTotals).reduce((a, b) => a + b, 0),
    recent: recent.data.map(({ vacancies, ...application }) => ({
      ...application,
      vacancy: vacancies,
    })),
  };
}
