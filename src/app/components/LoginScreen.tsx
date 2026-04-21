import { FormEvent, useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router";
import {
	AlertTriangle,
	Eye,
	EyeOff,
	Lock,
	User,
	LayoutGrid,
	Terminal,
	ShieldCheck,
	Sparkles,
	Hammer,
	Package,
	Wrench,
} from "lucide-react";
import { useAuth } from "../auth";
import { roleDefaultRoute } from "../authConstants";
import { useGetStaffQuery } from "../../features/users/api/staffApi";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "./ui/select";
import { LoadingIndicator } from "./LoadingIndicator";

const STAFF_ID_CACHE_KEY = "waresense-login-staff-ids";

const rotatingFeatureSets = [
	[
		{
			label: "Real-time Metrics",
			icon: Sparkles,
			desc: "Instant stock valuation",
		},
		{
			label: "Unified Registry",
			icon: LayoutGrid,
			desc: "Central supplier hub",
		},
	],
	[
		{
			label: "Counter Sales",
			icon: Hammer,
			desc: "Fast hardware checkout flow",
		},
		{
			label: "Material Ledger",
			icon: Package,
			desc: "Tracked stock movement history",
		},
	],
	[
		{
			label: "Service Dispatch",
			icon: Wrench,
			desc: "Repair and support coordination",
		},
		{
			label: "Purchase Control",
			icon: LayoutGrid,
			desc: "Supplier-linked reorder planning",
		},
	],
];

export default function LoginScreen() {
	const { isAuthenticated, login, user, isInitialized } = useAuth();
	const navigate = useNavigate();
	const [pageLoading, setPageLoading] = useState(true);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [errorMessage, setErrorMessage] = useState("");
	const heroHeadline =
		"Control sales, stock, and suppliers from one hardware command center.";
	const heroDescription =
		"Built for tool counters, warehouse teams, and purchasing desks that need fast access to orders, inventory, and finance snapshots.";
	const [typedHeadline, setTypedHeadline] = useState("");
	const [typedDescription, setTypedDescription] = useState("");
	const [featureSetIndex, setFeatureSetIndex] = useState(0);

	const {
		data: staffData,
		isLoading: staffLoading,
		isError: staffLoadFailed,
	} = useGetStaffQuery({
		pageSize: 100,
		pageNumber: 1,
	});

	const cachedStaffList = useMemo(() => {
		try {
			const rawCache = window.localStorage.getItem(STAFF_ID_CACHE_KEY);
			if (!rawCache) return [];

			const parsedCache = JSON.parse(rawCache);
			if (!Array.isArray(parsedCache)) return [];

			return parsedCache.filter(
				(item): item is string =>
					typeof item === "string" && item.trim().length > 0,
			);
		} catch {
			return [];
		}
	}, []);

	const sortedStaffList = useMemo(() => {
		if (!staffData?.data) return [];
		return [...staffData.data]
			.sort((a, b) => a.staff_id.localeCompare(b.staff_id));
	}, [staffData]);

	const getLoginIdentifier = (staff: (typeof sortedStaffList)[number]) =>
		staff.login_identifier || staff.username || staff.staff_id;

	const availableStaffIds = useMemo(() => {
		const liveIds = sortedStaffList.map((staff) => staff.staff_id);
		return liveIds.length > 0 ? liveIds : cachedStaffList;
	}, [cachedStaffList, sortedStaffList]);

	useEffect(() => {
		const timeout = window.setTimeout(() => {
			setPageLoading(false);
		}, 550);
		return () => window.clearTimeout(timeout);
	}, []);

	useEffect(() => {
		if (sortedStaffList.length === 0) return;

		window.localStorage.setItem(
			STAFF_ID_CACHE_KEY,
			JSON.stringify(
				sortedStaffList.map((staff) => getLoginIdentifier(staff)),
			),
		);
	}, [sortedStaffList]);

	useEffect(() => {
		if (pageLoading) return;

		setTypedHeadline("");
		setTypedDescription("");

		let headlineIndex = 0;
		let descriptionIndex = 0;
		let descriptionTimer: number | undefined;

		const headlineTimer = window.setInterval(() => {
			headlineIndex += 1;
			setTypedHeadline(heroHeadline.slice(0, headlineIndex));

			if (headlineIndex >= heroHeadline.length) {
				window.clearInterval(headlineTimer);

				descriptionTimer = window.setInterval(() => {
					descriptionIndex += 1;
					setTypedDescription(heroDescription.slice(0, descriptionIndex));

					if (descriptionIndex >= heroDescription.length) {
						window.clearInterval(descriptionTimer);
					}
				}, 16);
			}
		}, 24);

		return () => {
			window.clearInterval(headlineTimer);
			if (descriptionTimer) {
				window.clearInterval(descriptionTimer);
			}
		};
	}, [pageLoading, heroDescription, heroHeadline]);

	useEffect(() => {
		if (pageLoading) return;

		const featureTimer = window.setInterval(() => {
			setFeatureSetIndex((current) => (current + 1) % rotatingFeatureSets.length);
		}, 2800);

		return () => window.clearInterval(featureTimer);
	}, [pageLoading]);

	if (isAuthenticated) {
		return (
			<Navigate to={roleDefaultRoute[user?.staff_type ?? "admin"]} replace />
		);
	}

	if (!isInitialized || pageLoading) {
		return (
			<div className="flex min-h-screen items-center justify-center bg-white">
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
		<div className="relative min-h-screen w-full overflow-hidden bg-white font-sans text-slate-950 selection:bg-[#081C3D]/15">
			<div className="fixed inset-0 z-0">
				<div className="absolute left-[-5%] top-[-10%] h-[70%] w-[70%] animate-pulse rounded-full bg-[#081C3D]/6 blur-[130px] duration-[10000ms]" />
				<div className="absolute bottom-0 right-[-10%] h-[60%] w-[60%] rounded-full bg-black/5 blur-[130px]" />
				<div className="absolute left-[40%] top-[30%] h-[40%] w-[40%] rounded-full bg-[#1A365D]/4 blur-[100px]" />
				<div className="absolute inset-0 text-slate-950 opacity-[0.03] [background-image:radial-gradient(circle_at_center,_currentColor_1px,_transparent_1px)] [background-size:40px_40px]" />
			</div>

			<div className="relative z-10 grid min-h-screen w-full xl:grid-cols-[1.24fr_0.76fr]">
				<section className="relative hidden flex-col justify-between overflow-hidden border-r border-[#081C3D]/12 bg-[linear-gradient(135deg,_rgba(255,255,255,0.96)_0%,_rgba(235,242,250,0.95)_28%,_rgba(8,28,61,0.12)_58%,_rgba(8,28,61,0.24)_100%)] px-12 py-16 xl:flex">
					<div className="max-w-2xl space-y-7">
						<div className="flex items-center gap-4">
							<div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm">
								<img
									src="/others/favicon.svg"
									alt="WareSense logo"
									className="h-8 w-8 object-contain"
								/>
							</div>
							<div>
								<h3 className="text-sm font-black uppercase tracking-[0.3em] text-slate-950">
									WARESENSE
								</h3>
								<p className="text-[10px] font-bold uppercase tracking-widest text-[#081C3D]">
									Intelligent Hardware Management ERP
								</p>
							</div>
						</div>

						<div className="space-y-4">
							<h1 className="min-h-[7.75rem] text-5xl font-black leading-[1.1] tracking-tight text-slate-950 lg:min-h-[9rem] lg:text-6xl">
								{typedHeadline.includes("hardware command center.") ? (
									<>
										{typedHeadline.replace("hardware command center.", "")}
										<span className="text-[#081C3D]">
											hardware command center.
										</span>
									</>
								) : (
									typedHeadline
								)}
								<span className="ml-1 inline-block h-[0.95em] w-[0.12em] animate-pulse rounded-full bg-[#081C3D] align-[-0.08em]" />
							</h1>
							<p className="min-h-[5rem] max-w-xl text-lg font-medium leading-relaxed text-slate-600">
								{typedDescription}
							</p>
						</div>

						<div key={featureSetIndex} className="grid grid-cols-2 gap-8 pt-1">
							{rotatingFeatureSets[featureSetIndex].map((item, i) => (
								<div
									key={`${featureSetIndex}-${item.label}`}
									className="group flex translate-y-3 animate-[featureSwapIn_520ms_ease-out_forwards] items-start gap-4 rounded-3xl border border-slate-200 bg-white p-6 opacity-0 shadow-sm transition-all hover:border-[#081C3D]/20 hover:bg-[#f7fafe]"
									style={{ animationDelay: `${120 + i * 100}ms` }}
								>
									<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#081C3D]/10 text-[#081C3D]">
										<item.icon size={20} />
									</div>
									<div>
										<h4 className="mb-0.5 text-sm font-bold text-slate-950">
											{item.label}
										</h4>
										<p className="text-xs font-medium text-slate-500">
											{item.desc}
										</p>
									</div>
								</div>
							))}
						</div>

						<div className="flex flex-wrap gap-3 pt-1">
							{[
								{ label: "Tools", icon: Hammer },
								{ label: "Materials", icon: Package },
								{ label: "Service Desk", icon: Wrench },
							].map((item, index) => (
								<div
									key={item.label}
									className="flex translate-y-3 animate-[fadeSlideIn_700ms_ease-out_forwards] items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-[11px] font-black uppercase tracking-[0.2em] text-[#081C3D] opacity-0 shadow-sm"
									style={{ animationDelay: `${520 + index * 120}ms` }}
								>
									<item.icon size={14} />
									<span>{item.label}</span>
								</div>
							))}
						</div>
					</div>

					<style>{`
						@keyframes fadeSlideIn {
							from {
								opacity: 0;
								transform: translateY(16px);
							}
							to {
								opacity: 1;
								transform: translateY(0);
							}
						}

						@keyframes featureSwapIn {
							from {
								opacity: 0;
								transform: translateY(12px) scale(0.985);
							}
							to {
								opacity: 1;
								transform: translateY(0) scale(1);
							}
						}
					`}</style>

				</section>

				<section className="flex min-h-screen items-start justify-center bg-transparent px-4 py-8 xl:px-6 xl:py-12 xl:pt-16">
					<div className="relative w-full max-w-[420px]">
						<div className="relative overflow-hidden rounded-[2.5rem] sm:rounded-[4rem] border border-white/20 bg-[linear-gradient(155deg,_#12315C_0%,_#0E2748_62%,_#0A1E37_100%)] p-8 sm:p-14 shadow-2xl sm:shadow-[0_36px_100px_rgba(8,28,61,0.28)]">
							<div className="pointer-events-none absolute inset-0 rounded-[2.5rem] sm:rounded-[4rem] bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.18),_transparent_42%)]" />
							<div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-white/35" />

							<div className="relative space-y-8 sm:space-y-10">
								<div className="space-y-2 text-center">
									<div className="mx-auto mb-4 sm:mb-6 flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl border border-white/30 bg-white shadow-xl shadow-black/20">
										<img
											src="/others/favicon.svg"
											alt="WareSense logo"
											className="h-8 w-8 sm:h-10 sm:w-10 object-contain"
										/>
									</div>
									<h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
										Sign in
									</h2>
									<p className="text-xs sm:text-sm font-medium capitalize text-white/80">
										Restricted operational workspace
									</p>
									<div className="flex items-center justify-center gap-2 pt-2 text-[10px] font-black uppercase tracking-[0.2em] text-white/65">
										<Hammer size={12} className="text-white" />
										<span>Tools</span>
										<span className="text-white/30">|</span>
										<Package size={12} className="text-white" />
										<span>Materials</span>
										<span className="text-white/30">|</span>
										<Wrench size={12} className="text-white" />
										<span>Operations</span>
									</div>
								</div>

								<form onSubmit={handleSubmit} className="space-y-8">
									<div className="space-y-5">
										<div className="space-y-2">
											<label className="ml-1 text-[10px] font-black uppercase tracking-[0.25em] text-white/78">
												Staff ID
											</label>
											<div className="group relative">
												<User
													className="absolute left-5 top-1/2 z-20 -translate-y-1/2 text-white/45 transition-colors group-focus-within:text-white"
													size={18}
												/>

												<Select
													value={username}
													onValueChange={(val) => {
														setUsername(val);
														setErrorMessage("");
													}}
													disabled={
														isSubmitting ||
														(staffLoading && availableStaffIds.length === 0)
													}
												>
													<SelectTrigger className="h-14 w-full rounded-2xl border border-white/18 bg-white/10 pl-14 pr-6 text-white focus:border-white/40 focus:ring-white/10">
														<SelectValue
															placeholder={
																staffLoading && availableStaffIds.length === 0
																	? "SYNCHRONIZING..."
																	: "SELECT STAFF ID"
															}
														/>
														
													</SelectTrigger>
													<SelectContent position="popper" className="z-[9999] bg-white text-slate-950 rounded-2xl border border-slate-200">
														{sortedStaffList.length === 0 && (
															<SelectItem value="empty-list" disabled>
																No profiles found
															</SelectItem>
														)}
														{sortedStaffList.map((s) => (
															<SelectItem
																key={s.staff_id}
																value={getLoginIdentifier(s)}
															>
																{s.staff_id}
															</SelectItem>
														))}
													</SelectContent>
												</Select>
											</div>
											{staffLoadFailed && availableStaffIds.length > 0 && (
												<p className="ml-1 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-200">
													Live sync unavailable. Showing saved staff ID list.
												</p>
											)}
											{staffLoadFailed && availableStaffIds.length === 0 && (
												<p className="ml-1 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-200">
													Staff IDs are still syncing. Reload once the server is back.
												</p>
											)}
										</div>

										<div className="space-y-2">
											<label className="ml-1 text-[10px] font-black uppercase tracking-[0.2em] text-white/78">
												Access Key
											</label>
											<div className="group relative">
												<Lock
													className="absolute left-5 top-1/2 -translate-y-1/2 text-white/45 transition-colors group-focus-within:text-white"
													size={18}
												/>
												<input
													type={showPassword ? "text" : "password"}
													value={password}
													disabled={isSubmitting}
													onChange={(e) => {
														setPassword(e.target.value);
														setErrorMessage("");
													}}
													className="h-14 w-full rounded-2xl border border-white/18 bg-white/10 pl-14 pr-14 text-white outline-none transition-all placeholder:text-white/35 focus:border-white/40 focus:bg-white/12 focus:ring-4 focus:ring-white/10"
													placeholder="••••••••"
												/>
												<button
													type="button"
													onClick={() => setShowPassword(!showPassword)}
													className="absolute right-5 top-1/2 -translate-y-1/2 text-white/70 transition-colors hover:text-white"
												>
													{showPassword ? (
														<EyeOff size={18} />
													) : (
														<Eye size={18} />
													)}
												</button>
											</div>
										</div>
									</div>

									{errorMessage && (
										<div className="animate-in fade-in slide-in-from-top-1 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-5 py-4 text-xs font-bold uppercase tracking-wider text-white">
											<AlertTriangle size={18} className="shrink-0" />
											<p>{errorMessage}</p>
										</div>
									)}

									<button
										type="submit"
										disabled={isSubmitting}
										className="group relative flex h-16 w-full items-center justify-center overflow-hidden rounded-2xl bg-white font-black tracking-[0.1em] text-[#081C3D] transition-all hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(255,255,255,0.18)] active:scale-[0.98] disabled:opacity-50"
									>
										<div className="relative z-10 flex items-center gap-3 uppercase">
											{isSubmitting ? (
												<>
													<Terminal size={18} className="animate-pulse" />
													<span>Authorizing...</span>
												</>
											) : (
												<span>Access Workspace</span>
											)}
										</div>
										<div className="absolute inset-0 translate-y-full bg-gradient-to-t from-[#081C3D]/8 to-transparent transition-transform duration-500 group-hover:translate-y-0" />
									</button>
								</form>
							</div>
						</div>

						<div className="mt-8 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-700">
							<ShieldCheck size={14} className="text-[#081C3D]" />
							Hardware Encrypted Session
						</div>
					</div>
				</section>
			</div>
		</div>
	);
}
