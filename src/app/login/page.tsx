import Link from "next/link";
import { LoginForm } from "@/features/auth/LoginForm";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <Link href="/" className="mb-6 text-lg font-bold text-navy-900">
        Connect2Care <span className="text-teal-600">Prevent</span>
      </Link>
      <LoginForm />
    </main>
  );
}
