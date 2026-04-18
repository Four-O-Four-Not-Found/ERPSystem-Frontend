import { useState, useEffect } from "react";
import { Bell, ChevronDown, Eye, LogOut, Clock, Menu } from "lucide-react";
import { useAuth } from "../auth";
import { useNavigate } from "react-router";
import * as S from "./Layout.styles";
import { getRoleDisplayName, getRoleInitial } from "../../core/utils/authUtils";

interface HeaderProps {
	title: string;
	subtitle: string;
	showNotifications: boolean;
	showProfile: boolean;
	onOpenMessages?: () => void;
	onMenuClick?: () => void;
}

const Header = ({ title, subtitle, showNotifications, showProfile, onOpenMessages, onMenuClick }: HeaderProps) => {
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
			hour12: false 
		});
	};

	return (
		<S.Header>
			<S.MobileHamburger onClick={onMenuClick}>
				<Menu size={20} />
			</S.MobileHamburger>
			
			<div className="min-w-0 flex-1 pr-4">
				<div className="truncate text-[10px] font-black text-slate-900 uppercase tracking-[0.2em]">
					{title}
				</div>
				<div className="truncate text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
					{subtitle}
				</div>
			</div>

			<div className="flex items-center gap-6">
				{/* System Clock */}
				<div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100 hidden md:flex">
					<Clock size={14} className="text-blue-500" />
					<span className="text-[11px] font-black text-slate-700 tracking-widest tabular-nums">
						{formatTime(currentTime)}
					</span>
				</div>

				<div className="flex items-center gap-2 sm:gap-4">
					{showNotifications && (
						<button className="relative p-2 hover:bg-red-50 rounded-lg text-slate-600 transition-colors">
							<Bell size={18} />
							<span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full border-2 border-white"></span>
						</button>
					)}
					
					{showProfile && (
						<div className="relative">
							<S.RoleButton
								onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
							>
								<S.Avatar>{getRoleInitial(user.staff_type)}</S.Avatar>
								<div className="hidden min-w-0 text-left sm:block">
									<div className="text-[11px] font-black text-slate-900 truncate uppercase tracking-tight">
										{`${user.firstname} ${user.lastname}`.trim()}
									</div>
									<div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
										{getRoleDisplayName(user.staff_type)}
									</div>
								</div>
								<ChevronDown size={14} className="text-slate-400" />
							</S.RoleButton>

							{roleDropdownOpen && (
								<>
									<div
										className="fixed inset-0 z-10"
										onClick={() => setRoleDropdownOpen(false)}
									/>
									<S.DropdownMenu $alignment="right">
										<S.DropdownItem
											onClick={() => {
												navigate("/profile");
												setRoleDropdownOpen(false);
											}}
										>
											<Eye size={16} />
											View Profile
										</S.DropdownItem>
										<S.DropdownItem
											$variant="danger"
											onClick={() => {
												navigate("/loading?mode=logout");
												setRoleDropdownOpen(false);
											}}
										>
											<LogOut size={16} />
											Sign out
										</S.DropdownItem>
									</S.DropdownMenu>
								</>
							)}
						</div>
					)}
				</div>
			</div>
		</S.Header>
	);
};

export default Header;
