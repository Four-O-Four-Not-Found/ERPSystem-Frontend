import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useLocation } from "react-router";
import { Menu, ChevronLeft, ChevronDown, Eye, LogOut, Settings } from "lucide-react";
import { useAuth } from "../auth";
import { useNavigate } from "react-router";
import * as S from "./layout/Sidebar.styles";
import { getRoleDisplayName, getRoleInitial } from "../../core/utils/authUtils";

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

	const isEffectiveCollapsed = mobileOpen ? false : collapsed;

	if (!user) return null;

	return (
		<motion.aside
			onPan={(e, info) => {
				if (info.offset.x < -50 && mobileOpen) {
					onToggle();
				}
			}}
		>
			<S.Sidebar $collapsed={isEffectiveCollapsed} $mobileOpen={mobileOpen}>
				<S.SidebarHeader $collapsed={isEffectiveCollapsed}>
					<S.LogoContainer $collapsed={isEffectiveCollapsed}>
						{!isEffectiveCollapsed && (
							<S.LogoImage
								src={
									user.staff_type === "logistics"
										? "/others/favicon.svg"
										: "/others/favicon.ico"
								}
								alt="WareSense logo"
								$plain={user.staff_type === "logistics"}
							/>
						)}
						{!isEffectiveCollapsed && (
							<div>
								<S.LogoText>WareSense</S.LogoText>
							</div>
						)}
					</S.LogoContainer>
					<div className="flex items-center gap-2">
						<button
							onClick={onToggle}
							className="rounded-lg p-2 text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
						>
							{isEffectiveCollapsed ? (
								<Menu size={20} />
							) : (
								<ChevronLeft size={20} />
							)}
						</button>
					</div>
				</S.SidebarHeader>

				<S.NavContainer>
					{navItems.map((item) => {
						const Icon = item.icon;
						const isActive = location.pathname === item.path;
						return (
							<S.StyledNavLink
								key={item.path}
								to={item.path}
								$active={isActive}
							>
								<Icon size={20} />
								{!isEffectiveCollapsed && <span>{item.label}</span>}
							</S.StyledNavLink>
						);
					})}
				</S.NavContainer>

				{!isEffectiveCollapsed && (
					<S.UserProfileCard>
						<div className="relative">
							<S.RoleButton
								onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
							>
								<S.Avatar>{getRoleInitial(user.staff_type)}</S.Avatar>
								<div className="min-w-0 flex-1 text-left">
									<S.UserName>
										{`${user.firstname} ${user.lastname}`.trim()}
									</S.UserName>
									<S.UserRole>{getRoleDisplayName(user.staff_type)}</S.UserRole>
								</div>
								<S.RoleChevron size={16} />
							</S.RoleButton>

							{roleDropdownOpen && (
								<>
									<div
										className="fixed inset-0 z-10"
										onClick={() => setRoleDropdownOpen(false)}
									/>
									<S.DropdownMenu $direction="up">
										{user.staff_type === "admin" && (
											<S.DropdownItem
												onClick={() => {
													navigate("/admin/settings");
													setRoleDropdownOpen(false);
												}}
											>
												<Settings size={16} />
												System Settings
											</S.DropdownItem>
										)}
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
		</motion.aside>
	);
};

export default Sidebar;
