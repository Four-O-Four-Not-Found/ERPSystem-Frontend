import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router";
import { useAuth } from "../auth";
import ErrorScreen from "./ErrorScreen";
import { HammerNailLoading } from "./HammerNailLoading";

export function LoadingPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { logout } = useAuth();
    const mode = searchParams.get("mode");

    useEffect(() => {
        const handleLogout = async () => {
            if (mode === "logout") {
                console.log("LoadingPage: Initiating logout sequence");
                // Delay slightly for visual feedback
                await new Promise(resolve => setTimeout(resolve, 800));
                logout();
                // Ensure a full page refresh to clear all in-memory caches (Redux, Audit, etc.)
                window.location.replace("/login");
            } else {
                // Default fallback
                const timer = setTimeout(() => navigate("/", { replace: true }), 1500);
                return () => clearTimeout(timer);
            }
        };

        handleLogout();
    }, [mode, logout, navigate]);

    return (
        <div className="flex h-screen w-screen flex-col items-center justify-center bg-background">
            <HammerNailLoading />
            <p className="mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">
                {mode === "logout" ? "Securing Session" : "Preparing Workspace"}
            </p>
        </div>
    );
}
