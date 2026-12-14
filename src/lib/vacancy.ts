import { readText } from "./form";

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

  function read(name: keyof typeof maxLengths, missing?: string) {
    return readText(form, name, errors, {
      max: maxLengths[name],
      missing,
      multiline: name === "description",
    });
  }

  const details = {
    title: read("title", "Enter a job title."),
    location: read("location", "Enter a location."),
    job_type: form.get("job_type") as JobType,
    salary: read("salary") || null,
    description: read("description", "Enter a description."),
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

const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Europe/London",
});

/** Such as "9 December 2026 at 14:05". */
export function formatDateTime(date: string) {
  return dateTimeFormat.format(new Date(date));
}
