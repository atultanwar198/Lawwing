# Law Wing

The Law Wing website and content manager run on Next.js App Router. Public pages use server-rendered React components and CSS modules; the admin editor remains compatible with its existing content-management workflow. Content is stored in the JSON files under `data/`.

## Run locally

1. Install Node.js 20.9 or newer.
2. Install dependencies with `npm install`.
3. Configure `ADMIN_PASSWORD` in `.env.local` (a local default is already set; `.env.local` is ignored by Git).
4. Start the development server with `npm run dev`.
5. Open <http://localhost:3000>. The content manager is at <http://localhost:3000/admin>.

For production, set `ADMIN_PASSWORD` in the hosting provider's environment settings, then run `npm run build` and `npm start`. Do not deploy the local `.env.local` file.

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

The admin panel manages news, events, team members, gallery photos, and site information. Uploaded images and editable content are saved to `data/`; keep that folder on a persistent disk when deploying.

## Project structure

```text
app/                  Next.js routes, reusable React components, CSS modules, and Tailwind
app/api/              JSON API route
app/uploads/          Persistent image-serving route
lib/server/           Content storage and API helpers
public/assets/        Brand images and admin editor assets
data/                 Site content and uploaded images
```

Tailwind CSS is configured for the Next.js app. Public component styles are colocated as CSS modules, and Lucide/Font Awesome provide interface and social icons.
