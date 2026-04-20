import { FormEvent, useEffect, useMemo, useState } from "react";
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
	ChevronDown,
} from "lucide-react";
import { useAuth } from "../auth";
import { roleDefaultRoute } from "../authConstants";
import { useGetStaffQuery } from "../../features/users/api/staffApi";

import { LoadingIndicator } from "./LoadingIndicator";

export default function LoginScreen() {
	const { isAuthenticated, login, user } = useAuth();
	const navigate = useNavigate();
	const [pageLoading, setPageLoading] = useState(true);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [errorMessage, setErrorMessage] = useState("");

	// Fetch staff members for the dropdown
	const { data: staffData, isLoading: staffLoading } = useGetStaffQuery({
		pageSize: 100,
		pageNumber: 1,
	});

	// Filter and sort staff by role
	const sortedStaffList = useMemo(() => {
		if (!staffData?.data) return [];
		return [...staffData.data]
			.filter((s) => s.status === "active")
			.sort((a, b) => {
				// Simple alphabetical sort for roles, or customized mapping if needed
				return a.staff_type.localeCompare(b.staff_type);
			});
	}, [staffData]);

	useEffect(() => {
		const timeout = window.setTimeout(() => {
			setPageLoading(false);
		}, 550);

		return () => window.clearTimeout(timeout);
	}, []);

	if (isAuthenticated) {
		return (
			<Navigate to={roleDefaultRoute[user?.staff_type ?? "admin"]} replace />
		);
	}

	if (pageLoading) {
		return (
			<div className="flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 sm:px-6">
				<LoadingIndicator />
			</div>
		);
	}

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!username) {
			setErrorMessage("Please select your Staff ID.");
			return;
		}
		setIsSubmitting(true);
		const result = await login({ username, password });
		setIsSubmitting(false);

		if (!result.success) {
			setErrorMessage(result.message ?? "Unable to sign in.");
			return;
		}

		navigate(roleDefaultRoute[result.role ?? "admin"]);
	};

	return (
		<div className="min-h-screen bg-background xl:h-screen xl:overflow-hidden">
			<div className="grid min-h-screen w-full xl:h-full xl:grid-cols-[1.24fr_0.76fr] xl:overflow-hidden">
				<section className="relative hidden flex-col overflow-hidden bg-primary px-6 py-8 text-white sm:px-10 sm:py-10 lg:px-16 lg:py-16 xl:flex">
					<div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,_rgba(255,255,255,0.05),_transparent_40%),linear-gradient(160deg,_#1A365D_0%,_#0F172A_100%)]" />
					<div className="absolute inset-0 opacity-10 [background-image:radial-gradient(rgba(255,255,255,0.3)_1px,transparent_1px)] [background-size:24px_24px]" />
					<div className="relative mx-auto flex h-full w-full max-w-2xl flex-col pt-2 sm:pt-6">
						<div className="space-y-6">
							<div className="inline-flex w-fit max-w-full items-center gap-3 rounded-full border border-white/20 bg-white/5 px-4 py-2 backdrop-blur">
								<div>
									<p className="text-sm font-semibold tracking-[0.25em] text-white/80 uppercase">
										WareSense System
									</p>
									<p className="text-xs text-white/70">
										Intelligent Warehouse Management
									</p>
								</div>
							</div>

							<div className="max-w-xl space-y-4">
								<h1 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
									Control sales, stock, and suppliers from one hardware command
									center.
								</h1>
								<p className="max-w-lg text-sm text-white/80 sm:text-base lg:text-lg">
									Built for tool counters, warehouse teams, and purchasing desks
									that need fast access to orders, inventory, and finance
									snapshots.
								</p>
							</div>
						</div>
					</div>
				</section>

				<section className="flex items-center justify-center bg-slate-50 px-4 py-6 sm:px-6 sm:py-8 lg:px-12 lg:py-12 xl:h-full">
					<div className="relative w-full max-w-sm overflow-hidden rounded-[2rem] border border-white/60 bg-white/40 px-5 py-5 shadow-lg backdrop-blur-2xl sm:px-8 sm:py-10">
						<div className="absolute inset-x-0 top-0 h-1.5 bg-primary" />
						<div className="absolute -right-8 top-14 h-28 w-28 rounded-full bg-blue-200/20 blur-3xl" />
						<div className="absolute -left-10 bottom-10 h-24 w-24 rounded-full bg-indigo-200/20 blur-3xl" />
						<div className="relative mb-6 flex items-center justify-between">
							<div className="flex items-center gap-2">
								<span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
								<span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
								<span className="h-2.5 w-2.5 rounded-full bg-red-500" />
							</div>
							<div className="h-8 w-20 rounded-full border border-slate-200/80 bg-white/45" />
						</div>

						<div className="relative mb-8 flex items-center gap-4">
							<img
								src="/icons/favicon.svg"
								alt="WareSense logo"
								className="h-14 w-14 object-contain sm:h-16 sm:w-16"
							/>
							<div>
								<p className="text-xs font-bold uppercase tracking-[0.25em] text-primary sm:text-sm">
									Protected Space
								</p>
								<h2 className="text-2xl font-black text-slate-900 sm:text-3xl">
									Sign in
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

						<form
							onSubmit={handleSubmit}
							className="relative space-y-4 sm:space-y-5"
						>
							<label className="block">
								<span className="mb-2 block text-sm font-medium text-slate-700">
									Staff Identifier
								</span>
								<div className="relative">
									<User
										size={18}
										className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-primary/60"
									/>
									<select
										value={username}
										disabled={isSubmitting || staffLoading}
										onChange={(event) => {
											setUsername(event.target.value);
											setErrorMessage("");
										}}
										className="h-12 w-full appearance-none rounded-xl border border-white/40 bg-white/30 pl-12 pr-10 text-slate-900 outline-none transition backdrop-blur-sm focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
									>
										<option value="" disabled>
											{staffLoading
												? "Loading staff list..."
												: "Select your Staff ID"}
										</option>
										{sortedStaffList.map((s) => (
											<option key={s.staff_id} value={s.staff_id}>
												{s.staff_id}
											</option>
										))}
									</select>
									<ChevronDown
										size={16}
										className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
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
										className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-primary/60"
									/>
									<input
										type={showPassword ? "text" : "password"}
										value={password}
										disabled={isSubmitting}
										onChange={(event) => {
											setPassword(event.target.value);
											setErrorMessage("");
										}}
										className="h-12 w-full rounded-xl border border-white/40 bg-white/30 pl-12 pr-12 text-slate-900 outline-none transition backdrop-blur-sm placeholder:text-slate-400 focus:border-primary focus:ring-4 focus:ring-primary/10"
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
								className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary px-4 font-bold uppercase text-white shadow-lg transition hover:bg-primary-hover hover:translate-y-[-1px] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70 disabled:shadow-none"
							>
								{isSubmitting ? "Opening Vault..." : "Access Workspace"}
							</button>
						</form>
					</div>
				</section>
			</div>
		</div>
	);
}
