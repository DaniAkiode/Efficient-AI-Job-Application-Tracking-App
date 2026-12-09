import "server-only";
import { getCurrentCompanyId } from "./company";
import { isId } from "./id";
import { isStage, type Stage } from "./pipeline";
import { getDatabase } from "./supabase";

/** Moves one of the current company's applications to another stage, and records the move. */
export async function moveApplication(
  applicationId: string,
  stage: Stage,
): Promise<"moved" | "unchanged" | "not_found"> {
  if (!isId(applicationId) || !isStage(stage)) return "not_found";

  const database = await getDatabase();
  const { data } = await database
    .rpc("move_application", {
      p_company_id: await getCurrentCompanyId(),
      p_application_id: applicationId,
      p_stage: stage,
    })
    .throwOnError();

  return data;
}
