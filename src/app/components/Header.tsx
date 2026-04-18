import { useState } from "react";
import { Bell, ChevronDown, Eye, LogOut } from "lucide-react";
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
}

const Header = ({ title, subtitle, showNotifications, showProfile, onOpenMessages }: HeaderProps) => {
	const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
	const navigate = useNavigate();
	const { user, logout } = useAuth();

	if (!user) return null;

	return (
		<S.Header>
			<div className="min-w-0 flex-1 pr-4">
				<div className="truncate text-sm font-black text-slate-900 uppercase tracking-[0.2em]">
					{title}
				</div>
				<div className="truncate text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
					{subtitle}
				</div>
			</div>

			<div className="flex items-center gap-2 sm:gap-4">
				{showNotifications && (
					<button className="relative p-2 hover:bg-red-50 rounded-lg text-slate-600">
						<Bell size={20} />
						<span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
					</button>
				)}
				{showProfile && (
					<div className="relative">
						<S.RoleButton
							onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
						>
							<S.Avatar>{getRoleInitial(user.staff_type)}</S.Avatar>
							<div className="hidden min-w-0 text-left sm:block">
								<div className="text-sm font-medium text-slate-900 truncate">
									{`${user.firstname} ${user.lastname}`.trim()}
								</div>
								<div className="text-xs text-slate-500">
									{getRoleDisplayName(user.staff_type)}
								</div>
							</div>
							<ChevronDown size={16} className="text-slate-400" />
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
		</S.Header>
	);
};

export default Header;
