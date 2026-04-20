import { FormEvent, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router";
import {
  AlertTriangle,
  Eye,
  EyeOff,
  Hammer,
  Lock,
  Package,
  Shield,
  Wrench,
  User,
} from "lucide-react";
import { roleDefaultRoute, useAuth } from "../auth";
import { LoadingIndicator } from "./LoadingScreen";
import { companyLogoUrl } from "../../lib/companyBranding";

export default function LoginScreen() {
  const { isAuthenticated, login, user } = useAuth();
  const navigate = useNavigate();
  const [pageLoading, setPageLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setPageLoading(false);
    }, 1100);

    return () => window.clearTimeout(timeout);
  }, []);

  if (isAuthenticated) {
    return (
      <Navigate
        to={`/loading?to=${encodeURIComponent(roleDefaultRoute[user?.staff_type ?? "admin"])}`}
        replace
      />
    );
  }

  if (pageLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(34,197,94,0.2),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(239,68,68,0.16),_transparent_26%),linear-gradient(135deg,_#f4fbf3_0%,_#fffaf6_100%)] px-4 sm:px-6">
        <LoadingIndicator />
      </div>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    const result = await login({ username, password });
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMessage(result.message ?? "Unable to sign in.");
      return;
    }

    navigate(`/loading?to=${encodeURIComponent(roleDefaultRoute[result.role ?? "admin"])}`);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(22,163,74,0.24),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(220,38,38,0.2),_transparent_30%),linear-gradient(135deg,_#f5fff5_0%,_#fff6f2_55%,_#eefbf1_100%)] xl:h-screen xl:overflow-hidden">
      <div className="grid min-h-screen w-full xl:h-full xl:grid-cols-[1.24fr_0.76fr] xl:overflow-hidden">
        <section className="relative flex flex-col overflow-hidden bg-[linear-gradient(160deg,_rgba(20,83,45,0.98)_0%,_rgba(21,128,61,0.94)_34%,_rgba(127,29,29,0.96)_100%)] px-6 py-8 text-white sm:px-10 sm:py-10 lg:px-16 lg:py-16">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,_rgba(255,255,255,0.16),_transparent_28%),radial-gradient(circle_at_82%_18%,_rgba(255,255,255,0.12),_transparent_22%),linear-gradient(0deg,_rgba(17,24,39,0.2),_rgba(17,24,39,0.2))]" />
          <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(rgba(255,255,255,0.5)_1px,transparent_1px)] [background-size:22px_22px]" />
          <div className="relative mx-auto flex h-full w-full max-w-2xl flex-col pt-2 sm:pt-6">
            <div className="space-y-6">
              <div className="inline-flex w-fit max-w-full items-center gap-3 rounded-full border border-white/25 bg-white/10 px-4 py-2 backdrop-blur">
                <img
                  src={companyLogoUrl}
                  alt="Hardware ERP logo"
                  className="h-10 w-10 rounded-full border border-white/30 object-cover"
                />
                <div>
                  <p className="text-sm font-semibold tracking-[0.25em] text-white/80 uppercase">
                    FLOREMI ERP
                  </p>
                  <p className="text-xs text-white/70">
                    Hardware tools operations suite
                  </p>
                </div>
              </div>

              <div className="max-w-xl space-y-4">
                <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                  Control sales, stock, and suppliers from one hardware command center.
                </h1>
                <p className="max-w-lg text-sm text-white/80 sm:text-base lg:text-lg">
                  Built for tool counters, warehouse teams, and purchasing desks that
                  need fast access to orders, inventory, and finance snapshots.
                </p>
              </div>
            </div>

          </div>
        </section>

        <section className="flex items-center justify-center bg-[linear-gradient(180deg,rgba(255,255,255,0.9),rgba(248,250,252,0.96))] px-4 py-6 backdrop-blur sm:px-6 sm:py-8 lg:px-12 lg:py-12 xl:h-full">
          <div className="relative w-full max-w-sm overflow-hidden rounded-[2rem] border border-white/75 bg-[linear-gradient(180deg,rgba(255,255,255,0.7),rgba(255,255,255,0.42))] px-5 py-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:rounded-[2.25rem] sm:px-8 sm:py-7">
              <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#166534_0%,#22c55e_52%,#dc2626_100%)]" />
              <div className="absolute -right-8 top-14 h-28 w-28 rounded-full bg-emerald-200/35 blur-3xl" />
              <div className="absolute -left-10 bottom-10 h-24 w-24 rounded-full bg-red-200/30 blur-3xl" />
              <div className="relative mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                </div>
                <div className="h-8 w-20 rounded-full border border-slate-200/80 bg-white/45" />
              </div>

              <div className="relative mb-6 flex items-center gap-3 sm:mb-8 sm:gap-4">
                <img
                  src={companyLogoUrl}
                  alt="Hardware ERP logo"
                  className="h-14 w-14 rounded-2xl border border-emerald-200 object-cover shadow-sm sm:h-16 sm:w-16"
                />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-600 sm:text-sm">
                    Secure Access
                  </p>
                  <h2 className="text-2xl font-semibold text-slate-900 sm:text-3xl">
                    Sign in to FLOREMI
                  </h2>
                </div>
              </div>

              <div className="mb-5 grid grid-cols-4 gap-2 text-slate-400 sm:mb-6 sm:gap-3">
                {[Hammer, Wrench, Package, Shield].map((Icon, index) => (
                  <div
                    key={index}
                    className="flex h-10 items-center justify-center rounded-2xl border border-slate-200/80 bg-white/60 text-slate-500 shadow-sm backdrop-blur sm:h-11"
                  >
                    <Icon size={16} />
                  </div>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="relative space-y-4 sm:space-y-5">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">
                    Staff ID or Email
                  </span>
                  <div className="relative">
                    <User
                      size={18}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-emerald-700"
                    />
                    <input
                      type="text"
                      value={username}
                      disabled={isSubmitting}
                      onChange={(event) => {
                        setUsername(event.target.value);
                        setErrorMessage("");
                      }}
                      className="h-12 w-full rounded-2xl border border-slate-200/90 bg-white/70 pl-12 pr-4 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                      placeholder="Enter staff_id or email"
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">
                    Password
                  </span>
                  <div className="relative">
                    <Lock
                      size={18}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-red-600"
                    />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      disabled={isSubmitting}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        setErrorMessage("");
                      }}
                      className="h-12 w-full rounded-2xl border border-slate-200/90 bg-white/70 pl-12 pr-12 text-slate-900 outline-none transition focus:border-red-500 focus:ring-4 focus:ring-red-100"
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setShowPassword((value) => !value)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </label>

                {errorMessage ? (
                  <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-[linear-gradient(90deg,_#166534_0%,_#16a34a_48%,_#dc2626_100%)] px-4 font-semibold text-white shadow-lg shadow-emerald-900/20 transition hover:translate-y-[-1px] hover:shadow-xl disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70 disabled:shadow-none"
                >
                  {isSubmitting ? "Signing in..." : "Enter workspace"}
                </button>
              </form>
          </div>
        </section>
      </div>
    </div>
  );
}
