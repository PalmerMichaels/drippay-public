export type OutreachChannel = "email" | "social" | "phone";

export type TaskStatus =
  | "ready-for-review"
  | "sequence-candidate"
  | "needs-manual-availability";

export interface TimeWindow {
  start: string;
  end: string;
  label?: string;
}

export interface ContactProfile {
  id: string;
  name: string;
  role: string;
  company: string;
  timezone: string;
  priority: 1 | 2 | 3 | 4 | 5;
  traits: string[];
  goals: string[];
  preferredLengthMinutes: number;
  availability: TimeWindow[];
  lastInteractionDays: number;
  sequenceId: string;
}

export interface OutreachStep {
  dayOffset: number;
  channel: OutreachChannel;
  subject: string;
  prompt: string;
}

export interface OutreachSequence {
  id: string;
  label: string;
  tone: string;
  steps: OutreachStep[];
}

export interface MeetingGoal {
  id: string;
  label: string;
  description: string;
  durationMinutes: number;
  focusTags: string[];
  hostAvailability: TimeWindow[];
}

export interface SuggestedSlot {
  start: string;
  end: string;
  durationMinutes: number;
  contactWindow: TimeWindow;
  hostWindow: TimeWindow;
  overlapLabel: string;
}

export interface MockEmailPreview {
  id: string;
  to: string;
  subject: string;
  body: string;
  scheduledFor: string;
  status: "draft-preview";
  mode: "mock";
}

export interface MockCalendarHold {
  id: string;
  title: string;
  start: string;
  end: string;
  attendees: string[];
  provider: "mock-calendar";
  status: "mock-hold";
  mode: "mock";
}

export interface BookingSuggestion {
  contact: ContactProfile;
  sequence: OutreachSequence;
  score: number;
  reasons: string[];
  slot: SuggestedSlot | null;
  emailPreview: MockEmailPreview;
  calendarHold: MockCalendarHold | null;
  taskStatus: TaskStatus;
  riskFlags: string[];
}

export interface TaskCard {
  id: string;
  title: string;
  detail: string;
  badge: string;
}

export interface TaskColumn {
  id: string;
  title: string;
  cards: TaskCard[];
}
