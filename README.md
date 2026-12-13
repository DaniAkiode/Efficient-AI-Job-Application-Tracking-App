# HireFlow

Simple hiring software for small businesses. See the [project brief](project-brief.md) and [build plan](project-build.md).

## Run it on your computer

You'll need Node.js 24 and a free [Supabase](https://supabase.com) account.

### Set up the database (first time only)

1. In Supabase, create a project in the London region.
2. Open the **SQL Editor**. For each file in [`supabase/migrations`](supabase/migrations), in order, paste in everything and click **Run**. Run each file only once.
3. Copy `.env.example` to a new file called `.env.local`.
4. In `.env.local`, fill in the project URL, the publishable key and a secret key from **Settings > API Keys**. Keep the secret key private.
5. Under **Authentication > URL Configuration**, set the **Site URL** to `http://localhost:3000`, and add `http://localhost:3000/**` to **Redirect URLs**. Once the site is live, add its address the same way, such as `https://your-site.vercel.app/**`.
6. Until Stage 11, turn off **Confirm email** under **Authentication > Sign In / Providers > Email**. Supabase's built-in email sender only delivers to members of your Supabase team, so new test accounts would never get their confirmation link.

### Turn on candidate emails (optional)

Create a free [Resend](https://resend.com) account, make an API key with **Sending access**, and add it to `.env.local` as `RESEND_API_KEY`. Without it, the app works but sends no emails.

Until Stage 11 adds a domain, Resend only delivers to the email address of your own Resend account. To test the emails, apply for a job using that address.

### Start the app

```bash
npm install
npm run dev
```

Then open http://localhost:3000 and sign up. Each account gets its own company. If another app is already using port 3000, run `npm run dev -- --port 3002`, use http://localhost:3002 instead, and add it to the Redirect URLs too.

### Keep the test data (optional)

Everything made before Stage 7 belongs to "Test Company". To see it, sign up, then run this in the SQL Editor with your email address:

```sql
update public.users
set company_id = '00000000-0000-4000-8000-000000000001'
where id = (select id from auth.users where email = 'you@example.com');
```

## Put it live

Add the three Supabase values from `.env.local` to Vercel under **Settings > Environment Variables**, then push to `main`.
