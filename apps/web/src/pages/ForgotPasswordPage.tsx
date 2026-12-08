import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, MailCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { z } from "zod";
import api from "../lib/api";

const schema = z.object({ email: z.string().email("Enter a valid email address") });
type Values = z.infer<typeof schema>;

export function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(async ({ email }) => {
    setError("");
    try {
      await api.post("/auth/password-reset/request", { email });
      setSubmitted(true);
    } catch {
      setError("Password recovery email is unavailable right now. Contact your system administrator.");
    }
  });

  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-5 dark:bg-slate-950">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-panel dark:border-slate-800 dark:bg-slate-900">
        <span className="mb-6 grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
          <MailCheck size={22} />
        </span>
        <p className="text-sm font-semibold text-brand-600 dark:text-brand-300">Account recovery</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Reset your password</h1>
        {submitted ? (
          <div role="status" className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm leading-6 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
            If an account exists for that email, a password reset link will be sent. Check your inbox.
          </div>
        ) : (
          <>
            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
              Enter your work email and we will send a time-limited reset link if an account is registered.
            </p>
            <form onSubmit={onSubmit} className="mt-7" noValidate>
              <label htmlFor="recovery-email" className="mb-2 block text-sm font-medium">Work email</label>
              <input
                id="recovery-email"
                type="email"
                autoComplete="email"
                {...register("email")}
                aria-invalid={Boolean(errors.email)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 dark:border-slate-700 dark:bg-slate-950"
              />
              {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email.message}</p>}
              {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
              <button disabled={isSubmitting} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-70">
                {isSubmitting ? "Sending..." : "Send reset link"}
                {!isSubmitting && <ArrowRight size={17} />}
              </button>
            </form>
          </>
        )}
        <Link to="/login" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-brand-600 dark:text-slate-300">
          <ArrowLeft size={16} /> Back to sign in
        </Link>
      </section>
    </main>
  );
}
