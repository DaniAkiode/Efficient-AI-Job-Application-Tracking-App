# HireFlow

Simple hiring software for small businesses. See the [project brief](project-brief.md) and [build plan](project-build.md).

## Run it on your computer

You'll need Node.js 24 and a free [Supabase](https://supabase.com) account.

### Set up the database (first time only)

1. In Supabase, create a project in the London region.
2. Open the **SQL Editor**, paste in everything from [`20261208000000_vacancies.sql`](supabase/migrations/20261208000000_vacancies.sql) and click **Run**.
3. Copy `.env.example` to a new file called `.env.local`.
4. In `.env.local`, fill in the project URL and a secret key from **Settings > API Keys**. Keep the secret key private, and don't add it to Vercel yet.

### Start the app

```bash
npm install
npm run dev
```

Then open http://localhost:3000/vacancies.
