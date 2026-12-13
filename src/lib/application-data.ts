import "server-only";
import { randomUUID } from "node:crypto";
import { after } from "next/server";
import {
  cvTypes,
  type Application,
  type ApplicationDetails,
  type ApplicationProblem,
  type CvType,
} from "./application";
import { sendApplicationReceived, sendPrivacyNotice } from "./candidate-emails";
import { getCurrentCompany, getCurrentCompanyId } from "./company";
import { isId } from "./id";
import { getDatabase } from "./supabase";
import { getPublicVacancy, getVacancy } from "./vacancy-data";

type Outcome = "saved" | "duplicate" | "closed" | "not_found";

const closed: ApplicationProblem = {
  errors: {},
  message: "Sorry, this job is no longer taking applications.",
};

const unreadable: ApplicationProblem = {
  errors: {
    cv: "We couldn't read this file. Try saving the CV as a PDF again.",
  },
};

export function getCvPath(applicationId: string, type: CvType) {
  return `${applicationId}.${type}`;
}

/** Checks what a file really is, because anything can be named "cv.pdf". */
function isRealFile(contents: Buffer, type: CvType) {
  return type === "pdf"
    ? contents.subarray(0, 1024).includes("%PDF-")
    : contents.subarray(0, 4).equals(Buffer.from("PK\x03\x04")); // a zip, like all .docx files
}

/**
 * Stores the CV, then calls `save` to save the application with the ID given.
 * If the application isn't saved, the CV is removed again.
 */
async function saveWithCv(
  { cv, cv_type }: ApplicationDetails,
  save: (id: string) => Promise<Outcome>,
): Promise<Outcome | "unreadable"> {
  const contents = Buffer.from(await cv.arrayBuffer());
  if (!isRealFile(contents, cv_type)) return "unreadable";

  const cvs = (await getDatabase()).storage.from("cvs");
  const id = randomUUID();
  const cvPath = getCvPath(id, cv_type);

  // The CV goes first, so a saved application always has one.
  const upload = await cvs.upload(cvPath, contents, {
    contentType: cvTypes[cv_type],
  });
  if (upload.error) throw upload.error;

  const outcome = await save(id);
  if (outcome !== "saved") {
    const removal = await cvs.remove([cvPath]);
    if (removal.error) console.error("Couldn't remove an unused CV", removal.error);
  }
  return outcome;
}

/** Saves an application from a public job page. Returns null if it worked. */
export async function saveApplication(
  slug: string,
  details: ApplicationDetails,
): Promise<ApplicationProblem | null> {
  const job = await getPublicVacancy(slug);
  if (job?.status !== "published") return closed;

  const database = await getDatabase();
  const outcome = await saveWithCv(details, async (id) => {
    const { data } = await database
      .rpc("submit_application", {
        p_id: id,
        p_slug: slug,
        p_email: details.email,
        p_name: details.name,
        p_phone: details.phone,
        p_cv_name: details.cv_name,
        p_cv_type: details.cv_type,
      })
      .throwOnError();
    return data;
  });

  if (outcome === "unreadable") return unreadable;
  if (outcome === "closed") return closed;
  if (outcome === "saved") {
    // Sent after the page has loaded, so how long it takes doesn't give away
    // whether this person had already applied.
    after(() =>
      sendApplicationReceived(details.email, {
        title: job.title,
        companyName: job.company.name,
      }),
    );
  }
  // Someone applying twice sees the usual message. Otherwise, anyone could type
  // in an email address to find out whether that person had applied.
  return null;
}

/** Adds a candidate to one of the current company's vacancies. Returns null if it worked. */
export async function addCandidate(
  vacancyId: string,
  details: ApplicationDetails,
): Promise<ApplicationProblem | null> {
  const notFound = {
    errors: {},
    message: "This vacancy can't take candidates. It may have been deleted.",
  };
  if (!isId(vacancyId)) return notFound;

  const database = await getDatabase();
  const company = await getCurrentCompany();
  const vacancy = await getVacancy(vacancyId);
  if (!vacancy) return notFound;

  const outcome = await saveWithCv(details, async (id) => {
    const { data } = await database
      .rpc("add_candidate", {
        p_company_id: company.id,
        p_vacancy_id: vacancyId,
        p_id: id,
        p_email: details.email,
        p_name: details.name,
        p_phone: details.phone,
        p_cv_name: details.cv_name,
        p_cv_type: details.cv_type,
      })
      .throwOnError();
    return data;
  });

  if (outcome === "saved") {
    after(() =>
      sendPrivacyNotice(details.email, details.name, {
        title: vacancy.title,
        companyName: company.name,
      }),
    );
    return null;
  }
  if (outcome === "unreadable") return unreadable;
  if (outcome === "duplicate") {
    return {
      errors: {
        email:
          "Someone with this email address is already a candidate for this job.",
      },
    };
  }
  return notFound;
}

export async function listApplications(
  vacancyId: string,
): Promise<Application[]> {
  const database = await getDatabase();
  const { data } = await database
    .from("applications")
    .select(
      "id, applicant_id, name, phone, cv_name, cv_type, source, stage, stage_changed_at, created_at, applicants!inner (email)",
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
