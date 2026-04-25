import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useLocation } from "react-router";
import {
	faBars,
	faChevronLeft,
	faChevronDown,
	faEye,
	faRightFromBracket,
	faGear,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useAuth } from "../auth";
import { useNavigate } from "react-router";
import * as S from "./layout/Sidebar.styles";
import { getRoleDisplayName, getRoleInitial } from "../../core/utils/authUtils";
import { cn } from "../../app/components/ui/utils";

interface SidebarProps {
	collapsed: boolean;
	mobileOpen?: boolean;
	onToggle: () => void;
	navItems: any[];
}

const MotionDropdownMenu = motion(S.DropdownMenu);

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
					{!isEffectiveCollapsed && (
						<S.LogoContainer $collapsed={isEffectiveCollapsed}>
							<S.LogoImage
								src={
									user.staff_type === "logistics"
										? "/others/favicon.ico"
										: "/others/favicon.ico"
								}
								alt="WareSense logo"
								$plain={user.staff_type === "logistics"}
							/>
							<div>
								<S.LogoText>WareSense</S.LogoText>
							</div>
						</S.LogoContainer>
					)}
					<button
						onClick={onToggle}
						className={cn(
							"rounded-lg p-2 text-foreground transition-colors hover:bg-primary/10 hover:text-primary",
							isEffectiveCollapsed && "w-full flex justify-center",
						)}
					>
						{isEffectiveCollapsed ? (
							<FontAwesomeIcon icon={faBars} className="text-lg" />
						) : (
							<FontAwesomeIcon icon={faChevronLeft} className="text-lg" />
						)}
					</button>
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
								$collapsed={isEffectiveCollapsed}
							>
								<FontAwesomeIcon icon={item.icon} className="text-lg" />
								{!isEffectiveCollapsed && <span>{item.label}</span>}
							</S.StyledNavLink>
						);
					})}
				</S.NavContainer>

				<S.UserProfileCard $collapsed={isEffectiveCollapsed}>
					<div className="relative">
						<S.RoleButton
							onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
							$collapsed={isEffectiveCollapsed}
						>
							<S.Avatar>{getRoleInitial(user.staff_type)}</S.Avatar>
							{!isEffectiveCollapsed && (
								<div className="min-w-0 flex-1 text-left">
									<S.UserName>{user.username}</S.UserName>
									<S.UserRole>{getRoleDisplayName(user.staff_type)}</S.UserRole>
								</div>
							)}
							{!isEffectiveCollapsed && (
								<FontAwesomeIcon
									icon={faChevronDown}
									className={cn(
										"ml-auto text-xs transition-transform opacity-40",
										roleDropdownOpen && "rotate-180",
									)}
								/>
							)}
						</S.RoleButton>

						<AnimatePresence>
							{roleDropdownOpen && (
								<>
									<div
										className="fixed inset-0 z-10"
										onClick={() => setRoleDropdownOpen(false)}
									/>
									<MotionDropdownMenu
										initial={{ opacity: 0, scale: 0.95, y: 10 }}
										animate={{ opacity: 1, scale: 1, y: 0 }}
										exit={{ opacity: 0, scale: 0.95, y: 10 }}
										transition={{ duration: 0.2, ease: "easeOut" }}
										$direction="up"
										$alignment={isEffectiveCollapsed ? "left" : "left"}
										style={
											isEffectiveCollapsed
												? { left: "100%", bottom: "0", marginLeft: "0.5rem" }
												: {}
										}
									>
										{user.staff_type === "admin" && (
											<S.DropdownItem
												onClick={() => {
													navigate("/admin/settings");
													setRoleDropdownOpen(false);
												}}
											>
												<FontAwesomeIcon icon={faGear} className="w-4" />
												System Settings
											</S.DropdownItem>
										)}
										<S.DropdownItem
											onClick={() => {
												navigate("/profile");
												setRoleDropdownOpen(false);
											}}
										>
											<FontAwesomeIcon icon={faEye} className="w-4" />
											View Profile
										</S.DropdownItem>
										<S.DropdownItem
											$variant="danger"
											onClick={() => {
												navigate("/loading?mode=logout");
												setRoleDropdownOpen(false);
											}}
										>
											<FontAwesomeIcon
												icon={faRightFromBracket}
												className="w-4"
											/>
											Sign out
										</S.DropdownItem>
									</MotionDropdownMenu>
								</>
							)}
						</AnimatePresence>
					</div>
				</S.UserProfileCard>
				{!isEffectiveCollapsed && (
					<S.SidebarFooter $collapsed={isEffectiveCollapsed}>
						<S.DeveloperLink
							href="https://github.com/orgs/Four-O-Four-Not-Found"
							target="_blank"
							rel="noopener noreferrer"
						>
							<span>Developed by</span>
							404: Not Found
						</S.DeveloperLink>
					</S.SidebarFooter>
				)}
			</S.Sidebar>
		</motion.aside>
	);
};

export default Sidebar;
