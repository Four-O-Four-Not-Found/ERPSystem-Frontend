import { useEffect } from "react";
import { Hammer, Sparkles } from "lucide-react";
import { Navigate, useNavigate, useSearchParams } from "react-router";
import { roleAllowedRoutes, roleDefaultRoute, useAuth } from "../auth";

function LoadingHammer() {
  return (
    <div className="relative flex h-32 w-32 items-center justify-center sm:h-40 sm:w-40">
      <div className="absolute h-24 w-24 rounded-full border border-emerald-200/60 bg-white/60 blur-sm sm:h-28 sm:w-28" />
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,_rgba(34,197,94,0.2),_transparent_60%)]" />
      <div className="absolute bottom-7 h-3 w-20 rounded-full bg-slate-900/15 blur-md sm:w-24" />

      <div className="absolute left-6 top-8 animate-[hammer-spark_1.5s_ease-in-out_infinite] text-amber-400">
        <Sparkles size={16} />
      </div>
      <div className="absolute right-7 top-11 animate-[hammer-spark_1.5s_ease-in-out_0.25s_infinite] text-red-400">
        <Sparkles size={14} />
      </div>

      <div className="relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
        <div className="absolute bottom-3 h-4 w-16 rounded-full bg-slate-700/80" />
        <div className="absolute bottom-8 h-12 w-3 rounded-full bg-[linear-gradient(180deg,#e7d3a5_0%,#b08959_100%)]" />
        <div className="absolute bottom-16 left-1/2 h-12 w-12 -translate-x-1/2 origin-[60%_80%] animate-[hammer-swing_1.5s_cubic-bezier(0.4,0,0.2,1)_infinite] rounded-2xl bg-[linear-gradient(145deg,#f8fafc_0%,#94a3b8_100%)] shadow-[0_10px_24px_rgba(15,23,42,0.18)]">
          <Hammer className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-slate-700" size={22} />
        </div>
      </div>
    </div>
  );
}

export function LoadingIndicator() {
  return (
    <div className="relative flex flex-col items-center animate-[loading-fade_500ms_ease-out]">
      <div className="absolute -left-10 top-2 h-24 w-24 rounded-full bg-emerald-200/40 blur-3xl sm:-left-12 sm:h-28 sm:w-28" />
      <div className="absolute -right-10 bottom-8 h-24 w-24 rounded-full bg-red-200/35 blur-3xl sm:-right-12 sm:h-28 sm:w-28" />
      <LoadingHammer />
      <div className="mt-3 text-xs font-semibold uppercase tracking-[0.24em] text-slate-600 animate-pulse sm:text-sm sm:tracking-[0.28em]">
        Loading
      </div>
      <div className="mt-3 h-1.5 w-24 overflow-hidden rounded-full bg-slate-300/70 sm:w-28">
        <div className="h-full w-1/2 animate-[loading-line_1.1s_ease-in-out_infinite] rounded-full bg-[linear-gradient(90deg,#166534_0%,#22c55e_50%,#dc2626_100%)]" />
      </div>
    </div>
  );
}

export default function LoadingScreen() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode");

  const isLogoutMode = mode === "logout";

  if (!isLogoutMode && (!isAuthenticated || !user)) {
    return <Navigate to="/login" replace />;
  }

  let safeTarget = "/";
  if (!isLogoutMode && user) {
    const allowedRoutes = roleAllowedRoutes[user.staff_type];
    const defaultTarget = roleDefaultRoute[user.staff_type];

    if (!allowedRoutes || !defaultTarget) {
      return <Navigate to="/login" replace />;
    }

    const requestedPath = searchParams.get("to") || defaultTarget;
    safeTarget = allowedRoutes.includes(requestedPath)
      ? requestedPath
      : defaultTarget;
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      if (isLogoutMode) {
        logout();
        navigate("/login", { replace: true });
      } else {
        navigate(safeTarget, { replace: true, state: { fromLoading: true } });
      }
    }, 1600);

    return () => window.clearTimeout(timeout);
  }, [navigate, safeTarget, isLogoutMode, logout]);

  return (
    <div className="flex min-h-screen items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(34,197,94,0.2),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(239,68,68,0.16),_transparent_26%),linear-gradient(135deg,_#f4fbf3_0%,_#fffaf6_100%)] px-4 sm:px-6">
      <LoadingIndicator />
    </div>
  );
}
