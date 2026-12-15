import type { Stage } from "./pipeline";
import { icoUrl } from "./privacy";

/** What an email says. Every email is sent as plain text too, with the same words. */
export type EmailContent = {
  heading: string;
  /** Sets the colour at the top of the pass. */
  stage?: Stage;
  paragraphs: string[];
  footer: string;
};

/**
 * The light mode colours from globals.css, because emails can't use variables.
 * Each stage has a background and a text colour.
 */
const stageColours: Record<Stage, [string, string]> = {
  applied: ["#ff5ca3", "#070a0a"], // HireFlow's pink, as there's no stage to show yet
  screening: ["#a9e8e0", "#070a0a"],
  interview: ["#1fc7b6", "#070a0a"],
  offer: ["#ffb8d6", "#070a0a"],
  hired: ["#ff5ca3", "#070a0a"],
  rejected: ["#2b3432", "#ffffff"],
};

const headingFont = "Sora,'Arial Black',Arial,sans-serif";
const textFont = "Geist,system-ui,-apple-system,'Segoe UI',Arial,sans-serif";

/** Shows text exactly as it was typed, so a name can never add a link or an image. */
function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderParagraph(text: string) {
  const html = escapeHtml(text).replaceAll(
    icoUrl,
    `<a href="${icoUrl}" style="color:#b80f58;font-weight:600;">${icoUrl}</a>`,
  );
  return `<p style="margin:0 0 16px;">${html}</p>`;
}

/**
 * Lays an email out as a staff pass, like the rest of HireFlow. Email apps only
 * understand simple pages, so it uses tables and inline styles, and no images,
 * which many apps hide. The pass is white in dark mode too, as on the site.
 */
export function renderEmail({
  heading,
  stage = "applied",
  paragraphs,
  footer,
}: EmailContent) {
  const [top, topText] = stageColours[stage];
  const title = escapeHtml(heading);

  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${title}</title>
<style>
:root { color-scheme: light dark; }
@media (prefers-color-scheme: dark) {
  .page { background: #070a0a !important; }
  .logo { color: #ffffff !important; }
  .footer { color: #a9b8b5 !important; }
}
</style>
</head>
<body class="page" style="margin:0;padding:0;background:#f4f6f6;">
<table role="presentation" class="page" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f6f6;">
<tr><td align="center" style="padding:32px 16px 40px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;font-family:${textFont};font-size:16px;line-height:1.5;text-align:left;">
<tr><td class="logo" style="padding:0 4px 20px;color:#121212;font-family:${headingFont};font-size:21px;font-weight:700;letter-spacing:-0.6px;">HireFlow</td></tr>
<tr><td style="background:#ffffff;border-radius:26px;box-shadow:0 7px 0 #bcc7c5;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td bgcolor="${top}" style="padding:16px 28px 22px;background:${top};border-radius:26px 26px 0 0;">
<table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto 18px;"><tr><td width="38" height="7" style="width:38px;height:7px;background:${topText};border-radius:4px;font-size:0;line-height:0;">&nbsp;</td></tr></table>
<h1 style="margin:0;color:${topText};font-family:${headingFont};font-size:26px;font-weight:800;line-height:1.15;letter-spacing:-0.9px;">${title}</h1>
</td></tr>
<tr><td style="padding:24px 28px 14px;color:#070a0a;word-break:break-word;">
${paragraphs.map(renderParagraph).join("\n")}
</td></tr>
</table>
</td></tr>
<tr><td class="footer" style="padding:27px 4px 0;color:#55605e;font-size:14px;word-break:break-word;">${escapeHtml(footer)}</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

/** The same email for apps that only show plain text. The subject covers the heading. */
export function renderEmailText({ paragraphs, footer }: EmailContent) {
  return [...paragraphs, footer].join("\n\n");
}
