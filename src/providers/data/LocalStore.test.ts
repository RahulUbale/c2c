import { beforeEach, describe, expect, it } from "vitest";
import { LocalStore } from "./LocalStore";
import { DEMO_ACCOUNTS } from "./seed";

function participantStore(): LocalStore {
  const store = new LocalStore(window.localStorage);
  store.login(DEMO_ACCOUNTS.participant.email, DEMO_ACCOUNTS.participant.password);
  return store;
}

function navigatorStore(): LocalStore {
  const store = new LocalStore(window.localStorage);
  store.login(DEMO_ACCOUNTS.navigator.email, DEMO_ACCOUNTS.navigator.password);
  return store;
}

beforeEach(() => {
  window.localStorage.clear();
});

describe("authentication", () => {
  it("logs in the demo participant and navigator", () => {
    const store = new LocalStore(window.localStorage);
    expect(
      store.login(DEMO_ACCOUNTS.participant.email, DEMO_ACCOUNTS.participant.password),
    ).toMatchObject({ role: "participant", participantId: "p-b" });
    expect(
      store.login(DEMO_ACCOUNTS.navigator.email, DEMO_ACCOUNTS.navigator.password),
    ).toMatchObject({ role: "navigator", participantId: null });
  });

  it("rejects a wrong password", () => {
    const store = new LocalStore(window.localStorage);
    expect(store.login(DEMO_ACCOUNTS.participant.email, "wrong")).toBeNull();
    expect(store.getSession()).toBeNull();
  });

  it("rejects all data access without a session", () => {
    const store = new LocalStore(window.localStorage);
    expect(() => store.getOwnParticipant()).toThrow(/Not authorized/);
    expect(() => store.listParticipants()).toThrow(/Not authorized/);
  });
});

describe("participant authorization (enforced in the data layer)", () => {
  it("reads only their own record and released result", () => {
    const store = participantStore();
    expect(store.getOwnParticipant().id).toBe("p-b");
    expect(store.getOwnResult()?.a1c).toBe(6.1);
  });

  it("cannot enter or release results", () => {
    const store = participantStore();
    expect(() => store.enterAndReleaseResult("p-b", 5.0)).toThrow(
      /navigator session required/,
    );
  });

  it("cannot read other participants' check-ins or messages", () => {
    const store = participantStore();
    expect(() => store.listCheckins("p-c")).toThrow(/own check-ins/);
    expect(() => store.listMessages("p-c")).toThrow(/own messages/);
    expect(
      store.listCheckins().every((c) => c.participantId === "p-b"),
    ).toBe(true);
  });

  it("cannot access the cohort, tasks, or full snapshot", () => {
    const store = participantStore();
    expect(() => store.listParticipants()).toThrow(/navigator/);
    expect(() => store.listTasks()).toThrow(/navigator/);
    expect(() => store.getDb()).toThrow(/navigator/);
    expect(() => store.getParticipantDetail("p-c")).toThrow(/navigator/);
  });

  it("cannot change their own pathway or result via profile edits", () => {
    const store = participantStore();
    const before = store.getOwnResult();
    store.updateOwnProfile({
      preferredName: "New Name",
      // Fields outside the whitelist are ignored even if smuggled in.
      ...({ pathway: "FOUNDATIONAL_EDUCATION", a1c: 4.0, role: "navigator" } as object),
    });
    const after = store.getOwnResult();
    expect(after).toEqual(before);
    expect(store.getOwnParticipant().preferredName).toBe("New Name");
    expect(store.getSession()?.role).toBe("participant");
  });
});

describe("navigator workflow", () => {
  it("entering a clinical-range result computes the pathway and creates a high-priority task", () => {
    const store = navigatorStore();
    const result = store.enterAndReleaseResult("p-a", 6.9);
    expect(result.pathway).toBe("CLINICAL_REFERRAL");
    const task = store
      .listTasks()
      .find((t) => t.participantId === "p-a" && t.status === "open");
    expect(task?.priority).toBe("high");
  });

  it("entering a prediabetes-range result offers enrollment", () => {
    const store = navigatorStore();
    store.enterAndReleaseResult("p-c", 6.0);
    const detail = store.getParticipantDetail("p-c");
    expect(detail.result?.pathway).toBe("PREDIABETES_NAVIGATION");
    expect(detail.enrollment.status).toBe("offered");
  });

  it("rejects implausible A1C values", () => {
    const store = navigatorStore();
    expect(() => store.enterAndReleaseResult("p-a", 42)).toThrow(RangeError);
  });
});

describe("persistence and reset", () => {
  it("persists writes across store instances (same localStorage)", () => {
    const store = participantStore();
    store.updateOwnProfile({ preferredName: "Persisted" });
    const second = new LocalStore(window.localStorage);
    second.login(DEMO_ACCOUNTS.participant.email, DEMO_ACCOUNTS.participant.password);
    expect(second.getOwnParticipant().preferredName).toBe("Persisted");
  });

  it("resetDemo restores the deterministic seed", () => {
    const store = participantStore();
    store.updateOwnProfile({ preferredName: "Changed" });
    store.resetDemo();
    expect(store.getOwnParticipant().preferredName).toBe("Blair");
  });
});
