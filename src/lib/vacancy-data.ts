import "server-only";
import { randomInt } from "node:crypto";
import { cache } from "react";
import { getCurrentCompanyId } from "./company";
import { getDatabase } from "./supabase";
import type { PublicVacancy, Status, Vacancy, VacancyDetails } from "./vacancy";

function isId(value: string) {
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}

/** Makes the end of a public web address, such as "bar-manager-k3x9w2pf". */
function createSlug(title: string) {
  const words = title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // é becomes e
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-|-$/g, "");
  const characters = "abcdefghjkmnpqrstuvwxyz23456789";
  const code = Array.from(
    { length: 8 },
    () => characters[randomInt(characters.length)],
  );

  return `${words || "job"}-${code.join("")}`;
}

export async function listVacancies(): Promise<Vacancy[]> {
  const database = await getDatabase();
  const { data } = await database
    .from("vacancies")
    .select(
      "id, status, slug, published_at, title, location, job_type, salary, description",
    )
    .eq("company_id", await getCurrentCompanyId())
    .order("created_at", { ascending: false })
    .throwOnError();

  return data;
}

export const getVacancy = cache(async (id: string): Promise<Vacancy | null> => {
  const database = await getDatabase();
  if (!isId(id)) return null;

  const { data } = await database
    .from("vacancies")
    .select(
      "id, status, slug, published_at, title, location, job_type, salary, description",
    )
    .eq("id", id)
    .eq("company_id", await getCurrentCompanyId())
    .maybeSingle()
    .throwOnError();

  return data;
});

/** Finds a vacancy for its public page. Drafts are never returned. */
export const getPublicVacancy = cache(
  async (slug: string): Promise<PublicVacancy | null> => {
    const database = await getDatabase();
    const { data } = await database
      .from("vacancies")
      .select(
        "status, published_at, title, location, job_type, salary, description, company:companies!inner (name)",
      )
      .eq("slug", slug)
      .in("status", ["published", "closed"])
      .maybeSingle()
      .overrideTypes<PublicVacancy, { merge: false }>()
      .throwOnError();

    return data;
  },
);

/** Saves a new draft and returns its ID. */
export async function createVacancy(details: VacancyDetails): Promise<string> {
  const database = await getDatabase();
  const { data } = await database
    .from("vacancies")
    .insert({ ...details, company_id: await getCurrentCompanyId() })
    .select("id")
    .single()
    .throwOnError();

  return data.id;
}

async function changeVacancy(
  id: string,
  changes: Partial<Omit<Vacancy, "id">>,
  allowedStatuses: Status[],
) {
  const database = await getDatabase();
  if (!isId(id)) return;

  await database
    .from("vacancies")
    .update(changes)
    .eq("id", id)
    .eq("company_id", await getCurrentCompanyId())
    .in("status", allowedStatuses)
    .throwOnError();
}

export async function updateVacancy(id: string, details: VacancyDetails) {
  await changeVacancy(id, details, ["draft", "published", "closed"]);
}

/** Publishes a draft, or reopens a closed vacancy at the same web address. */
export async function publishVacancy(id: string) {
  const vacancy = await getVacancy(id);
  if (!vacancy) return;

  await changeVacancy(
    id,
    {
      status: "published",
      slug: vacancy.slug ?? createSlug(vacancy.title),
      published_at: vacancy.published_at ?? new Date().toISOString(),
    },
    [vacancy.status],
  );
}

export async function closeVacancy(id: string) {
  await changeVacancy(id, { status: "closed" }, ["published"]);
}
