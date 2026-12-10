# HireFlow – Build Plan

We build one stage at a time. Each stage ends with something you can try in the browser, and the next one starts only when its "Done when" check passes. We'll plan the details of each stage when we reach it.

We build the features first and add accounts near the end. Until Stage 7 there is no login, so:

- **Only run the features on your own computer.** Don't connect the live site to the database yet, or anyone could open the employer pages.
- **Use one test company.** All data is linked to it from the start, so adding accounts later doesn't mean rebuilding.

Use made-up candidates only until Stage 9 is finished.

| Stage | What you'll have at the end | Status |
|---|---|---|
| 1. Set up | An empty app live on the web | Done |
| 2. Vacancies | Employers can publish jobs | Done |
| 3. Applications | Candidates can apply with a CV | Done |
| 4. Candidates | Employers can add, view and delete candidates | Done |
| 5. Pipeline | Employers can move candidates through hiring stages | Done |
| 6. Dashboard | Employers see all their hiring at a glance | Done |
| 7. Accounts | Employers can sign up and log in, and the features go live | In progress |
| 8. Emails | Candidates are told about their progress | Not started |
| 9. Launch | A tested app, ready to show people | Not started |

---

## Stage 1: Set up

**You'll need:** a free Vercel account.

- [x] Create the Next.js app
- [x] Add a simple HireFlow home page and basic styling
- [x] Connect GitHub to Vercel, so every push to `main` goes live

**Done when:** the home page opens at a public web address.

## Stage 2: Vacancies

**You'll need:** a free Supabase account, with the project in the London region.

- [x] Connect the app on your computer to Supabase
- [x] Create the company and vacancy tables, readable only by the app's server, and add one test company
- [x] Build the vacancy list and the create and edit forms
- [x] Add publish and close buttons
- [x] Give each published vacancy a public page with a unique URL

**Done when:** you can create, edit, publish and close a vacancy, and the public page opens for a published job but not for a draft.

## Stage 3: Applications

- [x] Create the applicant and application tables, so one person can apply for several jobs
- [x] Set up private CV storage
- [x] Add the application form, CV upload and privacy notice to the public job page
- [x] Show a simple list of applications for each vacancy on the employer pages

**Done when:** you can apply from the public job page, the application appears in that vacancy's list, and the CV opens from there but has no public link.

**Milestone:** this is the first version that does HireFlow's main job.

## Stage 4: Candidates

- [x] Build the applicant profile: contact details, CV, application history and how they were added
- [x] Add a form for employers to add a candidate to a vacancy themselves
- [x] Let employers delete a candidate, including their CV

**Done when:** a manually added candidate appears in the same list as one who applied online, and deleting a candidate removes all their data.

## Stage 5: Pipeline

- [x] Build a board with six columns: Applied, Screening, Interview, Offer, Hired and Rejected
- [x] Let employers drag candidates between columns, with a menu as an alternative for phones and keyboards
- [x] Record each move in the candidate's history

**Done when:** you can move a candidate through the pipeline, and they're still in the right column after a refresh.

## Stage 6: Dashboard

- [x] Show open vacancies, applicants per stage and recent applications
- [x] Make it the first of the employer pages
- [x] Add a helpful starting point for new employers with no vacancies yet

**Done when:** the numbers match the test data, and a new employer can tell what to do first.

## Stage 7: Accounts

- [x] Create the user table, and link each user to a company
- [x] Build sign-up, login and logout, with the dashboard as the first page after login
- [x] Replace the test company with the logged-in user's company, and limit each company to its own data
- [x] Block logged-out visitors from employer pages
- [ ] Connect the live site to Supabase, once everything above works

Until Stage 8, account emails such as password resets use Supabase's built-in sender, which only sends a few emails an hour, and only to members of your Supabase team. That's fine for testing, but it means email confirmation stays off for now, so new accounts can log in straight away.

**Done when:** you can sign up, log out and log back in, employer pages can't be opened while logged out, and two test companies can't see each other's vacancies, candidates or CVs.

## Stage 8: Emails

**You'll need:** a Resend account and a domain name you own. Domains usually cost money each year, and Resend needs one to email real candidates.

- [ ] Connect Resend and verify the domain
- [ ] Send Supabase's account emails, such as password resets, through Resend
- [ ] Turn email confirmation back on, so each new account proves it owns its email address
- [ ] Send a confirmation when someone applies, and a privacy notice when an employer adds someone
- [ ] Send updates when a candidate changes stage, asking the employer to confirm before any rejection email
- [ ] Connect the live site to Resend, once everything above works

**Done when:** each email reaches a test inbox, and cancelling a rejection sends nothing and leaves the candidate where they were.

**Milestone:** the full app is live. Time yourself from sign-up to first application; the target is under 10 minutes.

## Stage 9: Launch

- [ ] Test the whole journey on a computer and a phone
- [ ] Review security: company data separation, CV access and spam protection on the public form
- [ ] Set how long CVs are kept, and write the privacy policy
- [ ] Add demo data and a README for your portfolio

**Done when:** someone who has never seen HireFlow can sign up, publish a job and receive an application within 10 minutes, without help.
