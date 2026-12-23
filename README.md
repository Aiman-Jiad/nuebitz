# NueBitz

Content lives in Supabase. `src/data/` is only the seed source; the app never reads it at runtime.

## Set up (works from a phone)
1. Create a project at supabase.com.
2. SQL Editor: paste and run `supabase/migrations/0001_content.sql` (once).
3. SQL Editor: paste and run `supabase/seed.sql` (safe to rerun).
4. Copy the Project URL and the publishable key (Settings > API Keys, or the Connect button).
5. Vercel > Settings > Environment Variables: add the two names from `.env.example`, then redeploy.

Never put a secret or service_role key in a `VITE_` variable.

## Local development
`cp .env.example .env.local`, fill it in, `npm install`, `npm run dev`.

## Editing content
Use the Supabase Table Editor. Visitors see changes on their next page load, with no redeploy.
- New lesson: add a row in `entries` (id is `kind/slug`, status `draft`), then a row with the same id in `concepts` or `commands`. Add `refs`, `links`, `flags`, `examples`, then set `published`.
- Hide a lesson: set status to `draft`.
- Seeding again restores deleted seed rows but never overwrites edits.

## Changing the seed source
Edit `src/data/`, then `npm run check && npm run seed`.

## Next step: admin UI
Supabase Auth, an `admins` table, and write policies limited to it.

## Live Linux Lab
Runs entirely in the visitor's browser: the v86 emulator boots `public/lab/linux.iso` (Linux 2.6.34 and BusyBox). No backend, keys or extra settings; any static host works.

**Security limits.** No network device, no shared filesystem, and the guest cannot call page JavaScript. Isolation relies on the browser sandbox and v86; an emulator flaw would expose only what the page has, which includes the public publishable key and nothing secret. `learner` is unprivileged, but the guest is disposable anyway. CPU and memory use are the visitor's own (64 MB guest).

**Commands.** Lesson examples come from Supabase, so edit them there. Sample buttons, missing commands and unsupported options are in `src/labinfo.ts`. Run `npm run test:lab` after changing them.

**Licences.** v86 is BSD-2-Clause. The image (from github.com/copy/images) contains GPL software; check the source-offer obligations before publishing it. It is old and meant only for this offline sandbox.

## Debian lab (needs one GitHub Actions build)
Debian 12 bookworm, i386, in v86. Debian 13 has no i386 kernel, so a current-stable lab needs a backend: a KVM host running one microVM (for example Firecracker) per session, with no network, resource limits, expiry, authentication and rate limits. That is not built.

1. Keep `.github/` at the repository root. The workflow finds the project in the root or in `nuebitz/`.
2. Repo Settings > Pages: source "GitHub Actions". Settings > Secrets and variables > Actions > Variables: add both `VITE_SUPABASE_*` values.
3. Actions > Debian lab > Run workflow. It builds the image, publishes sources as a release, tests, and deploys to Pages.
4. To use it from Vercel, set `VITE_DEBIAN_LAB_URL` to `https://<user>.github.io/<repo>/lab/debian/` and redeploy.

The repo (and release) should be public so visitors can get the sources. Bookworm LTS ends 30 June 2028.
