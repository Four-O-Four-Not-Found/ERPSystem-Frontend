import React, { useEffect, useState } from "react";
import { useAuth } from "@/app/auth";
import {
	useGetUserLogStatusQuery,
	useCreateUserLogMutation,
} from "../../features/users/api/userLogApi";
import { Loader2, LogIn, ShieldAlert } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const TimeInGate: React.FC<{ children: React.ReactNode }> = ({
	children,
}) => {
	const { user, isAuthenticated, isInitialized } = useAuth();
	const {
		data: status,
		isLoading,
		isError,
		refetch,
	} = useGetUserLogStatusQuery(undefined, {
		skip: !isAuthenticated || user?.staff_type === "admin",
	});
	const [createUserLog, { isLoading: isLoggingIn }] =
		useCreateUserLogMutation();

	// If admin, they pass through without check
	const isAdmin = user?.staff_type === "admin";

	const isTimedIn = isAdmin || status?.is_timed_in === true;
	const isAutoTimedOut =
		!isAdmin && !isTimedIn && status?.last_log?.type === "time_in";

	const lastLogDate = status?.last_log?.timestamp
		? new Date(status.last_log.timestamp)
		: null;
	const isToday = lastLogDate
		? new Date().toDateString() === lastLogDate.toDateString()
		: false;
	const hasCompletedShiftToday =
		!isAdmin && !isTimedIn && status?.last_log?.type === "time_out" && isToday;

	const handleTimeIn = async () => {
		try {
			await createUserLog({ type: "time_in" }).unwrap();
			refetch();
		} catch (error) {
			console.error("Failed to time in:", error);
		}
	};

	if (!isInitialized || (isAuthenticated && !isAdmin && isLoading)) {
		return (
			<div className="flex h-screen w-screen items-center justify-center bg-white">
				<Loader2 className="h-8 w-8 animate-spin text-black" />
			</div>
		);
	}

	if (isError) {
		console.error(
			"Shift verification error. Bypassing gate for troubleshooting.",
		);
		return <>{children}</>;
	}

	return (
		<>
			{children}
			<AnimatePresence>
				{isAuthenticated && !isAdmin && !isTimedIn && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-md"
					>
						<motion.div
							initial={{ scale: 0.9, opacity: 0 }}
							animate={{ scale: 1, opacity: 1 }}
							className="mx-4 w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
						>
							<div className="bg-black p-8 text-center text-white">
								<div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
									<LogIn className="h-8 w-8" />
								</div>
								<h2 className="text-2xl font-bold tracking-tight">
									{hasCompletedShiftToday
										? "Shift Completed"
										: isAutoTimedOut
											? "New Day, New Shift"
											: "Shift Start Required"}
								</h2>
								<p className="mt-2 text-sm font-medium text-slate-400">
									{hasCompletedShiftToday
										? "You have already completed your shift for today. System access is restricted until your next scheduled shift."
										: isAutoTimedOut
											? "Your previous shift has automatically ended. Please log in for today."
											: `Welcome back, ${user?.firstname}! Please log your shift to access the system.`}
								</p>
							</div>

							<div className="p-8">
								<div className="space-y-4">
									<div className="flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-amber-800">
										<ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
										<p className="text-xs font-medium leading-relaxed">
											System access is restricted until you have officially
											"Timed In". Your coordinates and timestamp will be
											recorded for compliance.
										</p>
									</div>

									{hasCompletedShiftToday ? (
										<button
											disabled
											className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-slate-100 py-4 font-bold text-slate-400 transition-all cursor-not-allowed dark:bg-slate-800 dark:text-slate-500"
										>
											<span>Shift Completed</span>
										</button>
									) : (
										<button
											onClick={handleTimeIn}
											disabled={isLoggingIn}
											className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-black py-4 font-bold text-white transition-all hover:bg-slate-800 active:scale-[0.98] disabled:opacity-70"
										>
											{isLoggingIn ? (
												<Loader2 className="h-5 w-5 animate-spin" />
											) : (
												<>
													<span>Log Time In</span>
													<LogIn className="h-5 w-5 transition-transform group-hover:translate-x-1" />
												</>
											)}
										</button>
									)}
								</div>

								<div className="mt-8 text-center">
									<p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
										Security Policy enforced by Waresense
									</p>
								</div>
							</div>
						</motion.div>
					</motion.div>
				)}
			</AnimatePresence>
		</>
	);
};
