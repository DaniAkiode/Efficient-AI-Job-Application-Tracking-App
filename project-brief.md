# HireFlow – Project Brief

## 1. What are we actually building? (Scope)

HireFlow is a web-based recruitment management platform that helps businesses organise and manage their hiring processes in one place. It will allow employers to create job vacancies, manage applicants, track recruitment progress and communicate with candidates. The goal is to reduce administrative work, improve recruitment efficiency and prevent good candidates from being overlooked.

## 2. Who is it for? (Target user)

HireFlow is initially aimed at small businesses with 5–50 employees that do not have dedicated HR departments or sophisticated recruitment systems. Its primary users will be business owners, hiring managers and small recruitment teams. The platform will focus on making recruitment accessible, straightforward and affordable.

The first users will be in the UK. HireFlow starts as a portfolio project, with the intention of scaling it into a real product later.

## 3. What's the smallest, simplest version worth shipping (MVP)?

The MVP will include:

- **Employer accounts:** registration and login, with one login per company. The database will link users to companies so teams can be added later.
- **Dashboard:** open vacancies, applicants per stage and recent applications.
- **Vacancy management:** create, edit, publish and close vacancies.
- **Public application pages (primary method):** each published vacancy has a unique URL where candidates apply and upload a CV, without creating an account.
- **Manual entry:** employers can add candidates and upload CVs themselves.
- **Applicant profiles:** contact details, CV, application history and how the candidate was added.
- **Recruitment pipeline:** move applicants through Applied, Screening, Interview, Offer, Hired and Rejected.
- **Email notifications:** one-way emails to candidates about their progress. Rejection emails need confirmation before sending.

Both entry methods feed the same applicant database and pipeline, so all candidates are managed in the same way.

### Privacy and security (UK GDPR)

- A privacy notice on every application page. Manually added candidates are also told that their data is held.
- Employers can delete a candidate's data, including the CV.
- CVs are stored privately, and each company can only see its own data.

### Not in the MVP

Team accounts, candidate accounts, two-way messaging and AI features.

### Success measure

A new employer can publish a vacancy and receive an application within 10 minutes of signing up.

## 4. What are we building this with? (Tech stack)

| Part | Choice |
|---|---|
| Frontend | React, using Next.js |
| Backend | Node.js, using Next.js server routes |
| Database | PostgreSQL (Supabase, UK region) |
| Authentication | Supabase Auth |
| CV storage | Supabase Storage (private) |
| Styling | CSS Modules |
| Email notifications | Resend |
| Deployment | Vercel |

## 5. What's the long-term vision, beyond the MVP?

The long-term vision is to develop HireFlow into a comprehensive recruitment platform that makes hiring faster, more transparent and more efficient. Future features could include skills assessments, candidate matching, recruitment analytics, interview scheduling, automated workflows and AI-assisted recruitment tools. Ultimately, HireFlow aims to help businesses make better hiring decisions while improving the experience for job applicants.