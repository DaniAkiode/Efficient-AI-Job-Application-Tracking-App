# HireFlow – Build Plan

We build one stage at a time. Each stage ends with something you can try in the browser, and the next one starts only when its "Done when" check passes. We'll plan the details of each stage when we reach it.

Use made-up candidates only until Stage 9 is finished.

| Stage | What you'll have at the end | Status |
|---|---|---|
| 1. Set up | An empty app live on the web | In progress |
| 2. Accounts | Employers can sign up and log in | Not started |
| 3. Vacancies | Employers can publish jobs | Not started |
| 4. Applications | Candidates can apply with a CV | Not started |
| 5. Candidates | Employers can add, view and delete candidates | Not started |
| 6. Pipeline | Employers can move candidates through hiring stages | Not started |
| 7. Emails | Candidates are told about their progress | Not started |
| 8. Dashboard | Employers see all their hiring at a glance | Not started |
| 9. Launch | A tested app, ready to show people | Not started |

---

## Stage 1: Set up

**You'll need:** a free Vercel account.

- [x] Create the Next.js app
- [x] Add a simple HireFlow home page and basic styling
- [ ] Connect GitHub to Vercel, so every push to `main` goes live

**Done when:** the home page opens at a public web address.

## Stage 2: Accounts

**You'll need:** a free Supabase account, with the project in the London region.

- [ ] Connect the app to Supabase
- [ ] Create the company and user tables
- [ ] Build sign-up, login and logout
- [ ] Block logged-out visitors from employer pages

**Done when:** you can sign up, log out and log back in, and employer pages can't be opened while logged out.

## Stage 3: Vacancies

- [ ] Create the vacancies table, with each company limited to its own data
- [ ] Build the vacancy list and the create and edit forms
- [ ] Add publish and close buttons
- [ ] Give each published vacancy a public page with a unique URL

**Done when:** a logged-out visitor can open a published job, but not a draft, and two test companies can't see each other's vacancies in their accounts.

## Stage 4: Applications

- [ ] Create the applicant and application tables, so one person can apply for several jobs
- [ ] Set up private CV storage
- [ ] Add the application form, CV upload and privacy notice to the public job page
- [ ] Show employers a simple list of applications for each vacancy

**Done when:** you can apply from a logged-out browser, and only the right employer can see the application and open the CV.

**Milestone:** this is the first version that does HireFlow's main job. Time yourself from sign-up to first application; the target is under 10 minutes.

## Stage 5: Candidates

- [ ] Build the applicant profile: contact details, CV, application history and how they were added
- [ ] Add a form for employers to add a candidate to a vacancy themselves
- [ ] Let employers delete a candidate, including their CV

**Done when:** a manually added candidate appears in the same list as one who applied online, and deleting a candidate removes all their data.

## Stage 6: Pipeline

- [ ] Build a board with six columns: Applied, Screening, Interview, Offer, Hired and Rejected
- [ ] Let employers drag candidates between columns, with a menu as an alternative for phones and keyboards
- [ ] Record each move in the candidate's history

**Done when:** you can move a candidate through the pipeline, and they're still in the right column after a refresh.

## Stage 7: Emails

**You'll need:** a Resend account and a domain name you own. Domains usually cost money each year, and Resend needs one to email real candidates.

- [ ] Connect Resend and verify the domain
- [ ] Send a confirmation when someone applies, and a privacy notice when an employer adds someone
- [ ] Send updates when a candidate changes stage, asking the employer to confirm before any rejection email
- [ ] Send Supabase's account emails, such as password resets, through Resend too

**Done when:** each email reaches a test inbox, and cancelling a rejection sends nothing and leaves the candidate where they were.

## Stage 8: Dashboard

- [ ] Show open vacancies, applicants per stage and recent applications
- [ ] Make it the first page after login
- [ ] Add a helpful starting point for new employers with no vacancies yet

**Done when:** the numbers match the test data, and a new employer can tell what to do first.

## Stage 9: Launch

- [ ] Test the whole journey on a computer and a phone
- [ ] Review security: company data separation, CV access and spam protection on the public form
- [ ] Set how long CVs are kept, and write the privacy policy
- [ ] Add demo data and a README for your portfolio

**Done when:** someone who has never seen HireFlow can sign up, publish a job and receive an application within 10 minutes, without help.
