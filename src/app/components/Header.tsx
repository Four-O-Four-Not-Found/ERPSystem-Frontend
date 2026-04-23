import { useState, useEffect } from "react";
import { Bell, Clock, Menu } from "lucide-react";
import { useAuth } from "../auth";
import * as S from "./layout/Header.styles";
import ThemeToggle from "./ui/ThemeToggle";
import { useCreateUserLogMutation } from "@/features/users/api/userLogApi";

interface HeaderProps {
	title: string;
	subtitle: string;
	showNotifications: boolean;
	showProfile: boolean;
	onOpenMessages?: () => void;
	onMenuClick?: () => void;
}

const Header = ({
	title,
	subtitle,
	showNotifications,
	showProfile,
	onOpenMessages,
	onMenuClick,
}: HeaderProps) => {
	const [currentTime, setCurrentTime] = useState(new Date());
	const { user, logout } = useAuth();
	const [createUserLog] = useCreateUserLogMutation();

	const handleTimeOut = async () => {
		try {
			await createUserLog({ type: "time_out" }).unwrap();
			logout();
		} catch (error) {
			console.error("Failed to time out:", error);
			// Still logout if it fails? Maybe just logout anyway.
			logout();
		}
	};

	useEffect(() => {
		const timer = setInterval(() => setCurrentTime(new Date()), 1000);
		return () => clearInterval(timer);
	}, []);

	if (!user) return null;

	const showThemeToggle = user.staff_type !== "logistics";

	const formatTime = (date: Date) => {
		return date.toLocaleTimeString("en-GB", {
			hour: "2-digit",
			minute: "2-digit",
			second: "2-digit",
			hour12: false,
		});
	};

	return (
		<S.Header>
			<S.MobileHamburger onClick={onMenuClick}>
				<Menu size={20} />
			</S.MobileHamburger>

			<div className="min-w-0 flex-1 pr-2 sm:pr-4">
				<div className="truncate text-[10px] font-semibold text-primary uppercase tracking-[0.2em]">
					{title}
				</div>
				<div className="hidden sm:block truncate text-[9px] font-medium text-muted-foreground uppercase tracking-widest mt-0.5">
					{subtitle}
				</div>
			</div>

			<div className="flex items-center gap-2 sm:gap-6">
				{/* System Clock */}
				<div className="flex items-center gap-2 px-4 py-2 bg-secondary/30 rounded-lg border border-border hidden lg:flex">
					<Clock size={14} className="text-primary" />
					<span className="text-[11px] font-semibold text-foreground tracking-widest tabular-nums">
						{formatTime(currentTime)}
					</span>
				</div>

				{user.staff_type !== "admin" && (
					<button
						onClick={handleTimeOut}
						className="flex items-center gap-2 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg border border-red-100 hover:bg-red-100 transition-colors"
					>
						<span className="text-[10px] font-bold uppercase tracking-wider">
							Log Time Out
						</span>
					</button>
				)}

				<div className="flex items-center gap-2 sm:gap-4">
					{showThemeToggle && <ThemeToggle />}
					{showNotifications && (
						<button className="group relative rounded-xl border border-border bg-white p-2 text-muted-foreground shadow-sm transition-colors hover:border-primary/30 hover:text-primary">
							<Bell
								size={18}
								className="transition-colors group-hover:text-primary"
							/>
							<span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-destructive rounded-full border-2 border-white"></span>
						</button>
					)}
				</div>
			</div>
		</S.Header>
	);
};

export default Header;
