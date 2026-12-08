export const jobTypes = {
  full_time: "Full-time",
  part_time: "Part-time",
  temporary: "Temporary",
  contract: "Contract",
  apprenticeship: "Apprenticeship",
};

export const statuses = {
  draft: "Draft",
  published: "Published",
  closed: "Closed",
};

export type JobType = keyof typeof jobTypes;
export type Status = keyof typeof statuses;

/** The parts of a vacancy that an employer fills in. */
export type VacancyDetails = {
  title: string;
  location: string;
  job_type: JobType;
  salary: string | null;
  description: string;
};

export type Vacancy = VacancyDetails & {
  id: string;
  status: Status;
  slug: string | null;
  published_at: string | null;
};

/** What anyone with the link can see. */
export type PublicVacancy = VacancyDetails & {
  status: Exclude<Status, "draft">;
  published_at: string;
  company: { name: string };
};

export type VacancyErrors = Partial<Record<keyof VacancyDetails, string>>;

export const maxLengths = {
  title: 100,
  location: 100,
  salary: 100,
  description: 10000,
};

/** Checks a submitted form. The browser checks it too, but that can be bypassed. */
export function readVacancyForm(
  form: FormData,
): { details: VacancyDetails } | { errors: VacancyErrors } {
  const errors: VacancyErrors = {};

  function readText(name: keyof typeof maxLengths, missing?: string) {
    const value = form.get(name);
    // Browsers send line breaks as \r\n, which would count as two characters.
    const text =
      typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : "";
    const max = maxLengths[name];

    if (!text && missing) errors[name] = missing;
    if (text.length > max) {
      errors[name] = `Use ${max.toLocaleString("en-GB")} characters or fewer.`;
    }
    return text;
  }

  const details = {
    title: readText("title", "Enter a job title."),
    location: readText("location", "Enter a location."),
    job_type: form.get("job_type") as JobType,
    salary: readText("salary") || null,
    description: readText("description", "Enter a description."),
  };

  if (!Object.hasOwn(jobTypes, String(details.job_type))) {
    errors.job_type = "Choose a job type.";
  }

  return Object.keys(errors).length > 0 ? { errors } : { details };
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long",
  timeZone: "Europe/London",
});

export function formatDate(date: string) {
  return dateFormat.format(new Date(date));
}
