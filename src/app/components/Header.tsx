import { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClock, faBars } from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../auth";
import * as S from "./layout/Header.styles";
import ThemeToggle from "./ui/ThemeToggle";
import {
	useCreateUserLogMutation,
	useGetUserLogStatusQuery,
} from "@/features/users/api/userLogApi";
import NotificationPopover from "@/features/notifications/components/NotificationPopover";
import { usePageTabs } from "../context/PageTabsContext";
import { useConfirm } from "../hooks/useConfirm";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "./ui/select";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { cn } from "./ui/utils";
import { useIsMobile } from "./ui/use-mobile";
import { InfoTooltip } from "./ui/tooltip";

interface HeaderProps {
	showNotifications: boolean;
	showProfile: boolean;
	onOpenMessages?: () => void;
	onMenuClick?: () => void;
	hideMenu?: boolean;
}

const Header = ({
	showNotifications,
	showProfile,
	onOpenMessages,
	onMenuClick,
	hideMenu,
}: HeaderProps) => {
	const [currentTime, setCurrentTime] = useState(new Date());
	const { user, logout, isAuthenticated } = useAuth();
	const [createUserLog] = useCreateUserLogMutation();
	const { data: status } = useGetUserLogStatusQuery(undefined, {
		skip: !isAuthenticated || user?.staff_type === "admin",
	});

	const confirm = useConfirm();

	const handleTimeOut = async () => {
		const confirmed = await confirm({
			title: "End Shift",
			message:
				"Are you sure you want to log time out and end your current shift?",
			type: "warning",
			confirmText: "Log Time Out",
		});
		if (!confirmed) return;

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

	const showThemeToggle = user.staff_type !== "inventory_manager";
	const isTimedIn = user.staff_type === "admin" || status?.is_timed_in === true;

	const isMobile = useIsMobile();
	const { tabs, activeTab, setActiveTab } = usePageTabs();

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
			{!hideMenu && (
				<S.MobileHamburger onClick={onMenuClick}>
					<FontAwesomeIcon icon={faBars} className="text-lg" />
				</S.MobileHamburger>
			)}

			<div className="min-w-0 flex-1 pr-2 sm:pr-4 flex items-center gap-4 lg:gap-8">
				{tabs.length > 0 && (
					<div className="flex-1 min-w-0 ml-2 sm:ml-4">
						{isMobile ? (
							<Select value={activeTab} onValueChange={setActiveTab}>
								<SelectTrigger className="h-9 w-full max-w-[200px] bg-background/50 border-border/50 text-[9px] sm:text-[10px] font-black uppercase tracking-widest">
									<SelectValue placeholder="Select Tab" />
								</SelectTrigger>
								<SelectContent>
									{tabs.map((tab) => (
										<SelectItem
											key={tab.id}
											value={tab.id}
											className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest"
										>
											<div className="flex items-center gap-2">
												{tab.icon && (
													<FontAwesomeIcon icon={tab.icon} className="size-3" />
												)}
												{tab.label}
											</div>
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						) : (
							<div className="flex-1 min-w-0">
								<Tabs value={activeTab} onValueChange={setActiveTab}>
									<TabsList className="bg-transparent border-none gap-0.5 h-auto p-0 flex flex-wrap justify-start items-center">
										{tabs.map((tab) => (
											<TabsTrigger
												key={tab.id}
												value={tab.id}
												className={cn(
													"px-2 sm:px-3 py-2 text-[8px] sm:text-[9px] font-bold uppercase tracking-wider transition-all duration-200 border-b-2 rounded-none whitespace-nowrap",
													activeTab === tab.id
														? "border-primary text-primary bg-primary/5"
														: "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50",
												)}
											>
												{tab.icon && (
													<FontAwesomeIcon
														icon={tab.icon}
														className="mr-1.5 hidden sm:inline text-[10px]"
													/>
												)}
												{tab.label}
											</TabsTrigger>
										))}
									</TabsList>
								</Tabs>
							</div>
						)}
					</div>
				)}
			</div>

			<div className="flex items-center gap-2 sm:gap-6">
				{/* System Clock */}
				<InfoTooltip content="Real-time system synchronization.">
					<div className="flex items-center gap-2 px-4 py-2 bg-secondary/30 rounded-lg border border-border hidden lg:flex cursor-help">
						<FontAwesomeIcon icon={faClock} className="text-primary text-xs" />
						<span className="text-[10px] sm:text-[11px] font-semibold text-foreground tracking-widest tabular-nums">
							{formatTime(currentTime)}
						</span>
					</div>
				</InfoTooltip>

				{user.staff_type !== "admin" && isTimedIn && (
					<InfoTooltip content="End your current shift and log out of the system.">
						<button
							onClick={handleTimeOut}
							className="flex items-center gap-2 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg border border-red-100 hover:bg-red-100 transition-colors"
						>
							<span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider">
								Log Time Out
							</span>
						</button>
					</InfoTooltip>
				)}

				<div className="flex items-center gap-2 sm:gap-4">
					{showThemeToggle && (
						<div className="hidden lg:flex">
							<InfoTooltip content="Toggle between light and dark mode appearance.">
								<div>
									<ThemeToggle />
								</div>
							</InfoTooltip>
						</div>
					)}
					{showNotifications && (
						<InfoTooltip content="Access system alerts, restock updates, and security logs.">
							<div>
								<NotificationPopover />
							</div>
						</InfoTooltip>
					)}

					{showProfile && (
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<button className="flex items-center gap-2 outline-none focus:ring-0">
									<Avatar className="h-8 w-8 ring-1 ring-border">
										<AvatarFallback className="bg-primary/10 text-primary text-[10px] font-bold">
											{user?.firstname?.[0]}
											{user?.lastname?.[0]}
										</AvatarFallback>
									</Avatar>
									<div className="hidden md:block text-left">
										<p className="text-[10px] font-bold text-foreground">
											{user?.firstname} {user?.lastname}
										</p>
										<p className="text-[8px] text-muted-foreground uppercase font-medium">
											{user?.staff_type}
										</p>
									</div>
								</button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end" className="w-56 mt-2">
								<DropdownMenuLabel>My Account</DropdownMenuLabel>
								<DropdownMenuSeparator />
								<DropdownMenuItem
									onClick={() => (window.location.href = "/profile")}
								>
									Profile Settings
								</DropdownMenuItem>
								{isTimedIn &&
									!["admin", "logistics"].includes(user.staff_type) && (
										<DropdownMenuItem onClick={handleTimeOut}>
											Log Time Out
										</DropdownMenuItem>
									)}
								<DropdownMenuSeparator />
								<DropdownMenuItem
									onClick={() => logout()}
									className="text-red-600"
								>
									Sign Out
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					)}
				</div>
			</div>
		</S.Header>
	);
};

export default Header;
