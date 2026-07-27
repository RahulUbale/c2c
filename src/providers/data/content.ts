// Static synthetic demo content: education modules and fictional donation
// centers. This is content, not business logic — it ships with the app and is
// the only pool of resources the AI is allowed to recommend from.

import type { Pathway } from "@/core/types";

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  feedback: string;
}

export interface EducationModule {
  id: string;
  title: string;
  minutes: number;
  category: "Understanding A1C" | "Nutrition" | "Movement" | "Wellbeing" | "Next Steps";
  sourceLabel: string;
  pathways: Pathway[]; // which pathways this module is surfaced for
  sections: { heading: string; body: string }[];
  quiz: QuizQuestion[];
}

const SOURCE = "Approved demo source — synthetic education content";

export const EDUCATION_MODULES: EducationModule[] = [
  {
    id: "what-is-a1c",
    title: "What an A1C result tells you",
    minutes: 4,
    category: "Understanding A1C",
    sourceLabel: SOURCE,
    pathways: ["FOUNDATIONAL_EDUCATION", "PREDIABETES_NAVIGATION", "CLINICAL_REFERRAL"],
    sections: [
      {
        heading: "A three-month picture",
        body: "An A1C test estimates your average blood sugar over roughly the past three months. It is one screening measure, not a diagnosis on its own — a clinician looks at the whole picture.",
      },
      {
        heading: "The three ranges",
        body: "Results below 5.7% are in the typical range. Results from 5.7% to 6.4% suggest an elevated average, sometimes called the prediabetes range. Results of 6.5% or higher call for clinical follow-up to understand what is going on.",
      },
      {
        heading: "What a single number cannot say",
        body: "One result cannot say why your average was elevated, and it cannot predict the future. What it can do is point you toward the right kind of support, which is exactly what this program is for.",
      },
    ],
    quiz: [
      {
        question: "Roughly what time period does an A1C result reflect?",
        options: ["The last 24 hours", "About the past 3 months", "Your whole life"],
        correctIndex: 1,
        feedback: "A1C reflects your average blood sugar over about the past three months.",
      },
      {
        question: "Is an A1C screening result by itself a diagnosis?",
        options: ["Yes, always", "No — it is one screening measure a clinician interprets"],
        correctIndex: 1,
        feedback: "Screening points you toward the right follow-up. Diagnosis is a clinical decision.",
      },
    ],
  },
  {
    id: "understanding-prediabetes",
    title: "Understanding the prediabetes range",
    minutes: 5,
    category: "Understanding A1C",
    sourceLabel: SOURCE,
    pathways: ["PREDIABETES_NAVIGATION"],
    sections: [
      {
        heading: "An early signal, not a verdict",
        body: "A result in the 5.7%–6.4% range means your average blood sugar is higher than typical. Many people in this range never develop diabetes, especially with early support.",
      },
      {
        heading: "Why acting early matters",
        body: "Small, steady changes to eating, movement, and sleep are most effective early. Structured prevention programs exist precisely because this window is a real opportunity.",
      },
      {
        heading: "You are not doing this alone",
        body: "Your navigator can help you pick realistic first steps, and daily check-ins help you notice what is actually working for you.",
      },
    ],
    quiz: [
      {
        question: "A result in the 5.7%–6.4% range means…",
        options: [
          "You definitely have diabetes",
          "Your average blood sugar is elevated and early support can help",
          "Nothing — it can be ignored",
        ],
        correctIndex: 1,
        feedback: "It is an early signal. Early, structured support is exactly what this range calls for.",
      },
      {
        question: "What kind of changes tend to help most in this range?",
        options: ["Extreme short-term diets", "Small, steady everyday changes"],
        correctIndex: 1,
        feedback: "Sustainable everyday changes beat drastic short-term ones.",
      },
    ],
  },
  {
    id: "balanced-plates",
    title: "Building balanced plates without a diet plan",
    minutes: 5,
    category: "Nutrition",
    sourceLabel: SOURCE,
    pathways: ["FOUNDATIONAL_EDUCATION", "PREDIABETES_NAVIGATION", "CLINICAL_REFERRAL"],
    sections: [
      {
        heading: "The half-plate habit",
        body: "A simple starting point: fill about half your plate with vegetables or fruit, a quarter with protein, and a quarter with whole grains. No counting required.",
      },
      {
        heading: "Drinks count too",
        body: "Sugary drinks are the easiest place many people find a first win. Swapping one sweetened drink a day for water or unsweetened tea is a real change.",
      },
      {
        heading: "Progress, not perfection",
        body: "One less-balanced meal does not undo your progress. Patterns over weeks matter far more than any single day.",
      },
    ],
    quiz: [
      {
        question: "In the half-plate habit, what fills about half the plate?",
        options: ["Whole grains", "Vegetables or fruit", "Protein"],
        correctIndex: 1,
        feedback: "Vegetables and fruit take about half; protein and whole grains take a quarter each.",
      },
      {
        question: "Does one less-balanced meal undo your progress?",
        options: ["Yes", "No — patterns over weeks matter more"],
        correctIndex: 1,
        feedback: "Consistency over time is what counts.",
      },
    ],
  },
  {
    id: "everyday-movement",
    title: "Everyday movement that actually sticks",
    minutes: 4,
    category: "Movement",
    sourceLabel: SOURCE,
    pathways: ["FOUNDATIONAL_EDUCATION", "PREDIABETES_NAVIGATION", "CLINICAL_REFERRAL"],
    sections: [
      {
        heading: "Ten minutes counts",
        body: "Movement does not have to mean a gym. A ten-minute walk after a meal is a meaningful, evidence-aligned habit — and it is much easier to keep than an ambitious plan.",
      },
      {
        heading: "Attach it to something you already do",
        body: "Habits stick when they ride along with existing routines: walk while on a phone call, park a little farther away, take stairs when you can.",
      },
      {
        heading: "Notice how it feels",
        body: "Your daily check-ins are a good place to notice which kinds of movement felt easiest. That signal is more useful than any generic plan.",
      },
    ],
    quiz: [
      {
        question: "What is a realistic first movement habit?",
        options: ["An hour at the gym daily", "A ten-minute walk after a meal"],
        correctIndex: 1,
        feedback: "Short, attached-to-routine habits are the ones that stick.",
      },
      {
        question: "What makes a new habit most likely to stick?",
        options: ["Willpower alone", "Attaching it to an existing routine"],
        correctIndex: 1,
        feedback: "Riding along with routines you already have beats relying on willpower.",
      },
    ],
  },
  {
    id: "sleep-stress",
    title: "Sleep, stress, and your energy",
    minutes: 4,
    category: "Wellbeing",
    sourceLabel: SOURCE,
    pathways: ["FOUNDATIONAL_EDUCATION", "PREDIABETES_NAVIGATION"],
    sections: [
      {
        heading: "The quiet influences",
        body: "Short sleep and high stress both make healthy choices harder — they increase cravings and drain the energy you would use for a walk or for cooking.",
      },
      {
        heading: "Small levers",
        body: "A consistent wake time, a wind-down routine, and short breathing breaks are small levers with outsized effects on how manageable the rest feels.",
      },
      {
        heading: "Tell your check-in about it",
        body: "If stress or sleep made choices harder, say so in your daily check-in. Naming barriers is how your navigator can actually help.",
      },
    ],
    quiz: [
      {
        question: "How do short sleep and stress affect healthy choices?",
        options: ["They make them easier", "They make them harder"],
        correctIndex: 1,
        feedback: "Both drain energy and increase cravings — naming them helps you plan around them.",
      },
    ],
  },
  {
    id: "clinical-followup-what-to-expect",
    title: "Clinical follow-up: what to expect",
    minutes: 4,
    category: "Next Steps",
    sourceLabel: SOURCE,
    pathways: ["CLINICAL_REFERRAL"],
    sections: [
      {
        heading: "Why follow-up was recommended",
        body: "A screening result of 6.5% or higher does not diagnose anything by itself, but it does mean a clinician should take a closer look. Your nurse navigator will help you arrange that.",
      },
      {
        heading: "What a visit usually involves",
        body: "Typically a repeat lab test, a conversation about your health history, and a plan made together with you. Bring questions — this is a two-way conversation.",
      },
      {
        heading: "Keep doing the basics",
        body: "Balanced meals, everyday movement, and good sleep remain helpful whatever the follow-up shows. Your check-ins and navigator stay available throughout.",
      },
    ],
    quiz: [
      {
        question: "Does a 6.5%+ screening result diagnose diabetes by itself?",
        options: ["Yes", "No — it means a clinician should take a closer look"],
        correctIndex: 1,
        feedback: "Screening is a signal for clinical follow-up, not a diagnosis.",
      },
      {
        question: "What usually happens at a follow-up visit?",
        options: [
          "A repeat lab test and a plan made with you",
          "Immediate treatment with no discussion",
        ],
        correctIndex: 0,
        feedback: "Expect a repeat test, a conversation, and a shared plan.",
      },
    ],
  },
];

export function getModule(id: string): EducationModule | undefined {
  return EDUCATION_MODULES.find((m) => m.id === id);
}

export interface DonationCenter {
  id: string;
  name: string;
  address: string;
  hours: string;
  distanceMiles: number;
  slots: string[]; // human-readable demo slots
  type?: "center" | "mobile";
  description?: string;
}

// Clearly fictional Oklahoma City demo centers & mobile checkup service (supporting design assumption).
export const DONATION_CENTERS: DonationCenter[] = [
  {
    id: "center-mobile-home",
    name: "Mobile Health Unit — At-Home Checkup",
    address: "Phlebotomist visits your home or workplace address",
    hours: "Mon–Sat 8am–5pm (Flexible 1-hour window)",
    distanceMiles: 0,
    type: "mobile",
    description: "A certified mobile phlebotomist visits your preferred address for a quick A1C blood screening draw.",
    slots: ["Tomorrow Morning (8:00 AM – 11:00 AM)", "Tomorrow Afternoon (1:00 PM – 4:00 PM)", "Saturday Morning (9:00 AM – 12:00 PM)"],
  },
  {
    id: "center-meridian",
    name: "Demo Center — Meridian Commons",
    address: "1200 Example Ave, Oklahoma City, OK (fictional)",
    hours: "Mon–Fri 8am–6pm, Sat 9am–1pm",
    distanceMiles: 2.1,
    type: "center",
    description: "Walk-in or scheduled blood donation & screening center.",
    slots: ["Tomorrow 9:00 AM", "Tomorrow 2:30 PM", "Friday 10:15 AM"],
  },
  {
    id: "center-riverline",
    name: "Demo Center — Riverline Plaza",
    address: "88 Sample Blvd, Oklahoma City, OK (fictional)",
    hours: "Mon–Sat 7am–7pm",
    distanceMiles: 4.6,
    type: "center",
    description: "Full-service screening laboratory and blood center.",
    slots: ["Today 4:45 PM", "Thursday 8:30 AM", "Saturday 11:00 AM"],
  },
  {
    id: "center-northpark",
    name: "Demo Center — Northpark Annex",
    address: "450 Placeholder St, Oklahoma City, OK (fictional)",
    hours: "Tue–Sun 10am–8pm",
    distanceMiles: 6.8,
    type: "center",
    description: "Community health & blood collection hub.",
    slots: ["Wednesday 6:15 PM", "Sunday 12:30 PM"],
  },
];

