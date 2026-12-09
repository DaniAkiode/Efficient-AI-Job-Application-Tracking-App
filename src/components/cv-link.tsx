import type { CvType } from "@/lib/application";

/** Opens a PDF CV in a new tab, or downloads a Word one. */
export function CvLink({
  applicationId,
  name,
  fileName,
  type,
  className,
}: {
  applicationId: string;
  name: string;
  fileName: string;
  type: CvType;
  className?: string;
}) {
  // Browsers can't show Word files, so a new tab would be left blank.
  const opensInBrowser = type === "pdf";
  const label = opensInBrowser ? "Open CV" : "Download CV";

  return (
    <a
      href={`/applications/${applicationId}/cv`}
      target={opensInBrowser ? "_blank" : undefined}
      title={fileName}
      aria-label={`${label} for ${name}`}
      className={className}
    >
      {label}
    </a>
  );
}
