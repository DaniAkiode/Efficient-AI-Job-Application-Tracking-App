# HireFlow – Build Plan

We build one stage at a time. Each stage ends with something you can try in the browser, and the next one starts only when its "Done when" check passes. We'll plan the details of each stage when we reach it.

We build the features first and add accounts near the end. Until Stage 7 there is no login, so:

- **Only run the features on your own computer.** Don't connect the live site to the database yet, or anyone could open the employer pages.
- **Use one test company.** All data is linked to it from the start, so adding accounts later doesn't mean rebuilding.

Use made-up candidates only until Stage 11 is finished.

| Stage | What you'll have at the end | Status |
|---|---|---|
| 1. Set up | An empty app live on the web | Done |
| 2. Vacancies | Employers can publish jobs | Done |
| 3. Applications | Candidates can apply with a CV | Done |
| 4. Candidates | Employers can add, view and delete candidates | Done |
| 5. Pipeline | Employers can move candidates through hiring stages | Done |
| 6. Dashboard | Employers see all their hiring at a glance | Done |
| 7. Accounts | Employers can sign up and log in, and the features go live | Done |
| 8. Emails | Candidates are told about their progress, tested with your own email address | Done |
| 9. Security | The app is protected against common attacks and spam | Done |
| 10. Design | A polished, consistent look that works well on phones | In progress |
| 11. Launch | A tested app that can email anyone, ready to show people | Not started |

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
- [x] Let employers delete a vacancy, with its applications and CVs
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
- [x] Connect the live site to Supabase, once everything above works

Until Stage 11, account emails such as password resets use Supabase's built-in sender, which only sends a few emails an hour, and only to members of your Supabase team. That's fine for testing, but it means email confirmation stays off for now, so new accounts can log in straight away.

**Done when:** you can sign up, log out and log back in, employer pages can't be opened while logged out, and two test companies can't see each other's vacancies, candidates or CVs.

## Stage 8: Emails

**You'll need:** a free Resend account.

Without a domain name, Resend only delivers to your own Resend account's address. That's enough to build and test the emails for free. The parts that need a domain are in Stage 11, and until then the live site sends no candidate emails.

- [x] Connect the app on your computer to Resend
- [x] Send a confirmation when someone applies, and a privacy notice when an employer adds someone
- [x] Send updates when a candidate moves forward a stage, asking the employer to confirm every move first

**Done when:** each email reaches your own inbox, and cancelling a move sends nothing and leaves the candidate where they were.

## Stage 9: Security

- [x] Add security headers, so browsers block common attacks such as other sites showing HireFlow pages inside their own
- [x] Protect the application, sign-up and login forms from bots and spam, and limit how often each can be sent
- [x] Turn on Supabase's Security Advisor and fix anything it finds
- [x] Get automatic alerts when a package the app uses needs a security update
- [x] Clean everything typed into a form, and check it can't run as code, change a database query or add people to an email
- [x] Check every employer page, form and CV link, to make sure no company can ever reach another's data

**Done when:** a free header check of the live site, such as the MDN HTTP Observatory, finds no serious problems, a form sent too many times is refused, the Security Advisor shows nothing unexplained, and a second test company can't reach any of the first company's data.

The Security Advisor will always show two things on Supabase's free plan. "RLS Enabled No Policy" on each table is deliberate: only the app's server can use them. "Leaked password protection disabled" is a paid feature, so the app does the same check itself with the free Pwned Passwords service.

## Stage 10: Design

- [x] Choose the look: colours, fonts, spacing and a simple logo
- [x] Add a light mode, a dark mode and settings for the moving effects
- [x] Redesign the home page, so it explains HireFlow and leads to sign-up
- [x] Apply the look to every page: the menu, dashboard, forms, pipeline board, and the loading, empty and error messages
- [x] Make every page work well on a phone
- [x] Give the emails from Stage 8 the same look
- [x] Check accessibility: every page passes an automated check in light and dark mode, and the main journeys work with only a keyboard
- [x] Try the main journeys with a screen reader, such as Narrator on Windows

**Done when:** every page looks like part of one product on a computer and a phone, and an accessibility check such as Lighthouse finds no serious problems.

## Stage 11: Launch

**You'll need:** a domain name you own, which costs a few pounds a year. Resend needs one to email anyone but you.

- [ ] Verify the domain with Resend
- [ ] Send Supabase's account emails, such as password resets, through Resend
- [ ] Turn email confirmation back on, so each new account proves it owns its email address
- [ ] Connect the live site to Resend, once everything above works
- [ ] Test the whole journey on a computer and a phone
- [ ] Set how long CVs are kept, and write the privacy policy
- [ ] Add demo data and a README for your portfolio

**Done when:** emails reach people other than you, and someone who has never seen HireFlow can sign up, publish a job and receive an application within 10 minutes, without help.
