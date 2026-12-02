# Law Wing

The Law Wing website and content manager run on Next.js App Router. Public pages use server-rendered React components and CSS modules. Content is stored in Supabase; uploaded images are served from Supabase Storage.

## Supabase setup

1. Create a Supabase project.
2. In the Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql).
3. Copy `.env.example` to `.env.local` and set the project URL and publishable key from the Supabase project settings. Set `SUPABASE_SECRET_KEY` to the server-only secret key (or use the legacy service-role key as `SUPABASE_SERVICE_ROLE_KEY`). Set a strong `ADMIN_PASSWORD`.
4. Run `npm run supabase:migrate` to import the existing `data/*.json` content and referenced images in `data/uploads/`.
5. Run `npm run dev` and open <http://localhost:3000>. The content manager is at <http://localhost:3000/admin>.

The migration skips collections that already exist in Supabase. Use `npm run supabase:migrate -- --overwrite` only when you intentionally want to replace those remote collections with the local JSON files.

Keep the Supabase secret/service-role key out of browser code and never prefix it with `NEXT_PUBLIC_`. Admin writes and uploads use this key only on the server after the existing admin password login has been validated. Admin session tokens are stored hashed in Supabase and expire after 12 hours.

For production, configure the same environment variables in the hosting provider. Do not deploy `.env.local`.

## Routes

| URL | Page |
|---|---|
| `/` | Home |
| `/about` | About |
| `/team` | Team |
| `/events` | Events |
| `/event?id=…` | Event details |
| `/news` | News |
| `/article?id=…` | Article |
| `/gallery` | Gallery |
| `/contact` | Contact |
| `/admin` | Admin content manager |

The admin panel manages news, events, team members, gallery photos, and site information through the Supabase-backed API.

## Project structure

```text
app/                  Next.js routes, reusable React components, CSS modules, and Tailwind
app/api/              JSON API route
app/uploads/          Legacy local image-serving route
lib/server/           Supabase content, session, and API helpers
public/assets/        Brand images and admin editor assets
public/assets/js/admin/ Admin API, data schemas, form tools, and section views
public/assets/css/admin/ Admin styles split by dashboard, collections, editor, and settings
data/                 JSON content and uploads used by the one-time migration
supabase/             Database and Storage schema
scripts/              JSON and image migration utility
```

Tailwind CSS is configured for the Next.js app. Public component styles are colocated as CSS modules, and Lucide/Font Awesome provide interface and social icons.
