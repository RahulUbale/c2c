// Shared domain types. Pure TypeScript: no React, no Next, no browser APIs.

export type Role = "participant" | "navigator";

export type Pathway =
  | "FOUNDATIONAL_EDUCATION"
  | "PREDIABETES_NAVIGATION"
  | "CLINICAL_REFERRAL";

export const PATHWAY_LABELS: Record<Pathway, string> = {
  FOUNDATIONAL_EDUCATION: "Foundational Education",
  PREDIABETES_NAVIGATION: "Prediabetes Navigation",
  CLINICAL_REFERRAL: "Clinical Referral",
};

/** De-identified range category used for export. Never export the raw value. */
export type A1cRangeCategory =
  | "below_5_7"
  | "5_7_to_6_4"
  | "6_5_or_above";

export type ContactMethod = "email" | "sms" | "phone";

export interface Consent {
  research: boolean;
  digitalComms: boolean;
  consentedAt: string | null; // ISO date
}

export interface Participant {
  id: string;
  studyId: string; // synthetic, e.g. "C2C-1002"
  name: string;
  preferredName: string;
  email: string;
  password?: string;
  language: string;
  contactMethod: ContactMethod;
  notificationsEnabled: boolean;
  accessibilityPreference: string;
  consent: Consent;
  onboardingComplete: boolean;
}

export type ResultStatus = "processing" | "released";

export interface A1cResult {
  id: string;
  participantId: string;
  a1c: number;
  collectedDate: string;
  status: ResultStatus;
  releasedAt: string | null;
  /** Always computed by core/pathway/assignPathway at entry time. */
  pathway: Pathway;
  enteredBy: string;
  viewedAt: string | null;
}

export type AppointmentStatus = "scheduled" | "sample_collected";

export interface Appointment {
  id: string;
  participantId: string;
  centerId: string;
  centerName: string;
  slot: string; // ISO datetime
  status: AppointmentStatus;
}

export type EnrollmentStatus =
  | "not_applicable"
  | "offered"
  | "started"
  | "completed"
  | "declined";

export interface Enrollment {
  participantId: string;
  status: EnrollmentStatus;
  offeredAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
}

export interface EducationProgress {
  participantId: string;
  moduleId: string;
  completed: boolean;
  bookmarked: boolean;
  quizScore: number | null; // fraction 0..1
  updatedAt: string;
}

export interface CheckinAnalysis {
  summary: string;
  mealItems: string[];
  activityType: string | null;
  durationMinutes: number | null;
  barrier: string | null;
  confidence: number;
  supportiveMessage: string;
  suggestedResourceIds: string[];
  safetyEscalation: boolean;
}

export interface CheckIn {
  id: string;
  participantId: string;
  date: string; // ISO date
  rawText: string;
  analysis: CheckinAnalysis;
  /** True once the participant confirmed/corrected the extracted fields. */
  confirmed: boolean;
  aiSource: "mock" | "ollama";
}

export interface Message {
  id: string;
  participantId: string;
  from: Role;
  body: string;
  sentAt: string;
}

export type TaskPriority = "high" | "medium" | "low";
export type TaskStatus = "open" | "resolved";

export interface NavigatorTask {
  id: string;
  participantId: string;
  title: string;
  detail: string;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string;
  dueAt: string;
  resolvedAt: string | null;
}

export interface AuditEvent {
  id: string;
  at: string;
  actor: Role | "system";
  action: string;
  participantId: string | null;
  detail: string;
}

/** Serializable snapshot of all demo data. */
export interface Db {
  participants: Participant[];
  results: A1cResult[];
  appointments: Appointment[];
  enrollments: Enrollment[];
  educationProgress: EducationProgress[];
  checkins: CheckIn[];
  messages: Message[];
  tasks: NavigatorTask[];
  audit: AuditEvent[];
}
