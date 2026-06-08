import type { ContactProfile, MeetingGoal, OutreachSequence } from "./types.js";

export const seedSequences: OutreachSequence[] = [
  {
    id: "warm-operator-intro",
    label: "Warm operator intro",
    tone: "brief, useful, and human-reviewed",
    steps: [
      {
        dayOffset: 0,
        channel: "email",
        subject: "Quick scheduling idea",
        prompt: "Reference the shared operations problem and offer one specific time."
      },
      {
        dayOffset: 2,
        channel: "email",
        subject: "Holding this open",
        prompt: "Keep the follow-up short and ask whether another owner should join."
      },
      {
        dayOffset: 5,
        channel: "social",
        subject: "Lightweight nudge",
        prompt: "Ask permission to send a shorter agenda before trying again."
      }
    ]
  },
  {
    id: "pipeline-repair",
    label: "Pipeline repair",
    tone: "specific and consultative",
    steps: [
      {
        dayOffset: 0,
        channel: "email",
        subject: "Potential calendar repair",
        prompt: "Tie the meeting to stale pipeline cleanup and offer a concrete slot."
      },
      {
        dayOffset: 3,
        channel: "phone",
        subject: "Manual call task",
        prompt: "Create a mock call reminder for the operator, not an automated dial."
      }
    ]
  },
  {
    id: "renewal-check",
    label: "Renewal check-in",
    tone: "calm and service-oriented",
    steps: [
      {
        dayOffset: 1,
        channel: "email",
        subject: "Check-in window",
        prompt: "Suggest a shorter review and mention that the agenda can be adjusted."
      },
      {
        dayOffset: 4,
        channel: "email",
        subject: "Last hold before release",
        prompt: "Release the hold if the recipient does not reply."
      }
    ]
  }
];

export const seedGoals: MeetingGoal[] = [
  {
    id: "design-partner",
    label: "Design partner intro",
    description: "Find the strongest synthetic prospects for a 30-minute discovery meeting.",
    durationMinutes: 30,
    focusTags: ["high-intent", "operations", "founder-led"],
    hostAvailability: [
      {
        start: "2026-07-14T16:00:00.000Z",
        end: "2026-07-14T19:00:00.000Z",
        label: "Host Tue working block"
      },
      {
        start: "2026-07-15T15:00:00.000Z",
        end: "2026-07-15T18:30:00.000Z",
        label: "Host Wed working block"
      },
      {
        start: "2026-07-16T20:00:00.000Z",
        end: "2026-07-16T22:00:00.000Z",
        label: "Host Thu late block"
      }
    ]
  },
  {
    id: "pipeline-review",
    label: "Pipeline cleanup review",
    description: "Prioritize contacts who need a concrete scheduling recovery step.",
    durationMinutes: 45,
    focusTags: ["pipeline", "stale-thread", "sales-ops"],
    hostAvailability: [
      {
        start: "2026-07-20T14:00:00.000Z",
        end: "2026-07-20T18:00:00.000Z",
        label: "Host Mon pipeline block"
      },
      {
        start: "2026-07-21T17:00:00.000Z",
        end: "2026-07-21T21:00:00.000Z",
        label: "Host Tue pipeline block"
      }
    ]
  },
  {
    id: "renewal-touchpoint",
    label: "Renewal touchpoint",
    description: "Create lower-pressure reminders for service conversations.",
    durationMinutes: 25,
    focusTags: ["renewal", "customer-success", "low-pressure"],
    hostAvailability: [
      {
        start: "2026-07-22T15:00:00.000Z",
        end: "2026-07-22T17:00:00.000Z",
        label: "Host Wed success block"
      },
      {
        start: "2026-07-23T18:00:00.000Z",
        end: "2026-07-23T20:00:00.000Z",
        label: "Host Thu success block"
      }
    ]
  }
];

export const seedContacts: ContactProfile[] = [
  {
    id: "maya-chen",
    name: "Maya Chen",
    role: "Head of Revenue Operations",
    company: "Northstar Labs",
    timezone: "America/Los_Angeles",
    priority: 5,
    traits: ["high-intent", "operations", "founder-led"],
    goals: ["design-partner", "pipeline-review"],
    preferredLengthMinutes: 30,
    availability: [
      {
        start: "2026-07-14T16:30:00.000Z",
        end: "2026-07-14T18:00:00.000Z",
        label: "Maya Tue focus gap"
      },
      {
        start: "2026-07-21T17:30:00.000Z",
        end: "2026-07-21T19:00:00.000Z",
        label: "Maya Tue pipeline slot"
      }
    ],
    lastInteractionDays: 8,
    sequenceId: "warm-operator-intro"
  },
  {
    id: "jonah-patel",
    name: "Jonah Patel",
    role: "Founder",
    company: "Canopy Metrics",
    timezone: "America/New_York",
    priority: 4,
    traits: ["founder-led", "stale-thread", "pipeline"],
    goals: ["pipeline-review", "design-partner"],
    preferredLengthMinutes: 45,
    availability: [
      {
        start: "2026-07-15T15:30:00.000Z",
        end: "2026-07-15T16:30:00.000Z",
        label: "Jonah Wed founder window"
      },
      {
        start: "2026-07-20T15:00:00.000Z",
        end: "2026-07-20T16:30:00.000Z",
        label: "Jonah Mon pipeline repair"
      }
    ],
    lastInteractionDays: 18,
    sequenceId: "pipeline-repair"
  },
  {
    id: "rina-okafor",
    name: "Rina Okafor",
    role: "Customer Success Lead",
    company: "Harborframe",
    timezone: "Europe/London",
    priority: 3,
    traits: ["customer-success", "renewal", "low-pressure"],
    goals: ["renewal-touchpoint"],
    preferredLengthMinutes: 25,
    availability: [
      {
        start: "2026-07-16T20:30:00.000Z",
        end: "2026-07-16T21:30:00.000Z",
        label: "Rina Thu late overlap"
      },
      {
        start: "2026-07-22T15:15:00.000Z",
        end: "2026-07-22T16:30:00.000Z",
        label: "Rina Wed renewal window"
      }
    ],
    lastInteractionDays: 5,
    sequenceId: "renewal-check"
  },
  {
    id: "elliot-marsh",
    name: "Elliot Marsh",
    role: "Sales Operations Manager",
    company: "Fablegrid",
    timezone: "America/Chicago",
    priority: 4,
    traits: ["sales-ops", "pipeline", "operations"],
    goals: ["pipeline-review"],
    preferredLengthMinutes: 45,
    availability: [
      {
        start: "2026-07-20T14:30:00.000Z",
        end: "2026-07-20T15:45:00.000Z",
        label: "Elliot Mon cleanup slot"
      },
      {
        start: "2026-07-23T18:30:00.000Z",
        end: "2026-07-23T19:30:00.000Z",
        label: "Elliot Thu service window"
      }
    ],
    lastInteractionDays: 22,
    sequenceId: "pipeline-repair"
  },
  {
    id: "sofia-alvarez",
    name: "Sofia Alvarez",
    role: "Operations Advisor",
    company: "Brightdock Studio",
    timezone: "America/Denver",
    priority: 2,
    traits: ["operations", "low-pressure"],
    goals: ["design-partner", "renewal-touchpoint"],
    preferredLengthMinutes: 25,
    availability: [
      {
        start: "2026-07-14T18:15:00.000Z",
        end: "2026-07-14T19:00:00.000Z",
        label: "Sofia Tue advisory slot"
      },
      {
        start: "2026-07-23T18:15:00.000Z",
        end: "2026-07-23T19:15:00.000Z",
        label: "Sofia Thu renewal slot"
      }
    ],
    lastInteractionDays: 11,
    sequenceId: "warm-operator-intro"
  },
  {
    id: "noah-kim",
    name: "Noah Kim",
    role: "Partnerships Director",
    company: "Lumenpost",
    timezone: "Asia/Singapore",
    priority: 3,
    traits: ["partner", "manual-review", "stale-thread"],
    goals: ["pipeline-review"],
    preferredLengthMinutes: 30,
    availability: [
      {
        start: "2026-07-18T02:00:00.000Z",
        end: "2026-07-18T03:00:00.000Z",
        label: "Noah weekend APAC window"
      }
    ],
    lastInteractionDays: 31,
    sequenceId: "pipeline-repair"
  }
];
