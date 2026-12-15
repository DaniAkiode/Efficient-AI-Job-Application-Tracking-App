import "server-only";
import { getCurrentCompany } from "./company";
import { areEmailsOn, sendEmail } from "./email";
import { sendsUpdate, type Stage, type StageChange } from "./pipeline";
import { getPrivacyNotice, icoUrl } from "./privacy";
import { getDatabase } from "./supabase";

type Job = { title: string; companyName: string };

function getFooter({ companyName }: Job) {
  return `Sent by HireFlow for ${companyName}. Replies to this email aren't read.`;
}

/** Tells someone who applied online that their application arrived. */
export async function sendApplicationReceived(to: string, job: Job) {
  if (!areEmailsOn()) return;

  await sendEmail({
    to,
    subject: `Your application for ${job.title}`,
    // Anyone can fill in the public form with someone else's email address, so
    // nothing they typed is repeated here. Otherwise it could be used for spam.
    content: {
      heading: "We've got your application",
      paragraphs: [
        "Hello,",
        `Thank you for applying for ${job.title} at ${job.companyName}. They have your application and CV.`,
        "We'll email you when there's news.",
        `If you didn't apply for this job, someone may have entered your email address by mistake. You can ask ${job.companyName} to delete the application.`,
      ],
      footer: getFooter(job),
    },
  });
}

/** Tells someone added by an employer that their details are held, and their rights. */
export async function sendPrivacyNotice(to: string, name: string, job: Job) {
  if (!areEmailsOn()) return;

  const { use, rights } = getPrivacyNotice(job.companyName);
  await sendEmail({
    to,
    subject: `${job.companyName} is holding your details`,
    content: {
      heading: "You've been added as a candidate",
      paragraphs: [
        `Hello ${name},`,
        `${job.companyName} has added you as a candidate for ${job.title}. They gave us your name, email address, CV and, if they had it, your phone number.`,
        use,
        rights,
        `You can also complain to the Information Commissioner's Office: ${icoUrl}`,
      ],
      footer: getFooter(job),
    },
  });
}

/** What candidates are told at each stage. Nobody is told they're back at Applied. */
const updates: Record<Exclude<Stage, "applied">, (job: Job) => string[]> = {
  screening: ({ title, companyName }) => [
    `${companyName} is now reviewing your application for ${title}.`,
    "You don't need to do anything. We'll email you when there's news.",
  ],
  interview: ({ title, companyName }) => [
    `Good news: your application for ${title} has reached the interview stage.`,
    `${companyName} will contact you to arrange it.`,
  ],
  offer: ({ title, companyName }) => [
    `Good news: your application for ${title} has reached the offer stage.`,
    `${companyName} will contact you with the details.`,
  ],
  hired: ({ title, companyName }) => [
    `Congratulations! ${companyName} has marked you as hired for ${title}.`,
    "They'll contact you about what happens next.",
  ],
  rejected: ({ title, companyName }) => [
    `Thank you for applying for ${title} at ${companyName}, and for the time you put into it.`,
    `We're sorry to tell you that ${companyName} isn't taking your application any further this time.`,
    "We wish you the best with your search.",
  ],
};

const headings: Record<Exclude<Stage, "applied">, string> = {
  screening: "Your application is being reviewed",
  interview: "You've reached the interview stage",
  offer: "You've reached the offer stage",
  hired: "Congratulations, you're hired",
  rejected: "About your application",
};

/**
 * Emails a candidate about the move just made, if it's one they're told about.
 * Returns false if an email should have been sent but wasn't.
 */
export async function sendStageUpdate(
  applicationId: string,
  stage: Stage,
): Promise<boolean> {
  if (!areEmailsOn() || stage === "applied") return true;

  try {
    const company = await getCurrentCompany();
    const database = await getDatabase();
    const { data } = await database
      .from("applications")
      .select(
        "name, applicants!inner (email), vacancies!inner (title), stage_changes (from_stage, to_stage, created_at)",
      )
      .eq("id", applicationId)
      .eq("applicants.company_id", company.id)
      .order("created_at", { referencedTable: "stage_changes", ascending: false })
      .limit(1, { referencedTable: "stage_changes" })
      .maybeSingle()
      .overrideTypes<
        {
          name: string;
          applicants: { email: string };
          vacancies: { title: string };
          stage_changes: StageChange[];
        },
        { merge: false }
      >()
      .throwOnError();

    // Someone may have deleted or moved the candidate again in the meantime.
    const change = data?.stage_changes[0];
    if (!data || change?.to_stage !== stage) return true;
    if (!sendsUpdate(change.from_stage, stage)) return true;

    const job = { title: data.vacancies.title, companyName: company.name };
    return await sendEmail({
      to: data.applicants.email,
      subject: `Your application for ${job.title}`,
      content: {
        heading: headings[stage],
        stage,
        paragraphs: [`Hello ${data.name},`, ...updates[stage](job)],
        footer: getFooter(job),
      },
    });
  } catch (error) {
    console.error("Couldn't prepare a stage update", error);
    return false;
  }
}
