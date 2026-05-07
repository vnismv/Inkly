"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        router.replace("/dashboard");
      }
    };

    checkSession();
  }, [router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const authAction =
      mode === "login"
        ? supabase.auth.signInWithPassword({ email, password })
        : supabase.auth.signUp({ email, password });

    const { error: authError } = await authAction;

    if (authError) {
      setError(authError.message);
      toast.error(authError.message);
      setLoading(false);
      return;
    }

    if (mode === "signup") {
      const successMessage = "Account created. Check your inbox if confirmation is enabled.";
      setMessage(successMessage);
      toast.success(successMessage);
    } else {
      toast.success("Welcome back to Inkly.");
      router.replace("/dashboard");
    }

    setLoading(false);
  };

  return (
    <main className="inkly-radial-bg flex min-h-screen items-center justify-center px-4">
      <section className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#141414]/80 p-8 shadow-2xl shadow-black/40 backdrop-blur-xl">
        <div className="mb-2 flex items-center justify-center gap-2">
          <Sparkles className="h-5 w-5 text-[#A855F7]" />
          <h1 className="text-3xl font-bold tracking-tight text-[#FAFAFA] drop-shadow-[0_0_12px_rgba(168,85,247,0.45)]">
            Inkly
          </h1>
        </div>
        <p className="mt-2 text-center text-sm text-zinc-400">Notes that think with you</p>

        <div className="mt-8 grid grid-cols-2 rounded-xl border border-zinc-800 bg-[#0A0A0A]/60 p-1 text-sm">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`rounded-lg px-3 py-2 transition-all duration-300 ${
              mode === "login"
                ? "bg-[#A855F7] text-white shadow-[0_0_20px_rgba(168,85,247,0.3)]"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`rounded-lg px-3 py-2 transition-all duration-300 ${
              mode === "signup"
                ? "bg-[#A855F7] text-white shadow-[0_0_20px_rgba(168,85,247,0.3)]"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm text-zinc-300">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-xl border border-zinc-800 bg-[#0A0A0A]/90 px-4 py-2.5 text-sm text-[#FAFAFA] outline-none transition-all duration-300 focus:border-[#A855F7] focus:ring-2 focus:ring-[#A855F7]/40"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="text-sm text-zinc-300">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full rounded-xl border border-zinc-800 bg-[#0A0A0A]/90 px-4 py-2.5 text-sm text-[#FAFAFA] outline-none transition-all duration-300 focus:border-[#A855F7] focus:ring-2 focus:ring-[#A855F7]/40"
            />
          </div>

          {message ? <p className="text-sm text-[#10B981]">{message}</p> : null}
          {error ? <p className="text-sm text-[#EF4444]">{error}</p> : null}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#A855F7] px-4 py-2.5 text-sm font-medium text-white transition-all duration-300 hover:bg-[#C084FC] hover:shadow-[0_0_20px_rgba(168,85,247,0.3)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create account"}
          </button>
        </form>
      </section>
    </main>
  );
}
