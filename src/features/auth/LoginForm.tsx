"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field, Input } from "@/components/ui/Input";
import { useStore } from "@/lib/store";

const DEMO_LOGINS = [
  {
    label: "Participant demo (Blair, A1C 6.1)",
    email: "participant@demo.connect2care.local",
  },
  {
    label: "Navigator demo",
    email: "navigator@demo.connect2care.local",
  },
];

export function LoginForm() {
  const { store } = useStore();
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialMode = searchParams.get("mode") === "signup" ? "signup" : "signin";
  const [mode, setMode] = useState<"signin" | "signup">(initialMode);

  // Sign In / Sign Up form states
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [password, setPassword] = useState("Demo123!");
  const [name, setName] = useState(searchParams.get("name") || "");
  const [preferredName, setPreferredName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [pendingBooking, setPendingBooking] = useState<{
    centerId: string;
    centerName: string;
    slot: string;
    fullName: string;
    email: string;
    method: "center" | "mobile";
  } | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const raw = sessionStorage.getItem("c2c-pending-booking");
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          setPendingBooking(parsed);
          if (parsed.email && !email) setEmail(parsed.email);
          if (parsed.fullName && !name) setName(parsed.fullName);
        } catch {
          // ignore
        }
      }
    }
  }, []);

  function handleSignIn(emailValue: string, passwordValue: string) {
    const session = store.login(emailValue, passwordValue);
    if (!session) {
      setError("Unknown demo account or wrong password.");
      return;
    }
    // Check if there was a pending appointment from quick booking
    if (pendingBooking && session.role === "participant") {
      try {
        store.scheduleAppointment(pendingBooking.centerId, pendingBooking.slot);
        sessionStorage.removeItem("c2c-pending-booking");
      } catch {
        // ignore
      }
    }
    router.push(session.role === "navigator" ? "/navigator" : "/participant");
  }

  function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password) {
      setError("Please fill in all required fields.");
      return;
    }

    // Register user account in data store
    const session = store.register({
      name: name.trim(),
      preferredName: preferredName.trim() || name.trim(),
      email: email.trim().toLowerCase(),
      password,
    });

    // Schedule pending appointment if booked from Front Page
    if (pendingBooking) {
      try {
        store.scheduleAppointment(pendingBooking.centerId, pendingBooking.slot);
        sessionStorage.removeItem("c2c-pending-booking");
      } catch {
        // ignore
      }
    }

    router.push("/participant");
  }

  return (
    <div className="mx-auto w-full max-w-md space-y-4">
      {pendingBooking && (
        <Card className="border-teal-300 bg-teal-50 p-3 text-xs text-teal-900 shadow-sm">
          <p className="font-bold">✨ Quick Booking Received!</p>
          <p className="mt-0.5 text-teal-800">
            {pendingBooking.method === "mobile" ? "🏡 At-Home Checkup" : "🏥 Center Visit"} at{" "}
            <span className="font-semibold">{pendingBooking.centerName}</span> ({pendingBooking.slot}). Complete account setup below to finalize your booking!
          </p>
        </Card>
      )}

      <Card>
        {/* Mode Switch Tabs */}
        <div className="flex border-b border-navy-100 pb-3">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
            }}
            className={`flex-1 py-1 text-center text-sm font-bold transition-all ${
              mode === "signin"
                ? "border-b-2 border-teal-600 text-teal-700"
                : "text-navy-400 hover:text-navy-700"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
            className={`flex-1 py-1 text-center text-sm font-bold transition-all ${
              mode === "signup"
                ? "border-b-2 border-teal-600 text-teal-700"
                : "text-navy-400 hover:text-navy-700"
            }`}
          >
            Sign Up (New User)
          </button>
        </div>

        {mode === "signin" ? (
          <div>
            <h1 className="mt-3 text-xl font-semibold text-navy-900">Sign in</h1>
            <p className="mt-1 text-xs text-navy-500">
              Enter your credentials to access your check-ins and screening results.
            </p>
            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                handleSignIn(email, password);
              }}
            >
              <Field label="Email" htmlFor="email">
                <Input
                  id="email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </Field>
              <Field label="Password" htmlFor="password">
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </Field>
              {error && (
                <p role="alert" className="text-sm text-amber-800">
                  {error}
                </p>
              )}
              <Button type="submit" className="w-full" size="lg">
                Sign In & Continue
              </Button>
            </form>
          </div>
        ) : (
          <div>
            <h1 className="mt-3 text-xl font-semibold text-navy-900">Create Account</h1>
            <p className="mt-1 text-xs text-navy-500">
              Sign up to manage your blood checkups, daily AI check-ins, and education.
            </p>
            <form className="mt-4 space-y-3" onSubmit={handleSignUp}>
              <Field label="Full Name" htmlFor="signup-name">
                <Input
                  id="signup-name"
                  type="text"
                  placeholder="e.g. Blair Miller"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </Field>
              <Field label="Preferred Name (Optional)" htmlFor="signup-pname">
                <Input
                  id="signup-pname"
                  type="text"
                  placeholder="e.g. Blair"
                  value={preferredName}
                  onChange={(e) => setPreferredName(e.target.value)}
                />
              </Field>
              <Field label="Email Address" htmlFor="signup-email">
                <Input
                  id="signup-email"
                  type="email"
                  placeholder="e.g. blair@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </Field>
              <Field label="Create Password" htmlFor="signup-password">
                <Input
                  id="signup-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </Field>
              {error && (
                <p role="alert" className="text-sm text-amber-800">
                  {error}
                </p>
              )}
              <Button type="submit" className="w-full bg-teal-600 hover:bg-teal-700" size="lg">
                Complete Sign Up & View Dashboard →
              </Button>
            </form>
          </div>
        )}
      </Card>

      <Card>
        <h2 className="text-sm font-semibold text-navy-800">Quick demo access</h2>
        <p className="mt-1 text-xs text-navy-500">
          One click signs you in with matching demo accounts.
        </p>
        <div className="mt-3 flex flex-col gap-2">
          {DEMO_LOGINS.map((d) => (
            <Button
              key={d.email}
              variant="secondary"
              onClick={() => handleSignIn(d.email, "Demo123!")}
            >
              {d.label}
            </Button>
          ))}
        </div>
      </Card>
    </div>
  );
}
