import "server-only";
import { cache } from "react";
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

export type VacancyWithCounts = Vacancy & {
  candidates: number;
  /** How many candidates are at each stage. */
  byStage: Record<Stage, number>;
};

export type Dashboard = {
  vacancies: VacancyWithCounts[];
  /** Every application, across all vacancies, by the stage it's at. */
  stageTotals: Record<Stage, number>;
  totalApplications: number;
  recent: RecentApplication[];
};

const recentCount = 5;

function noCandidates() {
  return Object.fromEntries(
    Object.keys(stages).map((stage) => [stage, 0]),
  ) as Record<Stage, number>;
}

/** All of the company's vacancies. The menu and the dashboard share one request. */
export const listVacanciesWithCounts = cache(
  async (): Promise<VacancyWithCounts[]> => {
    const database = await getDatabase();
    const companyId = await getCurrentCompanyId();

    const [vacancies, counts] = await Promise.all([
      listVacancies(),
      database
        .rpc("count_applications", { p_company_id: companyId })
        .throwOnError(),
    ]);

    const byVacancy = new Map<string, Record<Stage, number>>();
    const rows: { vacancy_id: string; stage: Stage; total: number }[] =
      counts.data;
    for (const { vacancy_id, stage, total } of rows) {
      const byStage = byVacancy.get(vacancy_id) ?? noCandidates();
      byStage[stage] += total;
      byVacancy.set(vacancy_id, byStage);
    }

    return vacancies.map((vacancy) => {
      const byStage = byVacancy.get(vacancy.id) ?? noCandidates();
      return {
        ...vacancy,
        byStage,
        candidates: Object.values(byStage).reduce((a, b) => a + b, 0),
      };
    });
  },
);

export async function getDashboard(): Promise<Dashboard> {
  const database = await getDatabase();
  const companyId = await getCurrentCompanyId();

  const [vacancies, recent] = await Promise.all([
    listVacanciesWithCounts(),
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

  const stageTotals = noCandidates();
  for (const { byStage } of vacancies) {
    for (const stage of Object.keys(stages) as Stage[]) {
      stageTotals[stage] += byStage[stage];
    }
  }

  return {
    vacancies,
    stageTotals,
    totalApplications: Object.values(stageTotals).reduce((a, b) => a + b, 0),
    recent: recent.data.map(({ vacancies, ...application }) => ({
      ...application,
      vacancy: vacancies,
    })),
  };
}
