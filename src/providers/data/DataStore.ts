import type {
  A1cResult,
  Appointment,
  AuditEvent,
  CheckIn,
  CheckinAnalysis,
  ContactMethod,
  Db,
  EducationProgress,
  Enrollment,
  Message,
  NavigatorTask,
  Participant,
  Role,
} from "@/core/types";

export interface Session {
  role: Role;
  /** Set for participant sessions; null for navigators. */
  participantId: string | null;
  email: string;
}

export interface RegisterInput {
  name: string;
  preferredName?: string;
  email: string;
  password?: string;
  contactMethod?: ContactMethod;
}

/** Profile fields a participant is allowed to edit about themselves. */
export type ProfilePatch = Partial<
  Pick<
    Participant,
    | "name"
    | "preferredName"
    | "email"
    | "password"
    | "language"
    | "contactMethod"
    | "notificationsEnabled"
    | "accessibilityPreference"
  >
>;

export interface ConsentInput {
  research: boolean;
  digitalComms: boolean;
}

export interface ParticipantDetail {
  participant: Participant;
  result: A1cResult | null;
  appointment: Appointment | null;
  enrollment: Enrollment;
  educationProgress: EducationProgress[];
  checkins: CheckIn[];
  messages: Message[];
  tasks: NavigatorTask[];
  audit: AuditEvent[];
}

/**
 * The single data seam of the app. UI code talks only to this interface;
 * the concrete implementation (LocalStore today, a real database in
 * production) is chosen and injected in one place (lib/store).
 *
 * Authorization is enforced HERE, in the data layer, not by hiding nav links:
 * participant sessions can only read their own record, can never write
 * results, and can never change their own pathway or role. (Because this
 * prototype runs entirely in the browser, this is honest-demo enforcement,
 * not security — production requires server-enforced auth and row-level
 * security.)
 */
export interface DataStore {
  // ---- session ----
  login(email: string, password: string): Session | null;
  register(input: RegisterInput): Session;
  logout(): void;
  getSession(): Session | null;

  // ---- participant (own record only) ----
  getOwnParticipant(): Participant;
  updateOwnProfile(patch: ProfilePatch): Participant;
  completeOnboarding(patch: ProfilePatch, consent: ConsentInput): Participant;
  getOwnAppointment(): Appointment | null;
  scheduleAppointment(centerId: string, slot: string): Appointment;
  /** Returns the released result only; a processing result stays invisible. */
  getOwnResult(): A1cResult | null;
  markResultViewed(): void;
  listOwnEducationProgress(): EducationProgress[];
  setModuleProgress(
    moduleId: string,
    patch: Partial<Pick<EducationProgress, "completed" | "bookmarked" | "quizScore">>,
  ): EducationProgress;
  getOwnEnrollment(): Enrollment;
  startEnrollment(): Enrollment;
  declineEnrollment(): Enrollment;
  addCheckin(
    rawText: string,
    analysis: CheckinAnalysis,
    aiSource: "mock" | "ollama",
  ): CheckIn;

  // ---- shared (scoped by role) ----
  /** Participant: own check-ins only. Navigator: any participant's. */
  listCheckins(participantId?: string): CheckIn[];
  listMessages(participantId?: string): Message[];
  sendMessage(body: string, participantId?: string): Message;

  // ---- navigator only ----
  listParticipants(): Participant[];
  getParticipantDetail(participantId: string): ParticipantDetail;
  /**
   * Enters an A1C, computes the pathway via the deterministic engine,
   * releases the result, and auto-creates any required task. Navigator only.
   */
  enterAndReleaseResult(participantId: string, a1c: number): A1cResult;
  listTasks(): NavigatorTask[];
  resolveTask(taskId: string): NavigatorTask;
  /** Full snapshot for metrics/export. Navigator only. */
  getDb(): Db;

  // ---- demo tooling (not a participant capability) ----
  /**
   * Demo-only control: advances a participant one journey step
   * (scheduled -> sample collected -> released synthetic result) so a live
   * demo never waits on a real lab. Uses the same deterministic engine.
   */
  demoAdvanceJourney(participantId: string): void;
  resetDemo(): void;

  /** Re-render hook for the UI; returns an unsubscribe function. */
  subscribe(listener: () => void): () => void;
  getVersion(): number;
}
