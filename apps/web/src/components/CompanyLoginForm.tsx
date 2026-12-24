import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import type { CompanyLoginLink } from "../data/company-login-links";
import api from "../lib/api";
import { useAuthStore } from "../stores/auth-store";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(12, "Password must be at least 12 characters"),
  rememberMe: z.boolean()
});

type LoginValues = z.infer<typeof loginSchema>;

export function CompanyLoginForm({ company }: { company: CompanyLoginLink }) {
  const isIciciBank = company.slug === "icici-bank";
  const isBlinkit = company.slug === "blinkit";
  const isXpressBees = company.slug === "xpressbees";
  const isRelianceRetail = company.slug === "reliance-retail";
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
      const { data } = await api.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
        rememberMe,
        companySlug: company.slug
      });
      setUser(data.user);
      navigate(data.mustChangePassword ? "/change-password" : location.state?.from ?? "/", { replace: true });
    } catch {
      setServerError("Sign-in failed. Check your credentials and company access, then try again.");
    }
  });

  return (
    <>
      <p className="branded-login__form-eyebrow">
        {isIciciBank
          ? "Welcome to your workspace"
          : isBlinkit || isXpressBees
            ? "Workspace access"
            : isRelianceRetail
              ? "Retail workspace access"
            : "Welcome back"}
      </p>
      <h2 className="branded-login__form-title">
        {isBlinkit ? "Blinkit workspace sign-in" : `Sign in to ${company.name}`}
      </h2>
      <p className="branded-login__form-description">
        {isXpressBees || isRelianceRetail
          ? "Enter your registered work email and password to access your workspace."
          : "Use the work email and password registered for this employee workspace."}
      </p>

      <form onSubmit={onSubmit} className="branded-login__form" noValidate aria-busy={isSubmitting}>
        <div className="branded-login__field">
          <label htmlFor="company-login-email">Work email</label>
          <input
            id="company-login-email"
            type="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="you@company.com"
            {...register("email")}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "company-login-email-error" : undefined}
          />
          {errors.email && <p id="company-login-email-error" className="branded-login__field-error">{errors.email.message}</p>}
        </div>

        <div className="branded-login__field">
          <label htmlFor="company-login-password">Password</label>
          <div className="branded-login__password-wrap">
            <input
              id="company-login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              {...register("password")}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "company-login-password-error" : undefined}
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="branded-login__visibility"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p id="company-login-password-error" className="branded-login__field-error">{errors.password.message}</p>}
        </div>

        <div className="branded-login__form-options">
          <label className="branded-login__remember">
            <input type="checkbox" {...register("rememberMe")} />
            Keep me signed in
          </label>
          <Link to="/forgot-password" className="branded-login__forgot">Forgot password?</Link>
        </div>

        {serverError && <p role="alert" className="branded-login__error">{serverError}</p>}

        <button type="submit" disabled={isSubmitting} className="branded-login__submit">
          <span>{isSubmitting ? "Signing in…" : "Sign in"}</span>
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </form>

      <p className="branded-login__privacy">
        <span className="branded-login__privacy-dot" aria-hidden="true" />
        {isIciciBank
          ? "Sign in with your company credentials to continue."
          : isBlinkit
            ? "Use your registered workspace credentials."
            : isXpressBees
              ? "Sign in with your registered work account."
              : isRelianceRetail
                ? "Sign in with your registered work account."
            : "Your password is verified by the ERP authentication service."}
      </p>
    </>
  );
}
