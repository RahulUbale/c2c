import { assignPathway } from "@/core/pathway/assignPathway";
import type {
  A1cResult,
  Appointment,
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
import type {
  ConsentInput,
  DataStore,
  ParticipantDetail,
  ProfilePatch,
  Session,
} from "./DataStore";
import { DONATION_CENTERS } from "./content";
import { buildSeedDb, DEMO_ACCOUNTS } from "./seed";

const DB_KEY = "c2c-prevent-db-v1";
const SESSION_KEY = "c2c-prevent-session-v1";

/**
 * localStorage-backed DataStore. Seeds itself deterministically on first load;
 * afterwards all reads and writes go through localStorage so state survives
 * refreshes. Swappable for a real database behind the DataStore interface.
 */
export class LocalStore implements DataStore {
  private storage: Storage;
  private listeners = new Set<() => void>();
  private version = 0;
  private idCounter = 0;

  constructor(storage: Storage) {
    this.storage = storage;
    if (!this.storage.getItem(DB_KEY)) {
      this.writeDb(buildSeedDb());
    }
  }

  // ---- persistence plumbing ----

  private readDb(): Db {
    const raw = this.storage.getItem(DB_KEY);
    if (!raw) {
      const seeded = buildSeedDb();
      this.writeDb(seeded);
      return seeded;
    }
    return JSON.parse(raw) as Db;
  }

  private writeDb(db: Db): void {
    this.storage.setItem(DB_KEY, JSON.stringify(db));
    this.version += 1;
    this.listeners.forEach((l) => l());
  }

  private mutate<T>(fn: (db: Db) => T): T {
    const db = this.readDb();
    const out = fn(db);
    this.writeDb(db);
    return out;
  }

  private newId(prefix: string): string {
    this.idCounter += 1;
    return `${prefix}-${Date.now().toString(36)}-${this.idCounter}`;
  }

  private audit(
    db: Db,
    actor: Role | "system",
    action: string,
    participantId: string | null,
    detail: string,
  ): void {
    db.audit.push({
      id: this.newId("au"),
      at: new Date().toISOString(),
      actor,
      action,
      participantId,
      detail,
    });
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  getVersion(): number {
    return this.version;
  }

  // ---- authorization helpers (enforced in the data layer) ----

  private requireSession(): Session {
    const s = this.getSession();
    if (!s) throw new Error("Not authorized: no active session.");
    return s;
  }

  private requireParticipant(): Session & { participantId: string } {
    const s = this.requireSession();
    if (s.role !== "participant" || !s.participantId) {
      throw new Error("Not authorized: participant session required.");
    }
    return s as Session & { participantId: string };
  }

  private requireNavigator(): Session {
    const s = this.requireSession();
    if (s.role !== "navigator") {
      throw new Error("Not authorized: navigator session required.");
    }
    return s;
  }

  // ---- session ----

  login(email: string, password: string): Session | null {
    const normalized = email.trim().toLowerCase();
    let session: Session | null = null;
    if (
      normalized === DEMO_ACCOUNTS.navigator.email &&
      password === DEMO_ACCOUNTS.navigator.password
    ) {
      session = { role: "navigator", participantId: null, email: normalized };
    } else {
      const participant = this.readDb().participants.find(
        (p) => p.email.toLowerCase() === normalized,
      );
      if (
        participant &&
        (password === DEMO_ACCOUNTS.participant.password ||
          password === participant.password ||
          !participant.password)
      ) {
        session = {
          role: "participant",
          participantId: participant.id,
          email: normalized,
        };
      }
    }
    if (session) {
      this.storage.setItem(SESSION_KEY, JSON.stringify(session));
      this.version += 1;
      this.listeners.forEach((l) => l());
    }
    return session;
  }

  register(input: {
    name: string;
    preferredName?: string;
    email: string;
    password?: string;
    contactMethod?: ContactMethod;
  }): Session {
    const normalized = input.email.trim().toLowerCase();
    const session = this.mutate((db) => {
      let existing = db.participants.find(
        (p) => p.email.toLowerCase() === normalized,
      );
      if (!existing) {
        const pId = this.newId("p");
        const studyNum = 1000 + db.participants.length + 1;
        existing = {
          id: pId,
          studyId: `C2C-${studyNum}`,
          name: input.name,
          preferredName: input.preferredName || input.name,
          email: normalized,
          password: input.password || DEMO_ACCOUNTS.participant.password,
          language: "English",
          contactMethod: input.contactMethod || "email",
          notificationsEnabled: true,
          accessibilityPreference: "None",
          consent: {
            research: true,
            digitalComms: true,
            consentedAt: new Date().toISOString(),
          },
          onboardingComplete: true,
        };
        db.participants.push(existing);
        this.audit(
          db,
          "participant",
          "registered_account",
          pId,
          `New participant registered: ${normalized}`,
        );
      } else {
        if (input.name) existing.name = input.name;
        if (input.preferredName) existing.preferredName = input.preferredName;
        if (input.password) existing.password = input.password;
      }

      return {
        role: "participant" as const,
        participantId: existing.id,
        email: normalized,
      };
    });

    this.storage.setItem(SESSION_KEY, JSON.stringify(session));
    this.version += 1;
    this.listeners.forEach((l) => l());
    return session;
  }

  logout(): void {
    this.storage.removeItem(SESSION_KEY);
    this.version += 1;
    this.listeners.forEach((l) => l());
  }

  getSession(): Session | null {
    const raw = this.storage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  }

  // ---- participant ----

  getOwnParticipant(): Participant {
    const s = this.requireParticipant();
    const p = this.readDb().participants.find((x) => x.id === s.participantId);
    if (!p) throw new Error("Participant record not found.");
    return p;
  }

  updateOwnProfile(patch: ProfilePatch): Participant {
    const s = this.requireParticipant();
    // Only whitelisted profile fields; result, pathway, and role are not here.
    const allowed: (keyof ProfilePatch)[] = [
      "name",
      "preferredName",
      "email",
      "password",
      "language",
      "contactMethod",
      "notificationsEnabled",
      "accessibilityPreference",
    ];
    return this.mutate((db) => {
      const p = db.participants.find((x) => x.id === s.participantId);
      if (!p) throw new Error("Participant record not found.");
      for (const key of allowed) {
        if (patch[key] !== undefined) {
          Object.assign(p, { [key]: patch[key] });
        }
      }
      return p;
    });
  }

  completeOnboarding(patch: ProfilePatch, consent: ConsentInput): Participant {
    const s = this.requireParticipant();
    return this.mutate((db) => {
      const p = db.participants.find((x) => x.id === s.participantId);
      if (!p) throw new Error("Participant record not found.");
      Object.assign(p, patch);
      p.consent = {
        research: consent.research,
        digitalComms: consent.digitalComms,
        consentedAt: new Date().toISOString(),
      };
      p.onboardingComplete = true;
      this.audit(db, "participant", "onboarding_completed", p.id, "Consent recorded.");
      return p;
    });
  }

  getOwnAppointment(): Appointment | null {
    const s = this.requireParticipant();
    const appts = this.readDb().appointments.filter(
      (a) => a.participantId === s.participantId,
    );
    return appts.at(-1) ?? null;
  }

  scheduleAppointment(centerId: string, slot: string): Appointment {
    const s = this.requireParticipant();
    return this.mutate((db) => {
      const center = DONATION_CENTERS.find((c) => c.id === centerId);
      if (!center) throw new Error("Unknown donation center.");
      const appt: Appointment = {
        id: this.newId("ap"),
        participantId: s.participantId,
        centerId,
        centerName: center.name,
        slot,
        status: "scheduled",
      };
      db.appointments.push(appt);
      this.audit(db, "participant", "appointment_scheduled", s.participantId, `Center ${centerId}.`);
      return appt;
    });
  }

  getOwnResult(): A1cResult | null {
    const s = this.requireParticipant();
    return (
      this.readDb().results.find(
        (r) => r.participantId === s.participantId && r.status === "released",
      ) ?? null
    );
  }

  markResultViewed(): void {
    const s = this.requireParticipant();
    this.mutate((db) => {
      const r = db.results.find(
        (x) => x.participantId === s.participantId && x.status === "released",
      );
      if (r && !r.viewedAt) {
        r.viewedAt = new Date().toISOString();
        this.audit(db, "participant", "result_viewed", s.participantId, "Released result viewed.");
      }
    });
  }

  listOwnEducationProgress(): EducationProgress[] {
    const s = this.requireParticipant();
    return this.readDb().educationProgress.filter(
      (e) => e.participantId === s.participantId,
    );
  }

  setModuleProgress(
    moduleId: string,
    patch: Partial<Pick<EducationProgress, "completed" | "bookmarked" | "quizScore">>,
  ): EducationProgress {
    const s = this.requireParticipant();
    return this.mutate((db) => {
      let entry = db.educationProgress.find(
        (e) => e.participantId === s.participantId && e.moduleId === moduleId,
      );
      if (!entry) {
        entry = {
          participantId: s.participantId,
          moduleId,
          completed: false,
          bookmarked: false,
          quizScore: null,
          updatedAt: new Date().toISOString(),
        };
        db.educationProgress.push(entry);
      }
      Object.assign(entry, patch, { updatedAt: new Date().toISOString() });
      return entry;
    });
  }

  getOwnEnrollment(): Enrollment {
    const s = this.requireParticipant();
    return (
      this.readDb().enrollments.find((e) => e.participantId === s.participantId) ?? {
        participantId: s.participantId,
        status: "not_applicable",
        offeredAt: null,
        startedAt: null,
        completedAt: null,
      }
    );
  }

  startEnrollment(): Enrollment {
    const s = this.requireParticipant();
    return this.mutate((db) => {
      const e = db.enrollments.find((x) => x.participantId === s.participantId);
      if (!e || e.status === "not_applicable") {
        throw new Error("Enrollment has not been offered for this pathway.");
      }
      e.status = "started";
      e.startedAt = new Date().toISOString();
      this.audit(db, "participant", "enrollment_started", s.participantId, "Prevention program enrollment started.");
      return e;
    });
  }

  declineEnrollment(): Enrollment {
    const s = this.requireParticipant();
    return this.mutate((db) => {
      const e = db.enrollments.find((x) => x.participantId === s.participantId);
      if (!e || e.status === "not_applicable") {
        throw new Error("Enrollment has not been offered for this pathway.");
      }
      e.status = "declined";
      this.audit(db, "participant", "enrollment_declined", s.participantId, "Enrollment declined by participant.");
      return e;
    });
  }

  addCheckin(
    rawText: string,
    analysis: CheckinAnalysis,
    aiSource: "mock" | "ollama",
  ): CheckIn {
    const s = this.requireParticipant();
    return this.mutate((db) => {
      const ci: CheckIn = {
        id: this.newId("ci"),
        participantId: s.participantId,
        date: new Date().toISOString(),
        rawText,
        analysis,
        confirmed: true, // stored only after the participant confirms/corrects
        aiSource,
      };
      db.checkins.push(ci);
      if (analysis.safetyEscalation) {
        db.tasks.push({
          id: this.newId("t"),
          participantId: s.participantId,
          title: "Check-in flagged for review",
          detail:
            "A daily check-in mentioned symptoms that may need attention. Reach out to the participant. This is not a diagnosis.",
          priority: "high",
          status: "open",
          createdAt: new Date().toISOString(),
          dueAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          resolvedAt: null,
        });
      }
      this.audit(db, "participant", "checkin_recorded", s.participantId, `Confirmed check-in stored (source: ${aiSource}).`);
      return ci;
    });
  }

  // ---- shared, scoped by role ----

  listCheckins(participantId?: string): CheckIn[] {
    const s = this.requireSession();
    const target =
      s.role === "participant" ? s.participantId : participantId ?? null;
    if (s.role === "participant" && participantId && participantId !== s.participantId) {
      throw new Error("Not authorized: participants can only read their own check-ins.");
    }
    const all = this.readDb().checkins;
    return target ? all.filter((c) => c.participantId === target) : all;
  }

  listMessages(participantId?: string): Message[] {
    const s = this.requireSession();
    if (s.role === "participant") {
      if (participantId && participantId !== s.participantId) {
        throw new Error("Not authorized: participants can only read their own messages.");
      }
      return this.readDb().messages.filter(
        (m) => m.participantId === s.participantId,
      );
    }
    const all = this.readDb().messages;
    return participantId
      ? all.filter((m) => m.participantId === participantId)
      : all;
  }

  sendMessage(body: string, participantId?: string): Message {
    const s = this.requireSession();
    const target = s.role === "participant" ? s.participantId : participantId;
    if (!target) throw new Error("A participant must be specified.");
    if (s.role === "participant" && participantId && participantId !== s.participantId) {
      throw new Error("Not authorized: participants can only message their own navigator.");
    }
    return this.mutate((db) => {
      const msg: Message = {
        id: this.newId("m"),
        participantId: target,
        from: s.role,
        body,
        sentAt: new Date().toISOString(),
      };
      db.messages.push(msg);
      return msg;
    });
  }

  // ---- navigator ----

  listParticipants(): Participant[] {
    this.requireNavigator();
    return this.readDb().participants;
  }

  getParticipantDetail(participantId: string): ParticipantDetail {
    this.requireNavigator();
    const db = this.readDb();
    const participant = db.participants.find((p) => p.id === participantId);
    if (!participant) throw new Error("Participant not found.");
    return {
      participant,
      result:
        db.results.find((r) => r.participantId === participantId) ?? null,
      appointment:
        db.appointments.filter((a) => a.participantId === participantId).at(-1) ??
        null,
      enrollment: db.enrollments.find(
        (e) => e.participantId === participantId,
      ) ?? {
        participantId,
        status: "not_applicable",
        offeredAt: null,
        startedAt: null,
        completedAt: null,
      },
      educationProgress: db.educationProgress.filter(
        (e) => e.participantId === participantId,
      ),
      checkins: db.checkins.filter((c) => c.participantId === participantId),
      messages: db.messages.filter((m) => m.participantId === participantId),
      tasks: db.tasks.filter((t) => t.participantId === participantId),
      audit: db.audit.filter((a) => a.participantId === participantId),
    };
  }

  enterAndReleaseResult(participantId: string, a1c: number): A1cResult {
    this.requireNavigator();
    // The deterministic engine is the only thing that sets the pathway.
    const pathway = assignPathway(a1c);
    return this.mutate((db) => {
      if (!db.participants.some((p) => p.id === participantId)) {
        throw new Error("Participant not found.");
      }
      // Replace any prior result for this synthetic participant.
      db.results = db.results.filter((r) => r.participantId !== participantId);
      const now = new Date().toISOString();
      const result: A1cResult = {
        id: this.newId("r"),
        participantId,
        a1c,
        collectedDate: now,
        status: "released",
        releasedAt: now,
        pathway,
        enteredBy: "navigator",
        viewedAt: null,
      };
      db.results.push(result);

      const enrollment = db.enrollments.find(
        (e) => e.participantId === participantId,
      );
      if (pathway === "PREDIABETES_NAVIGATION") {
        if (enrollment) {
          if (enrollment.status === "not_applicable") {
            enrollment.status = "offered";
            enrollment.offeredAt = now;
          }
        } else {
          db.enrollments.push({
            participantId,
            status: "offered",
            offeredAt: now,
            startedAt: null,
            completedAt: null,
          });
        }
      }
      if (pathway === "CLINICAL_REFERRAL") {
        db.tasks.push({
          id: this.newId("t"),
          participantId,
          title: "Arrange clinical follow-up",
          detail:
            "Screening A1C in the clinical-referral range. Recommend clinical follow-up. Do not diagnose.",
          priority: "high",
          status: "open",
          createdAt: now,
          dueAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
          resolvedAt: null,
        });
      }
      this.audit(db, "navigator", "result_released", participantId, `Result entered and released; pathway ${pathway} computed by deterministic engine.`);
      const appt = db.appointments
        .filter((a) => a.participantId === participantId)
        .at(-1);
      if (appt) appt.status = "sample_collected";
      return result;
    });
  }

  listTasks(): NavigatorTask[] {
    this.requireNavigator();
    return this.readDb().tasks;
  }

  resolveTask(taskId: string): NavigatorTask {
    this.requireNavigator();
    return this.mutate((db) => {
      const t = db.tasks.find((x) => x.id === taskId);
      if (!t) throw new Error("Task not found.");
      t.status = "resolved";
      t.resolvedAt = new Date().toISOString();
      this.audit(db, "navigator", "task_resolved", t.participantId, t.title);
      return t;
    });
  }

  getDb(): Db {
    this.requireNavigator();
    return this.readDb();
  }

  // ---- demo tooling ----

  demoAdvanceJourney(participantId: string): void {
    // Demo-only shortcut, clearly labeled in the UI. It reuses the same
    // deterministic engine; it is not a participant capability.
    this.mutate((db) => {
      const appt = db.appointments
        .filter((a) => a.participantId === participantId)
        .at(-1);
      const released = db.results.find(
        (r) => r.participantId === participantId && r.status === "released",
      );
      if (appt && appt.status === "scheduled") {
        appt.status = "sample_collected";
        this.audit(db, "system", "demo_sample_collected", participantId, "Demo control: sample marked collected.");
        return;
      }
      if (!released) {
        const a1c = 6.1;
        const now = new Date().toISOString();
        db.results.push({
          id: this.newId("r"),
          participantId,
          a1c,
          collectedDate: now,
          status: "released",
          releasedAt: now,
          pathway: assignPathway(a1c),
          enteredBy: "navigator",
          viewedAt: null,
        });
        const enrollment = db.enrollments.find(
          (e) => e.participantId === participantId,
        );
        if (enrollment && enrollment.status === "not_applicable") {
          enrollment.status = "offered";
          enrollment.offeredAt = now;
        }
        this.audit(db, "system", "demo_result_released", participantId, "Demo control: synthetic result released.");
      }
    });
  }

  resetDemo(): void {
    this.storage.removeItem(DB_KEY);
    this.writeDb(buildSeedDb());
  }
}
