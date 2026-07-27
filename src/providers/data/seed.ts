// Deterministic synthetic seed data. Ships in the repo; written into
// localStorage on first load and restored by "Reset Demo Data".
// Every value here is invented. Never put real data in this file.

import { assignPathway } from "@/core/pathway/assignPathway";
import type { CheckIn, CheckinAnalysis, Db } from "@/core/types";

function daysAgo(n: number, hour = 9): string {
  const d = new Date();
  d.setHours(hour, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

function daysFromNow(n: number, hour = 9): string {
  return daysAgo(-n, hour);
}

function analysis(partial: Partial<CheckinAnalysis>): CheckinAnalysis {
  return {
    summary: "",
    mealItems: [],
    activityType: null,
    durationMinutes: null,
    barrier: null,
    confidence: 0.9,
    supportiveMessage: "Nice work checking in today.",
    suggestedResourceIds: [],
    safetyEscalation: false,
    ...partial,
  };
}

function checkin(
  id: string,
  participantId: string,
  day: number,
  rawText: string,
  a: Partial<CheckinAnalysis>,
): CheckIn {
  return {
    id,
    participantId,
    date: daysAgo(day, 19),
    rawText,
    analysis: analysis(a),
    confirmed: true,
    aiSource: "mock",
  };
}

export const DEMO_ACCOUNTS = {
  participant: {
    email: "participant@demo.connect2care.local",
    password: "Demo123!",
    participantId: "p-b",
  },
  navigator: {
    email: "navigator@demo.connect2care.local",
    password: "Demo123!",
  },
} as const;

export function buildSeedDb(): Db {
  const a1cA = 5.4;
  const a1cB = 6.1;
  const a1cC = 6.8;

  return {
    participants: [
      {
        id: "p-a",
        studyId: "C2C-1001",
        name: "Avery Demo",
        preferredName: "Avery",
        email: "avery@example.invalid",
        language: "English",
        contactMethod: "email",
        notificationsEnabled: true,
        accessibilityPreference: "None",
        consent: { research: true, digitalComms: true, consentedAt: daysAgo(30) },
        onboardingComplete: true,
      },
      {
        id: "p-b",
        studyId: "C2C-1002",
        name: "Blair Demo",
        preferredName: "Blair",
        email: "participant@demo.connect2care.local",
        language: "English",
        contactMethod: "sms",
        notificationsEnabled: true,
        accessibilityPreference: "Larger text",
        consent: { research: true, digitalComms: true, consentedAt: daysAgo(21) },
        onboardingComplete: true,
      },
      {
        id: "p-c",
        studyId: "C2C-1003",
        name: "Casey Demo",
        preferredName: "Casey",
        email: "casey@example.invalid",
        language: "Spanish",
        contactMethod: "phone",
        notificationsEnabled: false,
        accessibilityPreference: "Reduced motion",
        consent: { research: true, digitalComms: false, consentedAt: daysAgo(14) },
        onboardingComplete: true,
      },
    ],
    results: [
      {
        id: "r-a",
        participantId: "p-a",
        a1c: a1cA,
        collectedDate: daysAgo(26),
        status: "released",
        releasedAt: daysAgo(24),
        pathway: assignPathway(a1cA),
        enteredBy: "navigator",
        viewedAt: daysAgo(23),
      },
      {
        id: "r-b",
        participantId: "p-b",
        a1c: a1cB,
        collectedDate: daysAgo(16),
        status: "released",
        releasedAt: daysAgo(14),
        pathway: assignPathway(a1cB),
        enteredBy: "navigator",
        viewedAt: daysAgo(13),
      },
      {
        id: "r-c",
        participantId: "p-c",
        a1c: a1cC,
        collectedDate: daysAgo(10),
        status: "released",
        releasedAt: daysAgo(9),
        pathway: assignPathway(a1cC),
        enteredBy: "navigator",
        viewedAt: null,
      },
    ],
    appointments: [
      {
        id: "ap-a",
        participantId: "p-a",
        centerId: "center-meridian",
        centerName: "Demo Center — Meridian Commons",
        slot: daysAgo(26, 10),
        status: "sample_collected",
      },
      {
        id: "ap-b",
        participantId: "p-b",
        centerId: "center-riverline",
        centerName: "Demo Center — Riverline Plaza",
        slot: daysAgo(16, 9),
        status: "sample_collected",
      },
      {
        id: "ap-c",
        participantId: "p-c",
        centerId: "center-northpark",
        centerName: "Demo Center — Northpark Annex",
        slot: daysAgo(10, 15),
        status: "sample_collected",
      },
    ],
    enrollments: [
      { participantId: "p-a", status: "not_applicable", offeredAt: null, startedAt: null, completedAt: null },
      { participantId: "p-b", status: "offered", offeredAt: daysAgo(14), startedAt: null, completedAt: null },
      { participantId: "p-c", status: "not_applicable", offeredAt: null, startedAt: null, completedAt: null },
    ],
    educationProgress: [
      {
        participantId: "p-a",
        moduleId: "what-is-a1c",
        completed: true,
        bookmarked: false,
        quizScore: 1,
        updatedAt: daysAgo(20),
      },
      {
        participantId: "p-b",
        moduleId: "what-is-a1c",
        completed: true,
        bookmarked: true,
        quizScore: 1,
        updatedAt: daysAgo(12),
      },
      {
        participantId: "p-b",
        moduleId: "everyday-movement",
        completed: false,
        bookmarked: true,
        quizScore: null,
        updatedAt: daysAgo(5),
      },
    ],
    checkins: [
      checkin("ci-b1", "p-b", 6, "Oatmeal with berries for breakfast, salad for lunch. Walked 20 minutes after dinner.", {
        summary: "Balanced meals and a 20-minute evening walk.",
        mealItems: ["oatmeal with berries", "salad"],
        activityType: "walking",
        durationMinutes: 20,
        suggestedResourceIds: ["everyday-movement"],
      }),
      checkin("ci-b2", "p-b", 5, "Skipped lunch, busy day at work. Had pasta for dinner. No time to exercise, work was hectic.", {
        summary: "Busy workday: skipped lunch, pasta dinner, no activity.",
        mealItems: ["pasta"],
        barrier: "busy day at work",
        suggestedResourceIds: ["sleep-stress"],
        supportiveMessage: "Busy days happen. One small step tomorrow counts.",
      }),
      checkin("ci-b3", "p-b", 4, "Eggs and toast, chicken and rice for dinner. Went for a 30 minute bike ride.", {
        summary: "Regular meals and a 30-minute bike ride.",
        mealItems: ["eggs and toast", "chicken and rice"],
        activityType: "cycling",
        durationMinutes: 30,
      }),
      checkin("ci-b4", "p-b", 2, "Smoothie in the morning, sandwich at lunch. Stretching for 10 minutes before bed. Felt tired.", {
        summary: "Light meals and 10 minutes of stretching; feeling tired.",
        mealItems: ["smoothie", "sandwich"],
        activityType: "stretching",
        durationMinutes: 10,
        barrier: "feeling tired",
        suggestedResourceIds: ["sleep-stress"],
      }),
      checkin("ci-b5", "p-b", 1, "Yogurt and granola, veggie stir fry for dinner. Walked 25 minutes at lunch with a coworker.", {
        summary: "Balanced meals and a 25-minute lunchtime walk.",
        mealItems: ["yogurt and granola", "veggie stir fry"],
        activityType: "walking",
        durationMinutes: 25,
      }),
      checkin("ci-c1", "p-c", 3, "Cereal, tacos for dinner. Short walk to the mailbox.", {
        summary: "Simple meals and a short walk.",
        mealItems: ["cereal", "tacos"],
        activityType: "walking",
        durationMinutes: 5,
      }),
    ],
    messages: [
      {
        id: "m-b1",
        participantId: "p-b",
        from: "navigator",
        body: "Hi Blair — your result is available and I have shared some next steps. Happy to talk through the prevention program whenever you are ready.",
        sentAt: daysAgo(13, 10),
      },
      {
        id: "m-b2",
        participantId: "p-b",
        from: "participant",
        body: "Thanks! I read through the education module. I have a question about the program schedule.",
        sentAt: daysAgo(12, 18),
      },
      {
        id: "m-b3",
        participantId: "p-b",
        from: "navigator",
        body: "Great question — sessions are weekly and flexible. There is no pressure; enrolling is entirely your choice.",
        sentAt: daysAgo(11, 9),
      },
      {
        id: "m-c1",
        participantId: "p-c",
        from: "navigator",
        body: "Hola Casey — your screening result is ready. I would like to help you arrange a clinical follow-up visit. Please check in when you can.",
        sentAt: daysAgo(8, 11),
      },
    ],
    tasks: [
      {
        id: "t-c1",
        participantId: "p-c",
        title: "Arrange clinical follow-up",
        detail:
          "Screening A1C in the clinical-referral range. Contact participant, recommend clinical follow-up, and confirm they have a provider. Do not diagnose.",
        priority: "high",
        status: "open",
        createdAt: daysAgo(9),
        dueAt: daysAgo(2),
        resolvedAt: null,
      },
      {
        id: "t-b1",
        participantId: "p-b",
        title: "Enrollment follow-up",
        detail: "Enrollment offered 2 weeks ago; check whether Blair has questions about the prevention program.",
        priority: "medium",
        status: "open",
        createdAt: daysAgo(7),
        dueAt: daysFromNow(2),
        resolvedAt: null,
      },
      {
        id: "t-a1",
        participantId: "p-a",
        title: "Welcome message",
        detail: "Send foundational-education welcome and confirm result was understood.",
        priority: "low",
        status: "resolved",
        createdAt: daysAgo(24),
        dueAt: daysAgo(20),
        resolvedAt: daysAgo(21),
      },
    ],
    audit: [
      {
        id: "au-1",
        at: daysAgo(14),
        actor: "navigator",
        action: "result_released",
        participantId: "p-b",
        detail: "A1C result entered and released; pathway computed by deterministic engine.",
      },
      {
        id: "au-2",
        at: daysAgo(13),
        actor: "participant",
        action: "result_viewed",
        participantId: "p-b",
        detail: "Participant viewed released result.",
      },
      {
        id: "au-3",
        at: daysAgo(9),
        actor: "navigator",
        action: "result_released",
        participantId: "p-c",
        detail: "A1C result entered and released; high-priority clinical-referral task created.",
      },
    ],
  };
}
