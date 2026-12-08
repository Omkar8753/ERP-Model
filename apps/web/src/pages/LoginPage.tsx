import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import api from "../lib/api";
import { useAuthStore } from "../stores/auth-store";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(12, "Password must be at least 12 characters"),
  rememberMe: z.boolean()
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const setUser = useAuthStore((state) => state.setUser);
  const navigate = useNavigate();
  const location = useLocation();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: false }
  });

  const onSubmit = handleSubmit(async ({ email, password, rememberMe }) => {
    setServerError("");
    try {
      const { data } = await api.post("/auth/login", { email, password, rememberMe });
      setUser(data.user);
      navigate(data.mustChangePassword ? "/change-password" : location.state?.from ?? "/", { replace: true });
    } catch {
      setServerError("Sign-in failed. Check your credentials or try again later.");
    }
  });

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_0.95fr] dark:bg-slate-950">
      <section className="relative hidden overflow-hidden bg-slate-950 px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div className="absolute -left-36 -top-32 h-[440px] w-[440px] rounded-full border border-white/10" />
        <div className="absolute -left-20 -top-16 h-[320px] w-[320px] rounded-full border border-white/10" />
        <div className="absolute -bottom-48 -right-32 h-[600px] w-[600px] rounded-full bg-brand-600/20 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500 font-bold">N</div>
          <span className="text-lg font-semibold tracking-tight">ERP System</span>
        </div>
        <div className="relative max-w-xl pb-8">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.22em] text-blue-300">One clear view</p>
          <h1 className="text-5xl font-semibold leading-[1.12] tracking-tight xl:text-6xl">
            Bring your business into focus.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">
            A connected workspace for teams, companies, and the work that moves them forward.
          </p>
          <div className="mt-12 flex items-center gap-3 text-sm text-slate-300">
            <ShieldCheck className="text-emerald-300" size={19} />
            Secure access with company-aware permissions
          </div>
        </div>
        <p className="relative text-xs text-slate-500">ERP System · Secure business workspace</p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-[420px]">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 font-bold text-white">E</div>
            <span className="font-semibold">ERP System</span>
          </div>
          <p className="text-sm font-semibold text-brand-600 dark:text-brand-300">Welcome back</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink dark:text-white">Sign in to your account</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Enter your credentials to continue to your workspace.</p>

          <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Work email</label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                placeholder="you@company.com"
                {...register("email")}
                aria-invalid={Boolean(errors.email)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email.message}</p>}
            </div>
            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  {...register("password")}
                  aria-invalid={Boolean(errors.password)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password.message}</p>}
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <input type="checkbox" {...register("rememberMe")} className="h-4 w-4 rounded border-slate-300 accent-brand-600" />
              Keep me signed in
            </label>
            {serverError && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
                {serverError}
              </p>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Signing in..." : "Sign in"}
              {!isSubmitting && <ArrowRight size={17} />}
            </button>
          </form>

          <p className="mt-7 text-center text-xs leading-5 text-slate-500">
            Need help accessing your account?{" "}
            <Link to="/forgot-password" className="font-medium text-brand-600 hover:text-brand-700 dark:text-brand-300">
              Reset your password
            </Link>
          </p>
          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck size={14} />
            Protected by secure, HTTP-only sessions
          </div>
        </div>
      </section>
    </main>
  );
}
