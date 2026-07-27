"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DONATION_CENTERS } from "@/providers/data/content";

export function QuickBookingWidget() {
  const router = useRouter();
  const [method, setMethod] = useState<"center" | "mobile">("mobile");
  const [selectedCenterId, setSelectedCenterId] = useState<string>(
    "center-mobile-home",
  );
  const [selectedSlot, setSelectedSlot] = useState<string>("");

  // Basic info gathered on front page
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  const displayedCenters = DONATION_CENTERS.filter((c) =>
    method === "mobile" ? c.type === "mobile" : c.type !== "mobile",
  );

  const activeCenter =
    displayedCenters.find((c) => c.id === selectedCenterId) ??
    displayedCenters[0];

  const handleProceedToSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCenter || !selectedSlot) return;

    // Save pending booking details in sessionStorage
    const pendingBooking = {
      centerId: activeCenter.id,
      centerName: activeCenter.name,
      slot: selectedSlot,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      method,
    };
    if (typeof window !== "undefined") {
      sessionStorage.setItem("c2c-pending-booking", JSON.stringify(pendingBooking));
    }

    // Redirect to Sign Up flow
    router.push(`/login?mode=signup&email=${encodeURIComponent(email)}&name=${encodeURIComponent(fullName)}`);
  };

  return (
    <Card className="border-teal-200 bg-gradient-to-br from-teal-50/70 via-white to-navy-50/50 p-6 shadow-md">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge tone="teal">Quick Blood Screening Booking</Badge>

          <h2 className="mt-2 text-xl font-bold text-navy-900">
            Book Your A1C Blood Checkup
          </h2>
          <p className="text-xs text-navy-600">
            Select your preferred method & enter basic info to get started.
          </p>
        </div>
      </div>

      <div className="mt-4 flex rounded-xl bg-navy-100/80 p-1">
        <button
          type="button"
          onClick={() => {
            setMethod("mobile");
            setSelectedCenterId("center-mobile-home");
            setSelectedSlot("");
          }}
          className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all ${
            method === "mobile"
              ? "bg-teal-700 text-white shadow"
              : "text-navy-700 hover:text-navy-900"
          }`}
        >
          🏡 Way 1: At-Home Blood Checkup
        </button>
        <button
          type="button"
          onClick={() => {
            setMethod("center");
            setSelectedCenterId("center-meridian");
            setSelectedSlot("");
          }}
          className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all ${
            method === "center"
              ? "bg-navy-800 text-white shadow"
              : "text-navy-700 hover:text-navy-900"
          }`}
        >
          🏥 Way 2: Center Visit
        </button>
      </div>

      <form onSubmit={handleProceedToSignUp} className="mt-4 space-y-3">
        {method === "mobile" ? (
          <div className="rounded-lg bg-teal-100/50 p-3 text-xs text-teal-900">
            <p className="font-semibold">🏡 Mobile Phlebotomist Service</p>
            <p className="mt-0.5 text-teal-800">
              A certified phlebotomist visits your home or work address for a quick A1C blood draw.
            </p>
          </div>
        ) : (
          <div>
            <label className="block text-xs font-semibold text-navy-800">
              Select Center Location:
            </label>
            <select
              value={activeCenter?.id ?? ""}
              onChange={(e) => {
                setSelectedCenterId(e.target.value);
                setSelectedSlot("");
              }}
              className="mt-1 w-full rounded-lg border border-navy-200 bg-white p-2 text-xs font-medium text-navy-800 focus:border-teal-500 focus:outline-none"
            >
              {displayedCenters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.distanceMiles} mi away)
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-navy-800">
            Select Appointment Slot:
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {activeCenter?.slots.map((slot) => {
              const selected = selectedSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                    selected
                      ? "border-teal-600 bg-teal-600 text-white shadow-sm"
                      : "border-navy-200 bg-white text-navy-700 hover:bg-navy-50"
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <div>
            <label className="block text-xs font-semibold text-navy-800">
              Your Full Name:
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Blair Miller"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-navy-200 p-2 text-xs font-medium text-navy-900 focus:border-teal-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-800">
              Email Address:
            </label>
            <input
              type="email"
              required
              placeholder="e.g. blair@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-navy-200 p-2 text-xs font-medium text-navy-900 focus:border-teal-500 focus:outline-none"
            />
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          className="mt-2 w-full bg-teal-600 hover:bg-teal-700"
          disabled={!selectedSlot || !fullName || !email}
        >
          Proceed to Sign Up & Book →
        </Button>
      </form>
    </Card>
  );
}
