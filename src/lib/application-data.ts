import "server-only";
import { randomUUID } from "node:crypto";
import {
  cvTypes,
  type Application,
  type ApplicationDetails,
  type ApplicationProblem,
  type CvType,
} from "./application";
import { getCurrentCompanyId } from "./company";
import { isId } from "./id";
import { getDatabase } from "./supabase";
import { getPublicVacancy } from "./vacancy-data";

const closed: ApplicationProblem = {
  errors: {},
  message: "Sorry, this job is no longer taking applications.",
};

function getCvPath(applicationId: string, type: CvType) {
  return `${applicationId}.${type}`;
}

/** Checks what a file really is, because anything can be named "cv.pdf". */
function isRealFile(contents: Buffer, type: CvType) {
  return type === "pdf"
    ? contents.subarray(0, 1024).includes("%PDF-")
    : contents.subarray(0, 4).equals(Buffer.from("PK\x03\x04")); // a zip, like all .docx files
}

/** Saves an application from a public job page. Returns null if it worked. */
export async function saveApplication(
  slug: string,
  { name, email, phone, cv, cv_name, cv_type }: ApplicationDetails,
): Promise<ApplicationProblem | null> {
  const job = await getPublicVacancy(slug);
  if (job?.status !== "published") return closed;

  const contents = Buffer.from(await cv.arrayBuffer());
  if (!isRealFile(contents, cv_type)) {
    return {
      errors: {
        cv: "We couldn't read this file. Try saving your CV as a PDF again.",
      },
    };
  }

  const database = await getDatabase();
  const cvs = database.storage.from("cvs");
  const id = randomUUID();
  const cvPath = getCvPath(id, cv_type);

  // The CV goes first, so a saved application always has one.
  const upload = await cvs.upload(cvPath, contents, {
    contentType: cvTypes[cv_type],
  });
  if (upload.error) throw upload.error;

  const { data: outcome } = await database
    .rpc("submit_application", {
      p_id: id,
      p_slug: slug,
      p_email: email,
      p_name: name,
      p_phone: phone,
      p_cv_name: cv_name,
      p_cv_type: cv_type,
    })
    .throwOnError();

  if (outcome === "saved") return null;

  const removal = await cvs.remove([cvPath]);
  if (removal.error) console.error("Couldn't remove an unused CV", removal.error);

  // Someone applying twice sees the usual message. Otherwise, anyone could type
  // in an email address to find out whether that person had applied.
  return outcome === "duplicate" ? null : closed;
}

export async function listApplications(
  vacancyId: string,
): Promise<Application[]> {
  const database = await getDatabase();
  const { data } = await database
    .from("applications")
    .select(
      "id, name, phone, cv_name, cv_type, created_at, applicants!inner (email)",
    )
    .eq("vacancy_id", vacancyId)
    .eq("applicants.company_id", await getCurrentCompanyId())
    .order("created_at", { ascending: false })
    .overrideTypes<
      (Omit<Application, "email"> & { applicants: { email: string } })[],
      { merge: false }
    >()
    .throwOnError();

  return data.map(({ applicants, ...application }) => ({
    ...application,
    email: applicants.email,
  }));
}

/** Fetches a CV, if it was sent to the current company. */
export async function getCv(applicationId: string) {
  const database = await getDatabase();
  if (!isId(applicationId)) return null;

  const { data: application } = await database
    .from("applications")
    .select("id, cv_name, cv_type, applicants!inner ()")
    .eq("id", applicationId)
    .eq("applicants.company_id", await getCurrentCompanyId())
    .maybeSingle()
    .overrideTypes<
      { id: string; cv_name: string; cv_type: CvType },
      { merge: false }
    >()
    .throwOnError();
  if (!application) return null;

  const { id, cv_name, cv_type } = application;
  const { data: file, error } = await database.storage
    .from("cvs")
    .download(getCvPath(id, cv_type));
  if (error) throw error;

  return { file, name: cv_name, type: cv_type };
}
