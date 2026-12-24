# Hassan Imran: portfolio

Animated multi-page portfolio built with Next.js (React), TypeScript and Motion. There is no database: everything shown on the site lives in [`content/portfolio.json`](content/portfolio.json).

## Run it

```bash
npm install
cp .env.example .env.local   # then set ADMIN_PASSWORD
npm run dev                  # http://localhost:4200
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript check |
| `npm test` | Tests for sign-in, content rules and image uploads |

## Edit the content

Open `/admin` and sign in with `ADMIN_PASSWORD`. You can add, edit, reorder and delete projects, experience, services, skills and testimonials, and edit your profile. You can also edit `content/portfolio.json` by hand.

- **On your computer**, saving writes the JSON file. Commit and push it to publish.
- **On Vercel**, files are read-only, so saving commits the JSON (and any new images) to GitHub. Vercel then redeploys, and the change is live in a minute or two.

## Deploy to Vercel

1. Push this repo and import it in Vercel. The default settings work.
2. Add these environment variables:
   - `ADMIN_PASSWORD`: a long password
   - `GITHUB_TOKEN`: a fine-grained GitHub token limited to this repo, with **Contents: Read and write**
3. Deploy.

## Where things are

| Path | What it holds |
|---|---|
| `content/portfolio.json` | All site content |
| `lib/schema.ts` | Content rules and types |
| `lib/store.ts` | Saves to the local file or to GitHub |
| `app/(site)/` | Public pages |
| `app/admin/`, `components/admin/` | Admin page; `fields.ts` defines its forms |
| `components/` | Animated components |
| `public/sequence/` | Compressed frames for the opening scroll animation |
