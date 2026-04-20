import { FormEvent, useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router";
import {
	AlertTriangle,
	Eye,
	EyeOff,
	Lock,
	User,
	ChevronDown,
	LayoutGrid,
	Terminal,
	ShieldCheck,
	Command,
	Sparkles,
} from "lucide-react";
import { useAuth } from "../auth";
import { roleDefaultRoute } from "../authConstants";
import { useGetStaffQuery } from "../../features/users/api/staffApi";

import { 
	Select, 
	SelectContent, 
	SelectItem, 
	SelectTrigger, 
	SelectValue 
} from "./ui/select";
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

	const sortedStaffList = useMemo(() => {
		if (!staffData?.data) return [];
		return [...staffData.data]
			.filter((s) => s.status === "active")
			.sort((a, b) => a.staff_id.localeCompare(b.staff_id));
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
			<div className="flex min-h-screen items-center justify-center bg-background">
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
		<div className="relative min-h-screen w-full overflow-hidden bg-background font-sans selection:bg-primary/30">
			{/* Shared Atmospheric Background */}
			<div className="fixed inset-0 z-0">
				<div className="absolute top-[-10%] left-[-5%] h-[70%] w-[70%] rounded-full bg-blue-600/5 blur-[130px] animate-pulse duration-[10000ms]" />
				<div className="absolute bottom-[0%] right-[-10%] h-[60%] w-[60%] rounded-full bg-indigo-600/5 blur-[130px]" />
				<div className="absolute top-[30%] left-[40%] h-[40%] w-[40%] rounded-full bg-purple-600/5 blur-[100px]" />
				<div className="absolute inset-0 opacity-[0.03] [background-image:radial-gradient(circle_at_center,_currentColor_1px,_transparent_1px)] [background-size:40px_40px] text-foreground" />
			</div>

			<div className="relative z-10 grid min-h-screen w-full xl:grid-cols-[1.24fr_0.76fr]">
				{/* Left Section: Branding & Marketing */}
				<section className="relative hidden flex-col justify-between overflow-hidden px-12 py-16 xl:flex">
					<div className="max-w-2xl space-y-12">
						<div className="flex items-center gap-4">
							<div className="flex h-12 w-12 items-center justify-center rounded-xl bg-card border border-border backdrop-blur-xl">
								<Command className="text-primary" size={24} />
							</div>
							<div>
								<h3 className="text-sm font-black uppercase tracking-[0.3em] text-foreground">WareSense System</h3>
								<p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Intelligent Warehouse Management</p>
							</div>
						</div>

						<div className="space-y-6">
							<h1 className="text-5xl font-black leading-[1.1] tracking-tight text-foreground lg:text-6xl">
								Control sales, stock, and suppliers from one <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-indigo-500">hardware command center.</span>
							</h1>
							<p className="max-w-xl text-lg font-medium leading-relaxed text-slate-400">
								Built for tool counters, warehouse teams, and purchasing desks that need fast access to orders, inventory, and finance snapshots.
							</p>
						</div>

						<div className="grid grid-cols-2 gap-8">
							{[
								{ label: "Real-time Metrics", icon: Sparkles, desc: "Instant stock valuation" },
								{ label: "Unified Registry", icon: LayoutGrid, desc: "Central supplier hub" }
							].map((item, i) => (
								<div key={i} className="group flex items-start gap-4 p-6 rounded-3xl border border-border bg-card/40 backdrop-blur-md transition-all hover:bg-card/60 hover:border-primary/20">
									<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
										<item.icon size={20} />
									</div>
									<div>
										<h4 className="text-sm font-bold text-foreground mb-0.5">{item.label}</h4>
										<p className="text-xs font-medium text-slate-500">{item.desc}</p>
									</div>
								</div>
							))}
						</div>
					</div>

					<div className="flex items-center gap-8 text-[10px] font-black tracking-[0.25em] text-slate-600 uppercase">
						<div className="flex items-center gap-2">
							<div className="h-1.5 w-1.5 rounded-full bg-blue-500/50" />
							CORE_ENGINE_v3.2
						</div>
						<div className="flex items-center gap-2">
							<div className="h-1.5 w-1.5 rounded-full bg-slate-700" />
							SECURE_VAULT_AES256
						</div>
					</div>
				</section>

				{/* Right Section: Master Auth Panel */}
				<section className="flex min-h-screen items-center justify-center bg-black/20 px-6 py-12 backdrop-blur-3xl xl:bg-transparent xl:backdrop-blur-none">
					<div className="relative w-full max-w-[420px]">
						{/* Floating Glass Portal */}
						<div className="relative overflow-hidden rounded-[4rem] border border-border bg-card p-10 shadow-lg backdrop-blur-3xl sm:p-14">
							{/* Soft Gradient Overlay */}
							<div className="absolute inset-0 rounded-[4rem] bg-gradient-to-tr from-primary/[0.05] via-transparent to-transparent pointer-events-none" />
							
							<div className="relative space-y-10">
								<div className="text-center space-y-2">
									<div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-xl shadow-blue-900/20">
										<ShieldCheck className="text-white" size={32} />
									</div>
									<h2 className="text-3xl font-black tracking-tight text-foreground">Sign in</h2>
									<p className="text-sm font-medium text-muted-foreground capitalize">Restricted operational workspace</p>
								</div>

								<form onSubmit={handleSubmit} className="space-y-8">
									<div className="space-y-5">
										<div className="space-y-2">
											<label className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-300 ml-1">Staff Identifier</label>
											<div className="group relative">
												<User className="absolute left-5 top-1/2 -translate-y-1/2 z-20 text-slate-400 transition-colors group-focus-within:text-blue-400" size={18} />
												
												<Select 
													value={username} 
													onValueChange={(val) => {
														setUsername(val);
														setErrorMessage("");
													}}
													disabled={isSubmitting || staffLoading}
												>
													<SelectTrigger className="h-14 w-full rounded-2xl border-border bg-muted/40 pl-14 pr-6 text-foreground focus:ring-primary/10">
														<SelectValue placeholder={staffLoading ? "SYNCHRONIZING..." : "SELECT PROFILE"} />
													</SelectTrigger>
													<SelectContent className="bg-background/90 backdrop-blur-3xl border-border rounded-2xl">
														{sortedStaffList.map((s) => (
															<SelectItem key={s.staff_id} value={s.staff_id}>
																{s.staff_id}
															</SelectItem>
														))}
													</SelectContent>
												</Select>
											</div>
										</div>

										<div className="space-y-2">
											<label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1">Access Key</label>
											<div className="group relative">
												<Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-blue-400" size={18} />
												<input
													type={showPassword ? "text" : "password"}
													value={password}
													disabled={isSubmitting}
													onChange={(e) => {
														setPassword(e.target.value);
														setErrorMessage("");
													}}
													className="h-14 w-full rounded-2xl border border-border bg-muted/40 pl-14 pr-14 text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-primary/40 focus:bg-muted/60 focus:ring-4 focus:ring-primary/10"
													placeholder="••••••••"
												/>
												<button
													type="button"
													onClick={() => setShowPassword(!showPassword)}
													className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors"
												>
													{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
												</button>
											</div>
										</div>
									</div>

									{errorMessage && (
										<div className="flex items-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-xs font-bold uppercase tracking-wider text-red-400 animate-in fade-in slide-in-from-top-1">
											<AlertTriangle size={18} className="shrink-0" />
											<p>{errorMessage}</p>
										</div>
									)}

									<button
										type="submit"
										disabled={isSubmitting}
										className="group relative flex h-16 w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 font-black tracking-[0.1em] text-white transition-all hover:scale-[1.02] active:scale-[0.98] hover:shadow-[0_0_30px_rgba(37,99,235,0.4)] disabled:opacity-50"
									>
										<div className="relative z-10 flex items-center gap-3 uppercase">
											{isSubmitting ? (
												<>
													<Terminal size={18} className="animate-pulse" />
													<span>Authorizing...</span>
												</>
											) : (
												<>
													<span>Access Workspace</span>
												</>
											)}
										</div>
										<div className="absolute inset-0 translate-y-full bg-gradient-to-t from-white/20 to-transparent transition-transform duration-500 group-hover:translate-y-0" />
									</button>
								</form>
							</div>
						</div>

						{/* Quick Login Info Badge */}
						<div className="mt-8 flex items-center justify-center gap-2 text-[10px] font-bold tracking-widest text-slate-600 uppercase">
							<ShieldCheck size={14} className="text-blue-500/50" />
							Hardware Encrypted Session
						</div>
					</div>
				</section>
			</div>
		</div>
	);
}
