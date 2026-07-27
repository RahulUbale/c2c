"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Checkbox, Field, Input, Select } from "@/components/ui/Input";
import type { ContactMethod } from "@/core/types";
import { useStore } from "@/lib/store";

export function Onboarding() {
  const { store } = useStore();
  const router = useRouter();
  const participant = store.getOwnParticipant();

  const [preferredName, setPreferredName] = useState(participant.preferredName);
  const [language, setLanguage] = useState(participant.language);
  const [contactMethod, setContactMethod] = useState<ContactMethod>(
    participant.contactMethod,
  );
  const [notifications, setNotifications] = useState(true);
  const [accessibility, setAccessibility] = useState(
    participant.accessibilityPreference,
  );
  const [research, setResearch] = useState(false);
  const [comms, setComms] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!research) {
          setError(
            "Research consent is needed to take part in this prototype study.",
          );
          return;
        }
        store.completeOnboarding(
          {
            preferredName,
            language,
            contactMethod,
            notificationsEnabled: notifications,
            accessibilityPreference: accessibility,
          },
          { research, digitalComms: comms },
        );
        router.push("/participant");
      }}
    >
      <div>
        <h1 className="text-xl font-semibold text-navy-900">Welcome</h1>
        <p className="text-sm text-navy-500">
          Just preferences and consent — we deliberately don&apos;t ask for
          medical history, insurance, or anything we don&apos;t need. Health
          information enters this program only through your released screening
          result and your own daily check-ins.
        </p>
      </div>

      <Card className="space-y-3">
        <CardTitle>About you</CardTitle>
        <Field label="Preferred name" htmlFor="preferredName">
          <Input
            id="preferredName"
            value={preferredName}
            onChange={(e) => setPreferredName(e.target.value)}
            required
          />
        </Field>
        <Field label="Language" htmlFor="language">
          <Select
            id="language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            <option>English</option>
            <option>Spanish</option>
            <option>Vietnamese</option>
          </Select>
        </Field>
        <Field label="Preferred contact method" htmlFor="contact">
          <Select
            id="contact"
            value={contactMethod}
            onChange={(e) => setContactMethod(e.target.value as ContactMethod)}
          >
            <option value="email">Email</option>
            <option value="sms">Text message</option>
            <option value="phone">Phone call</option>
          </Select>
        </Field>
        <Field label="Accessibility preference" htmlFor="accessibility">
          <Select
            id="accessibility"
            value={accessibility}
            onChange={(e) => setAccessibility(e.target.value)}
          >
            <option>None</option>
            <option>Larger text</option>
            <option>Reduced motion</option>
            <option>Screen reader optimized</option>
          </Select>
        </Field>
        <Checkbox
          id="notifications"
          label="Send me gentle reminders for check-ins and follow-ups"
          checked={notifications}
          onChange={(e) => setNotifications(e.target.checked)}
        />
      </Card>

      <Card className="space-y-3">
        <CardTitle>Consent, in plain language</CardTitle>
        <p className="text-sm text-navy-600">
          This is a research prototype. If you consent, your de-identified
          program data (like pathway, check-in counts, and education progress —
          never your name or raw check-in text) may be used for prevention
          research. You can stop at any time, and saying no doesn&apos;t affect
          any care you receive.
        </p>
        <Checkbox
          id="research"
          label="I consent to take part in this research program (required)"
          checked={research}
          onChange={(e) => setResearch(e.target.checked)}
        />
        <Checkbox
          id="comms"
          label="I'm okay receiving digital messages from my navigator (optional)"
          checked={comms}
          onChange={(e) => setComms(e.target.checked)}
        />
        {error && (
          <p role="alert" className="text-sm text-amber-800">
            {error}
          </p>
        )}
      </Card>

      <Button type="submit" size="lg" className="w-full">
        Finish setup
      </Button>
    </form>
  );
}
