import type {
  BookingSuggestion,
  ContactProfile,
  MeetingGoal,
  MockCalendarHold,
  MockEmailPreview,
  OutreachSequence,
  SuggestedSlot,
  TaskColumn,
  TaskStatus,
  TimeWindow
} from "./types.js";

const MS_PER_MINUTE = 60_000;

function toMs(iso: string): number {
  const value = Date.parse(iso);
  if (!Number.isFinite(value)) {
    throw new Error(`Invalid ISO timestamp: ${iso}`);
  }
  return value;
}

function isoFromMs(value: number): string {
  return new Date(value).toISOString();
}

function emailFor(contact: ContactProfile): string {
  const slug = contact.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "");
  return `${slug || contact.id}@example.test`;
}

export function minutesBetween(start: string, end: string): number {
  return Math.max(0, Math.round((toMs(end) - toMs(start)) / MS_PER_MINUTE));
}

export function overlapWindow(a: TimeWindow, b: TimeWindow): TimeWindow | null {
  const startMs = Math.max(toMs(a.start), toMs(b.start));
  const endMs = Math.min(toMs(a.end), toMs(b.end));

  if (endMs <= startMs) {
    return null;
  }

  const labels = [a.label, b.label].filter((label): label is string => Boolean(label));
  const window = {
    start: isoFromMs(startMs),
    end: isoFromMs(endMs)
  };

  return labels.length > 0 ? { ...window, label: labels.join(" + ") } : window;
}

export function findBestSlot(contact: ContactProfile, goal: MeetingGoal): SuggestedSlot | null {
  const candidates: SuggestedSlot[] = [];

  for (const contactWindow of contact.availability) {
    for (const hostWindow of goal.hostAvailability) {
      const overlap = overlapWindow(contactWindow, hostWindow);
      if (!overlap) {
        continue;
      }

      const availableMinutes = minutesBetween(overlap.start, overlap.end);
      if (availableMinutes < goal.durationMinutes) {
        continue;
      }

      const startMs = toMs(overlap.start);
      candidates.push({
        start: overlap.start,
        end: isoFromMs(startMs + goal.durationMinutes * MS_PER_MINUTE),
        durationMinutes: goal.durationMinutes,
        contactWindow,
        hostWindow,
        overlapLabel: overlap.label ?? "Matched availability"
      });
    }
  }

  candidates.sort((a, b) => toMs(a.start) - toMs(b.start));
  return candidates[0] ?? null;
}

export function scoreContact(contact: ContactProfile, goal: MeetingGoal, hasSlot = false): number {
  const contactSignals = new Set([...contact.traits, ...contact.goals]);
  const matchingTags = goal.focusTags.filter((tag) => contactSignals.has(tag));
  const goalFit = contact.goals.includes(goal.id) ? 28 : 0;
  const tagFit = matchingTags.length * 10;
  const priorityFit = contact.priority * 11;
  const lengthFit = contact.preferredLengthMinutes >= goal.durationMinutes ? 8 : -4;
  const availabilityFit = hasSlot ? 18 : -12;
  const staleThreadFit = Math.min(12, Math.max(0, contact.lastInteractionDays));

  return Math.round(priorityFit + goalFit + tagFit + lengthFit + availabilityFit + staleThreadFit);
}

export function formatSlot(slot: SuggestedSlot, timeZone = "UTC"): string {
  const start = new Date(slot.start);
  const end = new Date(slot.end);
  const dateFormatter = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone
  });
  const timeFormatter = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
    timeZone
  });

  return `${dateFormatter.format(start)}, ${timeFormatter.format(start)}-${timeFormatter.format(end)}`;
}

function buildReasons(contact: ContactProfile, goal: MeetingGoal, slot: SuggestedSlot | null): string[] {
  const contactSignals = new Set([...contact.traits, ...contact.goals]);
  const tagMatches = goal.focusTags.filter((tag) => contactSignals.has(tag));
  const reasons: string[] = [];

  if (contact.goals.includes(goal.id)) {
    reasons.push(`Explicitly mapped to ${goal.label.toLowerCase()}.`);
  }
  if (tagMatches.length > 0) {
    reasons.push(`Matches ${tagMatches.join(", ")} signal${tagMatches.length === 1 ? "" : "s"}.`);
  }
  if (slot) {
    reasons.push(`Has a ${slot.durationMinutes}-minute overlap in the selected host window.`);
  } else {
    reasons.push("No safe overlap found; keep this in manual review.");
  }

  return reasons;
}

function firstStepFor(sequence: OutreachSequence) {
  return (
    sequence.steps[0] ?? {
      dayOffset: 0,
      channel: "email" as const,
      subject: "Meeting availability",
      prompt: "Ask for permission to coordinate a meeting."
    }
  );
}

export function createEmailPreview(
  contact: ContactProfile,
  sequence: OutreachSequence,
  goal: MeetingGoal,
  slot: SuggestedSlot | null
): MockEmailPreview {
  const firstStep = firstStepFor(sequence);
  const firstName = contact.name.split(" ")[0] ?? contact.name;
  const slotLine = slot
    ? `I found a ${goal.durationMinutes}-minute overlap on ${formatSlot(slot, contact.timezone)}.`
    : "I did not find a reliable overlap, so this stays queued for human scheduling review.";
  const scheduledFor = slot
    ? isoFromMs(toMs(slot.start) - 24 * 60 * MS_PER_MINUTE)
    : "unscheduled-manual-review";

  return {
    id: `email-${contact.id}-${goal.id}`,
    to: emailFor(contact),
    subject: `${firstStep.subject}: ${goal.label}`,
    body: [
      `Hi ${firstName},`,
      "",
      `${slotLine} This is a synthetic assistant draft for ${contact.company}.`,
      `Suggested angle: ${firstStep.prompt}`,
      `Review context: ${contact.traits.join(", ")}.`,
      "",
      "Mock-only footer: no message has been sent and no external inbox is connected."
    ].join("\n"),
    scheduledFor,
    status: "draft-preview",
    mode: "mock"
  };
}

export function createCalendarHold(
  contact: ContactProfile,
  goal: MeetingGoal,
  slot: SuggestedSlot | null
): MockCalendarHold | null {
  if (!slot) {
    return null;
  }

  return {
    id: `hold-${contact.id}-${goal.id}`,
    title: `${goal.label} with ${contact.name}`,
    start: slot.start,
    end: slot.end,
    attendees: ["operator@example.test", emailFor(contact)],
    provider: "mock-calendar",
    status: "mock-hold",
    mode: "mock"
  };
}

function taskStatusFor(score: number, slot: SuggestedSlot | null): TaskStatus {
  if (!slot) {
    return "needs-manual-availability";
  }
  return score >= 92 ? "ready-for-review" : "sequence-candidate";
}

function riskFlagsFor(contact: ContactProfile, goal: MeetingGoal, slot: SuggestedSlot | null): string[] {
  const flags: string[] = [];

  if (!slot) {
    flags.push("manual availability needed");
  }
  if (contact.preferredLengthMinutes < goal.durationMinutes) {
    flags.push("preferred meeting length is shorter than goal");
  }
  if (contact.traits.includes("manual-review")) {
    flags.push("operator review requested by segment");
  }

  return flags;
}

export function generateSuggestions(
  contacts: ContactProfile[],
  sequences: OutreachSequence[],
  goal: MeetingGoal
): BookingSuggestion[] {
  const fallbackSequence = sequences[0];
  if (!fallbackSequence) {
    throw new Error("At least one outreach sequence is required.");
  }

  const sequenceById = new Map(sequences.map((sequence) => [sequence.id, sequence]));
  const suggestions = contacts.map((contact): BookingSuggestion => {
    const slot = findBestSlot(contact, goal);
    const score = scoreContact(contact, goal, Boolean(slot));
    const sequence = sequenceById.get(contact.sequenceId) ?? fallbackSequence;

    return {
      contact,
      sequence,
      score,
      reasons: buildReasons(contact, goal, slot),
      slot,
      emailPreview: createEmailPreview(contact, sequence, goal, slot),
      calendarHold: createCalendarHold(contact, goal, slot),
      taskStatus: taskStatusFor(score, slot),
      riskFlags: riskFlagsFor(contact, goal, slot)
    };
  });

  return suggestions.sort(
    (a, b) => b.score - a.score || a.contact.name.localeCompare(b.contact.name)
  );
}

export function buildTaskBoard(suggestions: BookingSuggestion[]): TaskColumn[] {
  const columns: TaskColumn[] = [
    { id: "ready", title: "Ready for review", cards: [] },
    { id: "sequence", title: "Sequence candidates", cards: [] },
    { id: "manual", title: "Manual availability", cards: [] }
  ];

  const columnByStatus: Record<TaskStatus, TaskColumn> = {
    "ready-for-review": columns[0] as TaskColumn,
    "sequence-candidate": columns[1] as TaskColumn,
    "needs-manual-availability": columns[2] as TaskColumn
  };

  for (const suggestion of suggestions) {
    const column = columnByStatus[suggestion.taskStatus];
    column.cards.push({
      id: suggestion.contact.id,
      title: suggestion.contact.name,
      detail: suggestion.slot
        ? formatSlot(suggestion.slot, suggestion.contact.timezone)
        : "No overlapping slot in current host windows",
      badge: `${suggestion.score} fit`
    });
  }

  return columns;
}

export function summarizeMockIntegrations(suggestions: BookingSuggestion[]) {
  return {
    draftEmails: suggestions.length,
    calendarHolds: suggestions.filter((suggestion) => suggestion.calendarHold !== null).length,
    realSends: 0,
    mode: "mock" as const
  };
}
