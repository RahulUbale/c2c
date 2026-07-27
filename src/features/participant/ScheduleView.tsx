"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { DONATION_CENTERS } from "@/providers/data/content";
import { fmtDateTime } from "@/lib/format";
import { useStore } from "@/lib/store";

export function ScheduleView() {
  const { store } = useStore();
  const appointment = store.getOwnAppointment();
  const [bookingMethod, setBookingMethod] = useState<"center" | "mobile">("center");
  const [selected, setSelected] = useState<{ centerId: string; slot: string } | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  if (appointment) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold text-navy-900">Your appointment</h1>
        <Card>
          <CardTitle>{appointment.centerName}</CardTitle>
          <p className="mt-1 text-sm text-navy-600">
            {appointment.slot.includes("T")
              ? fmtDateTime(appointment.slot)
              : appointment.slot}
          </p>
          <div className="mt-2 flex gap-2">
            <Badge tone={appointment.status === "scheduled" ? "navy" : "teal"}>
              {appointment.status === "scheduled"
                ? "Scheduled"
                : "Sample collected"}
            </Badge>
            {appointment.centerId === "center-mobile-home" && (
              <Badge tone="teal">At-Home Phlebotomist Visit</Badge>
            )}
          </div>
          {confirmed && (
            <p role="status" className="mt-3 text-sm font-medium text-teal-700">
              You&apos;re booked! We&apos;ll take it from here.
            </p>
          )}
        </Card>
        <p className="text-xs text-navy-400">
          Demo centers and mobile services are synthetic for this prototype.
        </p>
      </div>
    );
  }

  const centersToDisplay = DONATION_CENTERS.filter((c) =>
    bookingMethod === "mobile" ? c.type === "mobile" : c.type !== "mobile",
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-navy-900">
          Book your A1C blood checkup
        </h1>
        <p className="text-sm text-navy-500">
          Select your preferred blood screening method below.
        </p>
      </div>

      <div className="flex rounded-xl bg-navy-100/70 p-1">
        <button
          type="button"
          onClick={() => {
            setBookingMethod("center");
            setSelected(null);
          }}
          className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-all ${
            bookingMethod === "center"
              ? "bg-white text-navy-900 shadow-sm"
              : "text-navy-600 hover:text-navy-900"
          }`}
        >
          🏥 Donation Center Visit
        </button>
        <button
          type="button"
          onClick={() => {
            setBookingMethod("mobile");
            setSelected(null);
          }}
          className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-all ${
            bookingMethod === "mobile"
              ? "bg-teal-700 text-white shadow-sm"
              : "text-navy-600 hover:text-navy-900"
          }`}
        >
          🏡 At-Home Blood Checkup
        </button>
      </div>

      {bookingMethod === "mobile" && (
        <Card className="border-teal-200 bg-teal-50/50 p-4">
          <p className="text-xs font-semibold text-teal-800 uppercase tracking-wide">
            Convenient At-Home Option
          </p>
          <p className="mt-1 text-sm text-navy-700">
            A certified mobile phlebotomist visits your home or workplace to take a quick blood sample for your A1C screening — no travel needed.
          </p>
        </Card>
      )}

      {centersToDisplay.map((center) => (
        <Card key={center.id}>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>{center.name}</CardTitle>
                {center.type === "mobile" && <Badge tone="teal">Mobile Visit</Badge>}
              </div>
              <p className="mt-0.5 text-xs text-navy-500">{center.address}</p>
              <p className="text-xs text-navy-500">
                {center.hours} {center.distanceMiles > 0 ? `· ${center.distanceMiles} mi away` : ""}
              </p>
            </div>
          </div>
          <fieldset className="mt-3">
            <legend className="sr-only">
              Available times for {center.name}
            </legend>
            <div className="flex flex-wrap gap-2">
              {center.slots.map((slot) => {
                const active =
                  selected?.centerId === center.id && selected.slot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelected({ centerId: center.id, slot })}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                      active
                        ? "border-teal-600 bg-teal-600 text-white"
                        : "border-navy-200 bg-white text-navy-700 hover:bg-navy-50"
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </Card>
      ))}

      <Button
        size="lg"
        className="w-full"
        disabled={!selected}
        onClick={() => {
          if (!selected) return;
          store.scheduleAppointment(selected.centerId, selected.slot);
          setConfirmed(true);
        }}
      >
        Confirm {bookingMethod === "mobile" ? "At-Home" : "Center"} appointment
      </Button>
    </div>
  );
}
