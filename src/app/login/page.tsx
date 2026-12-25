"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { User, Lock, Eye, EyeOff, ShieldCheck, AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { loginAction } from "@/app/actions/auth";

export default function LoginPage() {
  const router = useRouter();
  const [name, setName] = useState("Arunalu Ruwanara");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const formData = new FormData();
    formData.append("name", name);
    formData.append("password", password);

    startTransition(async () => {
      const res = await loginAction(null, formData);
      if (res?.error) {
        setError(res.error);
      } else if (res?.success) {
        router.push("/");
        router.refresh();
      }
    });
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 text-slate-100 selection:bg-green-500 selection:text-black">
      {/* Background neon green ambient glows */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-green-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 right-10 h-96 w-96 rounded-full bg-emerald-600/10 blur-3xl" />

      <div className="relative w-full max-w-md">
        {/* Brand Card */}
        <div className="rounded-3xl border border-slate-800/80 bg-slate-900/80 p-8 shadow-2xl backdrop-blur-xl">
          {/* Logo & Header */}
          <div className="text-center">
            <div className="relative mx-auto mb-4 h-20 w-20 overflow-hidden rounded-2xl border-2 border-green-500/50 bg-black shadow-lg shadow-green-500/20">
              <Image
                src="/logo.jpg"
                alt="ARG Motors Logo"
                fill
                priority
                className="object-cover"
              />
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white">
              ARG <span className="text-green-500">|</span> spare parts
            </h1>
            <p className="mt-1 text-xs font-semibold tracking-wider text-green-400">
              BORN TO RIDE · SYSTEM ACCESS
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-300">
              <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Preset Name
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <User size={16} />
                </span>
                <input
                  required
                  type="text"
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Arunalu Ruwanara"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/70 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Preset Password
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Lock size={16} />
                </span>
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter preset password"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/70 py-2.5 pl-10 pr-11 text-sm text-white placeholder-slate-500 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-200"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Security Notice */}
            <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/50 p-3 text-[11px] text-slate-400">
              <ShieldCheck size={16} className="shrink-0 text-green-400" />
              <span>
                Session is secured with a <strong>24-hour token</strong>. After 24 hours, you will be prompted to log in again.
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isPending}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-3 text-sm font-bold text-white shadow-lg shadow-green-600/30 transition hover:bg-green-500 disabled:opacity-60"
            >
              {isPending ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Verifying credentials...
                </>
              ) : (
                <>
                  Sign in to System <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Quick preset hint helper */}
          <div className="mt-6 border-t border-slate-800/80 pt-4 text-center text-[11px] text-slate-400">
            <p>
              Preset User: <span className="font-mono text-slate-300 font-semibold">Arunalu Ruwanara</span>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-slate-500">
          ARG Motors Management · Authorized Access Only
        </p>
      </div>
    </div>
  );
}
