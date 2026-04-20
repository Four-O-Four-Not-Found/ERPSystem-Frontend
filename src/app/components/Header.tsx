import { useState, useEffect } from "react";
import { Bell, ChevronDown, Eye, LogOut, Clock, Menu } from "lucide-react";
import { useAuth } from "../auth";
import { useNavigate } from "react-router";
import * as S from "./layout/Header.styles";
import { getRoleDisplayName, getRoleInitial } from "../../core/utils/authUtils";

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
	const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
	const [currentTime, setCurrentTime] = useState(new Date());
	const navigate = useNavigate();
	const { user } = useAuth();

	useEffect(() => {
		const timer = setInterval(() => setCurrentTime(new Date()), 1000);
		return () => clearInterval(timer);
	}, []);

	if (!user) return null;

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
				<div className="flex items-center gap-2 px-4 py-2 bg-secondary/30 rounded-lg border border-border hidden md:flex">
					<Clock size={14} className="text-primary" />
					<span className="text-[11px] font-semibold text-foreground tracking-widest tabular-nums">
						{formatTime(currentTime)}
					</span>
				</div>

				<div className="flex items-center gap-2 sm:gap-4">
					{showNotifications && (
						<button className="relative p-2 hover:bg-destructive/10 rounded-lg text-muted-foreground transition-colors group">
							<Bell size={18} className="group-hover:text-destructive" />
							<span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-destructive rounded-full border-2 border-white"></span>
						</button>
					)}
				</div>
			</div>
		</S.Header>
	);
};

export default Header;
