# Meeting Booking Assistant Demo

This repository contains a clean-room TypeScript demo for the `drippay-public` scope: an AI meeting-booking assistant concept using synthetic contacts, outreach sequences, availability windows, and mocked email/calendar outputs.

## Clean-Room Disclaimer

- This is an original implementation built from the public assignment scope only.
- It does not include proprietary code, private data, protected assets, copied marketing language, real customer records, or access-control bypasses.
- All contacts, companies, email addresses, calendar windows, and outreach content are synthetic.
- Email and calendar integrations are mock previews only; the app never sends email and never connects to an external calendar provider.
- This is a non-regulated demo and should not be used for production communications, compliance workflows, hiring decisions, financial advice, healthcare, or legal operations.

## Features

- Ranked meeting recommendations based on synthetic contact priority, goal fit, signal tags, stale-thread age, and safe availability overlap.
- Deterministic availability matching between contact windows and host windows.
- Mock outreach drafts with `example.test` addresses and explicit no-send status.
- Mock calendar holds that show the payload a human operator could review.
- Operator task board for ready reviews, sequence candidates, and manual-availability cases.

## Setup

```bash
npm install
npm run build
npm test
npm start
```

Open `http://localhost:4173` after `npm start`.

To use a different port:

```bash
PORT=5000 npm start
```

## Validation

- `npm run build` type-checks and compiles the TypeScript source into `dist/`.
- `npm test` rebuilds the project and runs `tests/scheduler.validation.ts` after compilation.
- The validation script checks ranking order, slot duration, no-overlap behavior, overlap math, and mock-only integration constraints.

## Project Structure

- `PLAN.md` documents scope, milestones, and validation strategy.
- `src/data.ts` contains synthetic contacts, meeting goals, host windows, and outreach sequences.
- `src/scheduler.ts` contains the original scheduling, scoring, mock email, and mock calendar logic.
- `src/app.ts` renders the browser demo.
- `public/` contains the static HTML and CSS UI.
- `tests/scheduler.validation.ts` contains validation checks.
- `scripts/serve.mjs` serves the compiled demo locally.
