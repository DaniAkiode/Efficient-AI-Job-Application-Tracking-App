import { readText } from "./form";
import type { Stage } from "./pipeline";

/** Vercel accepts up to 4.5 MB at a time, so this leaves room for the other fields. */
const maxCvBytes = 4 * 1024 * 1024;

export const cvTypes = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export type CvType = keyof typeof cvTypes;

/** How an application arrived, worded to go before its date. */
export const sources = {
  online: "Applied online",
  employer: "Added by you",
};

export type Source = keyof typeof sources;

/** What an employer sees in a vacancy's list of applications. */
export type Application = {
  id: string;
  applicant_id: string;
  name: string;
  email: string;
  phone: string | null;
  cv_name: string;
  cv_type: CvType;
  source: Source;
  stage: Stage;
  stage_changed_at: string;
  created_at: string;
};

/** What a candidate fills in. */
export type ApplicationDetails = {
  name: string;
  email: string;
  phone: string | null;
  cv: File;
  cv_name: string;
  cv_type: CvType;
};

export type ApplicationErrors = {
  name?: string;
  email?: string;
  phone?: string;
  cv?: string;
};

/** Why an application couldn't be sent. */
export type ApplicationProblem = {
  errors: ApplicationErrors;
  message?: string;
};

export const maxLengths = { name: 100, email: 254, phone: 30 };

function getCvType(file: File): CvType | undefined {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) return "pdf";
  if (name.endsWith(".docx")) return "docx";
}

function cleanFileName(name: string, type: CvType) {
  const title = name
    .slice(0, -(type.length + 1))
    .replace(/[\p{Cc}\\/]/gu, "")
    .slice(0, 150)
    .toWellFormed()
    .trim();
  return `${title || "CV"}.${type}`;
}

/**
 * Checks an application. This runs in the browser, for a quick answer, and again
 * on the server, because the browser's check can be bypassed.
 */
export function readApplicationForm(
  form: FormData,
): { details: ApplicationDetails } | { errors: ApplicationErrors } {
  const errors: ApplicationErrors = {};

  const name = readText(form, "name", errors, {
    max: maxLengths.name,
    missing: "Enter your full name.",
  });
  const email = readText(form, "email", errors, {
    max: maxLengths.email,
    missing: "Enter your email address.",
  }).toLowerCase();
  const phone = readText(form, "phone", errors, { max: maxLengths.phone });

  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(email)) {
    errors.email = "Enter an email address like name@example.com.";
  }

  const cv = form.get("cv");
  if (!(cv instanceof File) || cv.size === 0) {
    errors.cv = "Choose your CV.";
    return { errors };
  }

  const type = getCvType(cv);
  if (!type) {
    errors.cv = "Choose a PDF or Word (.docx) file.";
  } else if (cv.size > maxCvBytes) {
    errors.cv = "Choose a file smaller than 4 MB.";
  }
  if (!type || Object.keys(errors).length > 0) return { errors };

  return {
    details: {
      name,
      email,
      phone: phone || null,
      cv,
      cv_name: cleanFileName(cv.name, type),
      cv_type: type,
    },
  };
}
