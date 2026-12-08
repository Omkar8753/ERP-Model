import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, KeyRound } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useSearchParams } from "react-router-dom";
import { z } from "zod";
import api from "../lib/api";

const schema = z
  .object({
    newPassword: z.string().min(12, "Use at least 12 characters"),
    confirmPassword: z.string()
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match"
  });
type Values = z.infer<typeof schema>;

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const token = searchParams.get("token") ?? "";
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(async ({ newPassword }) => {
    setError("");
    try {
      await api.post("/auth/password-reset/confirm", { token, newPassword });
      setSubmitted(true);
    } catch {
      setError("This reset link is invalid or expired. Request a new link to continue.");
    }
  });

  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-5 dark:bg-slate-950">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-panel dark:border-slate-800 dark:bg-slate-900">
        <span className="mb-6 grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
          <KeyRound size={22} />
        </span>
        <p className="text-sm font-semibold text-brand-600 dark:text-brand-300">Account recovery</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Choose a new password</h1>
        {submitted ? (
          <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm leading-6 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
            Your password has been updated. Sign in with the new password.
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-6" noValidate>
            <label htmlFor="reset-password" className="mb-2 block text-sm font-medium">New password</label>
            <input id="reset-password" type="password" autoComplete="new-password" {...register("newPassword")} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 dark:border-slate-700 dark:bg-slate-950" />
            {errors.newPassword && <p className="mt-1.5 text-xs text-red-600">{errors.newPassword.message}</p>}
            <label htmlFor="reset-password-confirm" className="mb-2 mt-5 block text-sm font-medium">Confirm new password</label>
            <input id="reset-password-confirm" type="password" autoComplete="new-password" {...register("confirmPassword")} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 dark:border-slate-700 dark:bg-slate-950" />
            {errors.confirmPassword && <p className="mt-1.5 text-xs text-red-600">{errors.confirmPassword.message}</p>}
            {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
            <button disabled={isSubmitting || token.length < 32} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70">
              {isSubmitting ? "Updating..." : "Update password"}
              {!isSubmitting && <ArrowRight size={17} />}
            </button>
          </form>
        )}
        <Link to="/login" className="mt-6 inline-flex text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-300">
          Back to sign in
        </Link>
      </section>
    </main>
  );
}
