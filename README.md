# Willow Dental

[![Check Willow](https://github.com/hngthai2982008-eng/willow-dental/actions/workflows/check.yml/badge.svg)](https://github.com/hngthai2982008-eng/willow-dental/actions/workflows/check.yml)

A fictional Chicago clinic and a local booking demo built with AI assistance. Pick a service and dentist, reserve a weekday time, then manage the visit from a private link or a staff schedule. Try the same time in two tabs to see how the app handles a conflict.

![Willow Dental on desktop](docs/screenshots/home-1440.png)

## Run locally

Use Node.js 24.14 or later in the 24.x line and npm. Run as a regular user. This project uses PostgreSQL from an npm package, with no Docker daemon or hosted services.

```sh
npm ci
npm run setup
npm run build
npm start
```

Open [Willow](http://127.0.0.1:4320) using that exact host. The application and PostgreSQL listen on loopback ports 4320 and 55320. Use Ctrl+C to stop. For development, use `npm run dev` after setup in place of the production build and start commands.

Setup generates `.env.local`, separate staff passwords in `.private/desk.password`, `.private/ivy.password` and `.private/ellis.password` and a local database. Do not distribute these files. Repeating setup verifies migration checksums. Keep the generated credentials and their cluster together.

The [walkthrough](docs/demo.md) covers a confirmation, local email preview, staff lookup, rescheduling and cancellation. Staff sign in at [the staff desk](http://127.0.0.1:4320/staff/sign-in) using the matching generated password and one of the seeded accounts.

| Account | Access |
| --- | --- |
| desk@example.com | Both schedules |
| ivy@example.com | Dr. Ivy Reed only |
| ellis@example.com | Dr. Ellis May only |

Stop the demo before `npm run demo:reset`. This resets local sample activity. Use only the provided fictional guests. No email is sent. There are no health questions, clinical records or real appointments.

## Reproduce the checks

```sh
npx playwright install chromium --no-shell
npm run verify
npm run test:negative
npm run audit
```

`verify` runs lint, type checking, a production build, HTTP and SQL integration tests, then one Chromium process using Playwright and axe. Run `npm test` or `npm run test:e2e` individually after a build. Each test command starts its own server on 4321 and a fresh database in a separate PostgreSQL cluster on 55321. Run these commands sequentially. The test clock starts in March 2027 and switches to November for the second clock-change check.

The negative controls intentionally remove protections **only in a disposable test database**. The duplicate control requires two HTTP 201 responses and two active rows after refresh. The access control requires a cross-dentist read and update on the isolated database. `audit` runs mobile Lighthouse against the local production build. Raw reports stay in the ignored working directory. The [workflow](.github/workflows/check.yml) runs setup, `verify` and the negative controls on Ubuntu after every push.

## Inspect

- [Architecture and data flow](docs/architecture.md)
- [Case study and limitations](docs/case-study.md)
- [Mobile booking](docs/screenshots/book-390.png), [openings](docs/screenshots/openings-1440.png), [confirmation](docs/screenshots/confirmation-1440.png) and [staff schedule](docs/screenshots/schedule-1440.png)
- Current appointments before a move in the [guest view](docs/screenshots/guest-rebook-390.png) and [staff view](docs/screenshots/desk-rebook-1440.png)
- [Checking availability](docs/screenshots/checking-1440.png), [selected time](docs/screenshots/selected-1440.png), [guest move](docs/screenshots/guest-move-390.png) and [desk move](docs/screenshots/desk-move-1440.png)
- [Visit preferences](docs/screenshots/faq-1440.png) and [local address reminder](docs/screenshots/local-address-1440.png)
- [SQL migrations](db/migrations) and [executable tests](tests)

## Credits

Willow is a portfolio concept. The app uses Next.js, React, Better Auth, node-postgres, embedded-postgres, Temporal and locally bundled Cormorant Garamond and Plus Jakarta Sans from Fontsource.

Illustrative stock photographs from Unsplash show a [smiling adult](https://images.unsplash.com/photo-1520813792240-56fc4a3765a7), a [studio](https://images.unsplash.com/photo-1629909613654-28e377c37b09) and [dental care](https://images.unsplash.com/photo-1606811841689-23dfddce3e95). See the [Unsplash License](https://unsplash.com/license). No affiliation or endorsement is implied. The preview is intended for local demonstration only.