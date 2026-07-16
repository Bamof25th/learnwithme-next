# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Package manager is **pnpm** (`pnpm-lock.yaml` is the lockfile of record; ignore `package-lock.json`).

```bash
pnpm install       # install dependencies
pnpm dev           # start dev server at http://localhost:3000
pnpm build         # production build
pnpm start         # run production build
```

There is no lint script, no test framework, and no test files in this repo. Do not assume `pnpm test` or `pnpm lint` exist.

Environment variables are loaded from `.env.local` (copy from `.env.example`). Required: `MONGODB_URI`, `JWT_SECRET`. Optional: `GITHUB_CLIENT_ID`/`GITHUB_CLIENT_SECRET` (GitHub OAuth), `OPENAI_API_KEY`/`OPENAI_MODEL` (quiz generation, defaults to `gpt-4o-mini`), `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASS`/`MAIL_FROM` (password-reset email — if `SMTP_HOST` is unset, the reset link is returned directly in the API response instead of emailed, for local dev).

## Architecture

Next.js 14 App Router + MongoDB (Mongoose) + JWT auth (httpOnly cookie), styled with plain global CSS (no Tailwind/CSS-in-JS) and animated with GSAP.

**Path alias:** `@/*` maps to the repo root (`jsconfig.json`), e.g. `@/lib/db`, `@/models/User`.

### Auth
- `lib/auth.js` is the single source of truth for the session: `signToken`/`setAuthCookie`/`clearAuthCookie` (cookie name `lwm_token`, 7-day JWT) and `getCurrentUser()` which reads the cookie, verifies the JWT, and loads the user from Mongo. Every protected API route calls `getCurrentUser()` itself — there is no shared middleware guard.
- Two login paths write to the same `User` model: email/password (`app/api/auth/{signup,login}`, bcrypt-hashed `passwordHash`) and GitHub OAuth (`app/api/auth/github` → redirect → `app/api/auth/github/callback`, which upserts by `githubId` or matching `email`). GitHub-only users have no `passwordHash`, so any code touching passwords (change-password, delete-account) must handle the case where `user.passwordHash` is falsy and skip the password check.
- Password reset (`app/api/auth/forgot-password`, `app/api/auth/reset-password`) uses a SHA-256-hashed token + expiry stored on the `User` doc (`resetTokenHash`/`resetTokenExpiry`, both `select: false`). `lib/mail.js` sends via nodemailer if `SMTP_HOST` is configured, otherwise no-ops and the route returns the link in the JSON response (non-production only).
- Deleting an account (`app/api/auth/account` `DELETE`) cascades: removes the user's `Quiz` and `Attempt` docs, then the `User`, then clears the cookie.

### Data model / quiz flow
- `models/User.js`, `models/Quiz.js` (embeds its `questions` subdocuments, each with the correct `answerIndex`), `models/Attempt.js` (a graded snapshot of one play-through, embedding `items` with `chosenIndex`/`correct`).
- Generation: `app/api/quiz/generate` extracts text from an uploaded PDF (`pdf-parse`, dynamically imported), sends it to `lib/openai.js`'s `generateQuestions()` which prompts OpenAI for JSON (`response_format: json_object`) and validates each question has exactly 4 options and a valid `answerIndex` before storing up to 30 questions on a new `Quiz`.
- Playing a quiz never exposes answers to the client: `GET /api/quiz/[id]` returns 20 random questions from the stored set with only `question`/`options` (no `answerIndex`). Grading happens server-side in `POST /api/quiz/[id]/submit`, which looks up the correct answers by question id and creates an `Attempt`. The client (`app/play/[id]/page.js`) just posts `{questionId, chosenIndex}` pairs and redirects to `/results/[attemptId]`.
- `next.config.js` marks `pdf-parse` and `mongoose` as `serverComponentsExternalPackages` — required for `pdf-parse` to work in an API route.

### Frontend conventions
- Pages under `app/` are client components (`'use client'`) that fetch their own data from the API routes in `useEffect` — there's no server-side data fetching for authenticated pages, and no global client-side state/context; each page independently calls `/api/auth/me` to get the current user.
- Pages that read `useSearchParams()` (`app/login`, `app/reset-password`) wrap the form in `<Suspense>` per Next.js App Router requirements.
- Styling is one global stylesheet, `app/globals.css`, using CSS custom properties for theming (`--bg`, `--card`, `--text`, `--accent`, etc., redefined under `:root[data-theme='light']`). Dark is the default; the theme is set on `<html data-theme>` by an inline script in `app/layout.js` (reads `localStorage['lwm-theme']`, falls back to `prefers-color-scheme`) to avoid a flash before hydration. `components/ThemeToggle.js` flips it and persists to `localStorage`.
- `color-mix(in srgb, ...)` is used throughout for theme-adaptive hover/tint colors instead of hardcoded rgba — follow this pattern for new UI rather than baking in dark-mode-only colors.
- GSAP is used for entrance/hover micro-interactions (see `components/Navbar.js` for the pattern: `gsap.context()` scoped to a ref, cleaned up via `ctx.revert()` in the effect's return). `components/Carousel.js` is a reusable autoplay/drag/dot-nav carousel built the same way.
- Font is self-hosted via `next/font/google` (Plus Jakarta Sans) configured in `app/layout.js` as CSS variable `--font-sans`, referenced in `globals.css`.
