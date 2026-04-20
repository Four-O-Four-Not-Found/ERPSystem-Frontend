import { useState } from "react";
import { useLocation } from "react-router";
import { Menu, ChevronLeft, ChevronDown, Eye, LogOut } from "lucide-react";
import { useAuth } from "../auth";
import { useNavigate } from "react-router";
import * as S from "./layout/Sidebar.styles";
import { getRoleDisplayName, getRoleInitial } from "../../core/utils/authUtils";
import ThemeToggle from "./ui/ThemeToggle";

interface SidebarProps {
	collapsed: boolean;
	mobileOpen?: boolean;
	onToggle: () => void;
	navItems: any[];
}

const Sidebar = ({
	collapsed,
	mobileOpen,
	onToggle,
	navItems,
}: SidebarProps) => {
	const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
	const location = useLocation();
	const navigate = useNavigate();
	const { user, logout } = useAuth();

	if (!user) return null;

	return (
		<S.Sidebar $collapsed={collapsed} $mobileOpen={mobileOpen}>
			<S.SidebarHeader $collapsed={collapsed}>
				{!collapsed && (
					<S.LogoContainer>
						<S.LogoImage src="/others/favicon.svg" alt="WareSense logo" />
						<div>
							<span className="block font-black text-white text-sm xl:text-base uppercase tracking-widest">
								WareSense
							</span>
						</div>
					</S.LogoContainer>
				)}
				<div className="flex items-center gap-2">
					<ThemeToggle />
					<button
						onClick={onToggle}
						className="p-2 hover:bg-white/10 rounded-lg text-white transition-colors"
					>
						{collapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
					</button>
				</div>
			</S.SidebarHeader>

			<S.NavContainer>
				{navItems.map((item) => {
					const Icon = item.icon;
					const isActive = location.pathname === item.path;
					return (
						<S.StyledNavLink key={item.path} to={item.path} $active={isActive}>
							<Icon size={20} />
							{!collapsed && <span>{item.label}</span>}
						</S.StyledNavLink>
					);
				})}
			</S.NavContainer>

			{!collapsed && (
				<S.UserProfileCard>
					<div className="relative">
						<S.RoleButton
							onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
						>
							<S.Avatar>{getRoleInitial(user.staff_type)}</S.Avatar>
							<div className="min-w-0 flex-1 text-left">
								<div className="text-sm font-semibold text-white truncate truncate tracking-tight">
									{`${user.firstname} ${user.lastname}`.trim()}
								</div>
								<div className="text-[10px] font-medium text-white/60 uppercase tracking-widest">
									{getRoleDisplayName(user.staff_type)}
								</div>
							</div>
							<ChevronDown size={16} className="text-white/40" />
						</S.RoleButton>

						{roleDropdownOpen && (
							<>
								<div
									className="fixed inset-0 z-10"
									onClick={() => setRoleDropdownOpen(false)}
								/>
								<S.DropdownMenu $direction="up">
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
				</S.UserProfileCard>
			)}
		</S.Sidebar>
	);
};

export default Sidebar;
