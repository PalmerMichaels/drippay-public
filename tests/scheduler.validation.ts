import { seedContacts, seedGoals, seedSequences } from "../src/data.js";
import {
  findBestSlot,
  generateSuggestions,
  minutesBetween,
  overlapWindow,
  summarizeMockIntegrations
} from "../src/scheduler.js";
import type { ContactProfile, MeetingGoal, TimeWindow } from "../src/types.js";

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(message);
  }
}

function expectValue<T>(value: T | undefined, message: string): T {
  if (value === undefined) {
    throw new Error(message);
  }
  return value;
}

function firstGoal(): MeetingGoal {
  const goal = seedGoals[0];
  if (!goal) {
    throw new Error("Seed goals are required for validation.");
  }
  return goal;
}

function cloneContact(overrides: Partial<ContactProfile>): ContactProfile {
  const base = seedContacts[0];
  if (!base) {
    throw new Error("Seed contacts are required for validation.");
  }
  return { ...base, ...overrides };
}

const goal = firstGoal();
const suggestions = generateSuggestions(seedContacts, seedSequences, goal);

assert(suggestions.length === seedContacts.length, "Every synthetic contact should produce a suggestion.");

for (let index = 1; index < suggestions.length; index += 1) {
  const previous = expectValue(suggestions[index - 1], "Previous suggestion should exist.");
  const current = expectValue(suggestions[index], "Current suggestion should exist.");
  assert(previous.score >= current.score, "Suggestions should be sorted by descending score.");
}

const topSuggestion = expectValue(suggestions[0], "At least one suggestion should exist.");
assert(topSuggestion.contact.id === "maya-chen", "Maya should be the strongest design-partner recommendation.");
assert(topSuggestion.slot !== null, "Top suggestion should include a safe overlapping slot.");

if (topSuggestion.slot) {
  assert(
    minutesBetween(topSuggestion.slot.start, topSuggestion.slot.end) === goal.durationMinutes,
    "Suggested slot should match the selected meeting duration."
  );
}

const noOverlapContact = cloneContact({
  id: "validation-no-overlap",
  availability: [
    {
      start: "2026-07-14T01:00:00.000Z",
      end: "2026-07-14T01:20:00.000Z",
      label: "Too short and outside host time"
    }
  ]
});
assert(findBestSlot(noOverlapContact, goal) === null, "Contacts without adequate overlap should not get a slot.");

const contactWindow: TimeWindow = {
  start: "2026-07-14T16:15:00.000Z",
  end: "2026-07-14T17:15:00.000Z"
};
const hostWindow: TimeWindow = {
  start: "2026-07-14T16:45:00.000Z",
  end: "2026-07-14T18:00:00.000Z"
};
const overlap = overlapWindow(contactWindow, hostWindow);
assert(Boolean(overlap), "Overlap helper should find intersecting windows.");
if (overlap) {
  assert(minutesBetween(overlap.start, overlap.end) === 30, "Overlap duration should be computed in minutes.");
}

const mockSummary = summarizeMockIntegrations(suggestions);
assert(mockSummary.realSends === 0, "Validation must preserve zero real sends.");
assert(mockSummary.mode === "mock", "Integration summary must stay in mock mode.");
assert(
  suggestions.every((suggestion) => suggestion.emailPreview.mode === "mock"),
  "Email previews must be mock-only."
);
assert(
  suggestions.every((suggestion) => suggestion.emailPreview.to.endsWith("@example.test")),
  "Synthetic email addresses should use example.test."
);

console.log("Validation passed: scheduling scores, availability matching, and mock integrations are deterministic.");
