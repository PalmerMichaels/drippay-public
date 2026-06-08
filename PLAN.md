# Clean-Room Implementation Plan

## Assigned Scope

- Repository: `drippay-public`
- Company concept: Drip, described as AI that books meetings
- Product demo: an original meeting-booking assistant that uses synthetic contacts, outreach sequences, availability matching, and mocked email/calendar integrations
- Clean-room boundary: no proprietary code, assets, branding, marketing copy, private data, real sending, real calendar access, or access-control bypasses
- Regulatory boundary: demo-only scheduling workflow using fictional data; it is not a regulated communications, employment, healthcare, finance, or compliance product

## Milestones

1. Establish a minimal TypeScript project with build, test, and start scripts.
2. Create synthetic seed data for contacts, availability windows, outreach sequence templates, and meeting goals.
3. Implement deterministic matching logic that scores contacts, finds overlapping time windows, and produces suggested outreach and calendar actions.
4. Build an original browser UI that shows the assistant workflow, schedule recommendations, mock integrations, and generated task states.
5. Add validation tests for scoring, availability matching, and mocked integration output.
6. Document setup, validation commands, sample-data limits, and clean-room/non-regulated disclaimers in `README.md`.

## Validation Plan

- Run `npm install` to install declared development dependencies.
- Run `npm run build` to type-check and compile the TypeScript project.
- Run `npm test` to execute Node-based validation tests against the compiled logic.
- Optionally run `npm start` and open the local URL to inspect the browser demo.
- Confirm `git status --short --branch` is clean after committing.
