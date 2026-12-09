import { notFound } from "next/navigation";
import { cvTypes } from "@/lib/application";
import { getCv } from "@/lib/application-data";

function encodeFileName(name: string) {
  return encodeURIComponent(name).replace(
    /['()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16)}`,
  );
}

/** Opens a CV. It comes through the app, so the file never has its own link. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/applications/[id]/cv">,
) {
  const cv = await getCv((await params).id);
  if (!cv) notFound();

  // Browsers can show a PDF, but Word files have to be downloaded.
  const disposition = cv.type === "pdf" ? "inline" : "attachment";

  return new Response(cv.file, {
    headers: {
      "Content-Type": cvTypes[cv.type],
      "Content-Disposition": `${disposition}; filename*=UTF-8''${encodeFileName(cv.name)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
