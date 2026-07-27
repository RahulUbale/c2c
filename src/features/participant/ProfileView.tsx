"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge, PathwayBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Checkbox, Field, Input, Select } from "@/components/ui/Input";
import type { ContactMethod } from "@/core/types";
import { DONATION_CENTERS } from "@/providers/data/content";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { useStore } from "@/lib/store";

export function ProfileView() {
  const { store } = useStore();
  const participant = store.getOwnParticipant();
  const result = store.getOwnResult();
  const appointment = store.getOwnAppointment();

  // Account profile state
  const [name, setName] = useState(participant.name || participant.preferredName);
  const [preferredName, setPreferredName] = useState(participant.preferredName);
  const [email, setEmail] = useState(participant.email);
  const [password, setPassword] = useState(participant.password || "••••••••");
  const [language, setLanguage] = useState(participant.language);
  const [contactMethod, setContactMethod] = useState<ContactMethod>(
    participant.contactMethod,
  );
  const [notifications, setNotifications] = useState(
    participant.notificationsEnabled,
  );
  const [accessibility, setAccessibility] = useState(
    participant.accessibilityPreference,
  );
  const [saved, setSaved] = useState(false);

  // Direct In-Profile Appointment Booking State
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingMethod, setBookingMethod] = useState<"center" | "mobile">("mobile");
  const [selectedCenterId, setSelectedCenterId] = useState<string>("center-mobile-home");
  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const displayedCenters = DONATION_CENTERS.filter((c) =>
    bookingMethod === "mobile" ? c.type === "mobile" : c.type !== "mobile",
  );
  const activeCenter =
    displayedCenters.find((c) => c.id === selectedCenterId) ??
    displayedCenters[0];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    store.updateOwnProfile({
      name,
      preferredName,
      email,
      password: password.startsWith("•••") ? undefined : password,
      language,
      contactMethod,
      notificationsEnabled: notifications,
      accessibilityPreference: accessibility,
    });
    setSaved(true);
  };

  const handleConfirmAppointment = () => {
    if (!activeCenter || !selectedSlot) return;
    store.scheduleAppointment(activeCenter.id, selectedSlot);
    setBookingSuccess(true);
    setTimeout(() => {
      setShowBookingModal(false);
      setBookingSuccess(false);
    }, 1500);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-navy-900">Your profile</h1>
        <p className="text-xs text-navy-500">
          Manage your personal account credentials, preferences, and blood checkup appointments.
        </p>
      </div>

      {/* Appointment & Re-Booking Card */}
      <Card className="border-teal-200 bg-gradient-to-br from-teal-50/60 to-white">
        <div className="flex items-start justify-between">
          <div>
            <Badge tone="teal">Screening Appointments</Badge>
            <CardTitle className="mt-1 text-base">Blood Checkup Appointment</CardTitle>
          </div>
          <Button
            size="sm"
            className="bg-teal-700 hover:bg-teal-800"
            onClick={() => setShowBookingModal(!showBookingModal)}
          >
            {appointment ? "📅 Re-book Checkup" : "📅 Book Appointment"}
          </Button>
        </div>

        {appointment ? (
          <div className="mt-3 rounded-lg border border-teal-200 bg-white p-3 text-xs">
            <p className="font-bold text-navy-900">{appointment.centerName}</p>
            <p className="mt-0.5 text-navy-600">
              🕒 {appointment.slot.includes("T") ? fmtDateTime(appointment.slot) : appointment.slot}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <Badge tone={appointment.status === "scheduled" ? "navy" : "teal"}>
                {appointment.status === "scheduled" ? "Scheduled" : "Sample Collected"}
              </Badge>
              {appointment.centerId === "center-mobile-home" && (
                <Badge tone="teal">At-Home Phlebotomist Visit</Badge>
              )}
            </div>
          </div>
        ) : (
          <p className="mt-2 text-xs text-navy-600">
            No blood checkup appointment scheduled currently. Book your A1C screening draw anytime.
          </p>
        )}

        {/* Inline Booking Form / Modal in Profile */}
        {showBookingModal && (
          <div className="mt-4 rounded-xl border border-teal-300 bg-white p-4 text-xs shadow-sm">
            <h3 className="font-bold text-navy-900">Book A1C Blood Checkup</h3>

            <div className="mt-2 flex rounded-lg bg-navy-100/80 p-1">
              <button
                type="button"
                onClick={() => {
                  setBookingMethod("mobile");
                  setSelectedCenterId("center-mobile-home");
                  setSelectedSlot("");
                }}
                className={`flex-1 rounded-md py-1.5 font-bold transition-all ${
                  bookingMethod === "mobile"
                    ? "bg-teal-700 text-white"
                    : "text-navy-700 hover:text-navy-900"
                }`}
              >
                🏡 At-Home Visit
              </button>
              <button
                type="button"
                onClick={() => {
                  setBookingMethod("center");
                  setSelectedCenterId("center-meridian");
                  setSelectedSlot("");
                }}
                className={`flex-1 rounded-md py-1.5 font-bold transition-all ${
                  bookingMethod === "center"
                    ? "bg-navy-800 text-white"
                    : "text-navy-700 hover:text-navy-900"
                }`}
              >
                🏥 Donation Center
              </button>
            </div>

            {bookingMethod === "center" && (
              <div className="mt-3">
                <label className="font-semibold text-navy-800">Select Center:</label>
                <select
                  value={activeCenter?.id ?? ""}
                  onChange={(e) => {
                    setSelectedCenterId(e.target.value);
                    setSelectedSlot("");
                  }}
                  className="mt-1 w-full rounded-md border border-navy-200 p-2 text-xs"
                >
                  {displayedCenters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.distanceMiles} mi)
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="mt-3">
              <label className="font-semibold text-navy-800">Select Time Slot:</label>
              <div className="mt-1 flex flex-wrap gap-2">
                {activeCenter?.slots.map((slot) => {
                  const isSel = selectedSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`rounded-md border px-2.5 py-1 font-medium transition-all ${
                        isSel
                          ? "border-teal-600 bg-teal-600 text-white"
                          : "border-navy-200 bg-white text-navy-700 hover:bg-navy-50"
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            {bookingSuccess ? (
              <p className="mt-3 font-bold text-teal-700">✓ Appointment Booked Successfully!</p>
            ) : (
              <div className="mt-3 flex gap-2">
                <Button
                  size="sm"
                  className="bg-teal-600 hover:bg-teal-700"
                  disabled={!selectedSlot}
                  onClick={handleConfirmAppointment}
                >
                  Confirm Appointment
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setShowBookingModal(false)}
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Account & Profile Form */}
      <form onSubmit={handleSaveProfile}>
        <Card className="space-y-3">
          <CardTitle>Account Credentials & Information</CardTitle>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Full Name" htmlFor="p-fullname">
              <Input
                id="p-fullname"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSaved(false);
                }}
                required
              />
            </Field>

            <Field label="Preferred Display Name" htmlFor="p-name">
              <Input
                id="p-name"
                value={preferredName}
                onChange={(e) => {
                  setPreferredName(e.target.value);
                  setSaved(false);
                }}
                required
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Email Address" htmlFor="p-email">
              <Input
                id="p-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSaved(false);
                }}
                required
              />
            </Field>

            <Field label="Account Password" htmlFor="p-pass">
              <Input
                id="p-pass"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setSaved(false);
                }}
                placeholder="Enter new password"
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Language" htmlFor="p-lang">
              <Select
                id="p-lang"
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value);
                  setSaved(false);
                }}
              >
                <option>English</option>
                <option>Spanish</option>
                <option>Vietnamese</option>
              </Select>
            </Field>

            <Field label="Preferred Contact Method" htmlFor="p-contact">
              <Select
                id="p-contact"
                value={contactMethod}
                onChange={(e) => {
                  setContactMethod(e.target.value as ContactMethod);
                  setSaved(false);
                }}
              >
                <option value="email">Email</option>
                <option value="sms">Text message</option>
                <option value="phone">Phone call</option>
              </Select>
            </Field>
          </div>

          <Field label="Accessibility preference" htmlFor="p-access">
            <Select
              id="p-access"
              value={accessibility}
              onChange={(e) => {
                setAccessibility(e.target.value);
                setSaved(false);
              }}
            >
              <option>None</option>
              <option>Larger text</option>
              <option>Reduced motion</option>
              <option>Screen reader optimized</option>
            </Select>
          </Field>

          <Checkbox
            id="p-notif"
            label="Reminders and daily check-in notifications enabled"
            checked={notifications}
            onChange={(e) => {
              setNotifications(e.target.checked);
              setSaved(false);
            }}
          />

          <Button type="submit">Save Changes</Button>
          {saved && (
            <p role="status" className="text-sm font-medium text-teal-700">
              ✓ Profile information saved successfully.
            </p>
          )}
        </Card>
      </form>

      {/* Program Metadata (Read-Only) */}
      <Card>
        <CardTitle>Managed by the Program (Read-Only)</CardTitle>
        <dl className="mt-2 space-y-2 text-sm">
          <div className="flex justify-between border-b border-navy-50 pb-1.5">
            <dt className="text-navy-500">Study ID</dt>
            <dd className="font-semibold text-navy-800">{participant.studyId}</dd>
          </div>
          <div className="flex justify-between border-b border-navy-50 pb-1.5">
            <dt className="text-navy-500">System Role</dt>
            <dd>
              <Badge tone="navy">Participant</Badge>
            </dd>
          </div>
          <div className="flex justify-between border-b border-navy-50 pb-1.5">
            <dt className="text-navy-500">Assigned Pathway</dt>
            <dd>
              {result ? <PathwayBadge pathway={result.pathway} /> : "Pending Screening"}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-navy-500">Research & Digital Consent</dt>
            <dd className="font-medium text-navy-800">
              {participant.consent.research
                ? `Given ${fmtDate(participant.consent.consentedAt)}`
                : "Not given"}
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-navy-400">
          Your result, pathway, and study ID are assigned deterministically — results
          are released only by your navigator.
        </p>
      </Card>
    </div>
  );
}
