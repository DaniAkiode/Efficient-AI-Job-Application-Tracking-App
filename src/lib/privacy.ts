/** The privacy wording shared by the application form and the emails. */

export const icoUrl = "https://ico.org.uk/make-a-complaint/";

// Stage 11: add how long applications are kept and how to contact the company.
export function getPrivacyNotice(companyName: string) {
  return {
    use: `${companyName} will use your details and CV to consider you for this job and to contact you about it. The legal basis is ${companyName}'s legitimate interest in recruiting staff. HireFlow, the recruitment service ${companyName} uses, stores them privately on ${companyName}'s behalf.`,
    rights: `You can ask ${companyName} for a copy of your information, ask them to correct or delete it, or object to how it's used.`,
  };
}
