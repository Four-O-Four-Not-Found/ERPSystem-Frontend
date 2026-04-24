import { FormEvent, useEffect, useState } from "react";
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
import { LoadingIndicator } from "./LoadingIndicator";
import { HammerNailLoading } from "./HammerNailLoading";
import ThemeToggle from "./ui/ThemeToggle";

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

	useEffect(() => {
		const timeout = window.setTimeout(() => {
			setPageLoading(false);
		}, 550);
		return () => window.clearTimeout(timeout);
	}, []);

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

	if (!isInitialized || pageLoading || (isSubmitting && !errorMessage)) {
		return (
			<div className="flex min-h-screen items-center justify-center bg-background">
				<HammerNailLoading 
					isComplete={isInitialized && !pageLoading && !isSubmitting} 
				/>
			</div>
		);
	}

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const normalizedIdentifier = username.trim();
		if (!normalizedIdentifier) {
			setErrorMessage("Please enter your email or Staff ID.");
			return;
		}
		setIsSubmitting(true);
		const result = await login({ username: normalizedIdentifier, password });
		
		if (!result.success) {
			setIsSubmitting(false);
			setErrorMessage(result.message ?? "Unable to sign in.");
			return;
		}

		// Keep isSubmitting true during navigation for the loading experience
		navigate(roleDefaultRoute[result.role ?? "admin"]);

	};

	return (
		<div className="relative min-h-screen w-full overflow-hidden bg-background font-sans text-foreground selection:bg-primary/15">
			<div className="fixed inset-0 z-0">
				<div className="absolute left-[-5%] top-[-10%] h-[70%] w-[70%] animate-pulse rounded-full bg-primary/8 blur-[130px] duration-[10000ms]" />
				<div className="absolute bottom-0 right-[-10%] h-[60%] w-[60%] rounded-full bg-foreground/5 blur-[130px]" />
				<div className="absolute left-[40%] top-[30%] h-[40%] w-[40%] rounded-full bg-primary/5 blur-[100px]" />
				<div className="absolute inset-0 text-foreground opacity-[0.03] [background-image:radial-gradient(circle_at_center,_currentColor_1px,_transparent_1px)] [background-size:40px_40px]" />
			</div>

			<div className="relative z-10 grid min-h-screen w-full xl:grid-cols-[1.24fr_0.76fr]">
				<div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
					<ThemeToggle />
				</div>
				<section className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-[linear-gradient(135deg,_rgba(255,255,255,0.9)_0%,_rgba(240,244,249,0.92)_32%,_rgba(15,43,87,0.08)_66%,_rgba(15,43,87,0.16)_100%)] px-12 py-16 dark:bg-[linear-gradient(135deg,_rgba(17,24,37,0.94)_0%,_rgba(20,28,40,0.96)_36%,_rgba(120,167,255,0.08)_72%,_rgba(120,167,255,0.14)_100%)] xl:flex">
					<div className="max-w-2xl space-y-7">
						<div className="flex items-center gap-4">
							<div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-white shadow-sm dark:bg-[rgba(25,35,49,0.96)]">
								<img
									src="/others/favicon.svg"
									alt="WareSense logo"
									className="h-8 w-8 object-contain"
								/>
							</div>
							<div>
								<h3 className="text-sm font-black uppercase tracking-[0.3em] text-foreground">
									WARESENSE
								</h3>
								<p className="text-[10px] font-bold uppercase tracking-widest text-primary">
									Intelligent Hardware Management ERP
								</p>
							</div>
						</div>

						<div className="space-y-4">
							<h1 className="min-h-[7.75rem] text-5xl font-black leading-[1.08] tracking-tight text-foreground lg:min-h-[9rem] lg:text-6xl">
								{typedHeadline.includes("hardware command center.") ? (
									<>
										{typedHeadline.replace("hardware command center.", "")}
										<span className="text-primary">
											hardware command center.
										</span>
									</>
								) : (
									typedHeadline
								)}
								<span className="ml-1 inline-block h-[0.95em] w-[0.12em] animate-pulse rounded-full bg-primary align-[-0.08em]" />
							</h1>
							<p className="min-h-[5rem] max-w-xl text-lg font-medium leading-relaxed text-muted-foreground">
								{typedDescription}
							</p>
						</div>

						<div key={featureSetIndex} className="grid grid-cols-2 gap-8 pt-1">
							{rotatingFeatureSets[featureSetIndex].map((item, i) => (
								<div
									key={`${featureSetIndex}-${item.label}`}
									className="group flex translate-y-3 animate-[featureSwapIn_520ms_ease-out_forwards] items-start gap-4 rounded-3xl border border-border bg-white p-6 opacity-0 shadow-sm transition-all hover:border-primary/20 hover:bg-white/90 dark:bg-[rgba(22,30,42,0.92)] dark:hover:bg-[rgba(25,35,49,0.96)]"
									style={{ animationDelay: `${120 + i * 100}ms` }}
								>
									<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
										<item.icon size={20} />
									</div>
									<div>
										<h4 className="mb-0.5 text-sm font-bold text-foreground">
											{item.label}
										</h4>
										<p className="text-xs font-medium text-muted-foreground">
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
									className="flex translate-y-3 animate-[fadeSlideIn_700ms_ease-out_forwards] items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-[11px] font-black uppercase tracking-[0.2em] text-primary opacity-0 shadow-sm dark:bg-[rgba(22,30,42,0.92)]"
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
						<div className="relative overflow-hidden rounded-[2rem] border border-border bg-white/95 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.12)] backdrop-blur-2xl dark:bg-[rgba(22,30,42,0.95)] sm:rounded-[2.5rem] sm:p-14">
							<div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.48),_transparent_40%)] dark:bg-[radial-gradient(circle_at_top,_rgba(120,167,255,0.16),_transparent_42%)]" />
							<div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-white/70 dark:bg-[rgba(148,163,184,0.2)]" />

							<div className="relative space-y-8 sm:space-y-10">
								<div className="space-y-2 text-center">
									<div className="mx-auto mb-4 sm:mb-6 flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl border border-border bg-white shadow-lg shadow-slate-200/60 dark:bg-[rgba(25,35,49,0.96)] dark:shadow-[0_18px_40px_rgba(3,8,18,0.32)]">
										<img
											src="/others/favicon.svg"
											alt="WareSense logo"
											className="h-8 w-8 sm:h-10 sm:w-10 object-contain"
										/>
									</div>
									<h2 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
										Sign in
									</h2>
									<p className="text-xs sm:text-sm font-medium capitalize text-muted-foreground">
										Restricted operational workspace
									</p>
									<div className="flex items-center justify-center gap-2 pt-2 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
										<Hammer size={12} className="text-primary" />
										<span>Tools</span>
										<span className="text-border">|</span>
										<Package size={12} className="text-primary" />
										<span>Materials</span>
										<span className="text-border">|</span>
										<Wrench size={12} className="text-primary" />
										<span>Operations</span>
									</div>
								</div>

								<form onSubmit={handleSubmit} className="space-y-8">
									<div className="space-y-5">
										<div className="space-y-2">
											<label className="ml-1 text-[10px] font-black uppercase tracking-[0.25em] text-muted-foreground">
												Email or Staff ID
											</label>
											<div className="group relative">
												<User
													className="absolute left-5 top-1/2 z-20 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary"
													size={18}
												/>
												<input
													type="text"
													value={username}
													disabled={isSubmitting}
													onChange={(e) => {
														setUsername(e.target.value);
														setErrorMessage("");
													}}
													className="h-14 w-full rounded-2xl border border-border bg-white pl-14 pr-6 text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-primary/40 focus:bg-white focus:ring-4 focus:ring-primary/10 dark:bg-[rgba(15,20,28,0.92)] dark:text-[#e8eef8] dark:placeholder:text-[#8ea2bf] dark:focus:bg-[rgba(25,35,49,0.96)]"
													placeholder="Enter email or staff ID"
													autoComplete="username"
													spellCheck={false}
												/>
											</div>
										</div>

										<div className="space-y-2">
											<label className="ml-1 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
												Access Key
											</label>
											<div className="group relative">
												<Lock
													className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary"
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
													className="h-14 w-full rounded-2xl border border-border bg-white pl-14 pr-14 text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-primary/40 focus:bg-white focus:ring-4 focus:ring-primary/10 dark:bg-[rgba(15,20,28,0.92)] dark:text-[#e8eef8] dark:placeholder:text-[#8ea2bf] dark:focus:bg-[rgba(25,35,49,0.96)]"
													placeholder="Enter password"
												/>
												<button
													type="button"
													onClick={() => setShowPassword(!showPassword)}
													className="absolute right-5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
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
										<div className="animate-in fade-in slide-in-from-top-1 flex items-center gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 px-5 py-4 text-xs font-bold uppercase tracking-wider text-destructive">
											<AlertTriangle size={18} className="shrink-0" />
											<p>{errorMessage}</p>
										</div>
									)}

									<button
										type="submit"
										disabled={isSubmitting}
										className="group relative flex h-16 w-full items-center justify-center overflow-hidden rounded-2xl bg-primary font-black tracking-[0.1em] text-primary-foreground transition-all hover:scale-[1.01] hover:shadow-[0_18px_40px_rgba(15,43,87,0.24)] active:scale-[0.98] disabled:opacity-50"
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
										<div className="absolute inset-0 translate-y-full bg-gradient-to-t from-white/10 to-transparent transition-transform duration-500 group-hover:translate-y-0" />
									</button>
								</form>
							</div>
						</div>

						<div className="mt-8 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
							<ShieldCheck size={14} className="text-primary" />
							Hardware Encrypted Session
						</div>
					</div>
				</section>
			</div>
		</div>
	);
}
