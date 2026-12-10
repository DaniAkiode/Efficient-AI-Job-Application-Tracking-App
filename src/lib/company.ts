import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getUserId } from "./auth";
import { getDatabase } from "./supabase";

export type Company = { id: string; name: string };

/**
 * The company of the person logged in. Anyone who isn't logged in is sent to
 * the login page, so no employer data can be read or changed without this.
 */
export const getCurrentCompany = cache(async (): Promise<Company> => {
  const userId = await getUserId();
  if (!userId) redirect("/login");

  const database = await getDatabase();
  const { data } = await database
    .from("users")
    .select("company:companies!inner (id, name)")
    .eq("id", userId)
    .maybeSingle()
    .overrideTypes<{ company: Company }, { merge: false }>()
    .throwOnError();

  // Every account gets a company when it's created, so this only happens if the
  // account was deleted while still logged in somewhere.
  if (!data) throw new Error("This account isn't linked to a company.");

  return data.company;
});

export async function getCurrentCompanyId() {
  return (await getCurrentCompany()).id;
}
