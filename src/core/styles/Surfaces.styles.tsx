import React from "react";
import { motion } from "motion/react";
import styled from "@emotion/styled";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { cn } from "../../app/components/ui/utils";

export const UnifiedCard = styled.div<{ padding?: string; elevated?: boolean }>`
	background-color: ${(props) =>
		props.theme.mode === "light"
			? props.theme.colors.white
			: props.theme.colors.card};
	backdrop-filter: blur(16px);
	-webkit-backdrop-filter: blur(16px);
	border-radius: 1rem;
	border: 1px solid ${(props) => props.theme.colors.border};
	padding: ${(props) => props.padding || "1rem"};
	cursor: pointer;

	@media (min-width: 1024px) {
		padding: ${(props) => props.padding || "1.25rem"};
	}
	transition: ${(props) => props.theme.transitions.default};
	container-type: inline-size;
	min-width: min-content;
	box-shadow: ${(props) =>
		props.elevated
			? props.theme.mode === "dark"
				? "0 24px 48px rgba(0, 0, 0, 0.6)"
				: "0 24px 48px rgba(8, 28, 61, 0.12)"
			: props.theme.mode === "dark"
				? "0 12px 32px rgba(0, 0, 0, 0.4)"
				: "0 12px 32px rgba(8, 28, 61, 0.08)"};
	overflow: hidden;
	flex-shrink: 0;

	&:hover {
		filter: brightness(1.02);
		${(props) => props.elevated && "transform: translateY(-2px);"}
	}
`;

export const InteractiveCard = styled(UnifiedCard)`
	cursor: pointer;
	border-color: ${(props) => props.theme.colors.border};
	background-color: ${(props) =>
		props.theme.mode === "dark"
			? "rgba(255, 255, 255, 0.01)"
			: props.theme.colors.white};

	&:hover {
		background-color: ${(props) =>
			props.theme.mode === "dark" ? "rgba(255, 255, 255, 0.03)" : "#f7fafe"};
		border-color: ${(props) => props.theme.colors.primary}44;
		transform: translateX(4px);
	}

	&:active {
		transform: scale(0.98);
	}
`;

const StatCardWrapper = styled(UnifiedCard)`
	display: flex;
	flex-direction: column;
	gap: 1rem;
	background-color: ${(props) =>
		props.theme.mode === "dark"
			? "rgba(255, 255, 255, 0.02)"
			: props.theme.colors.white};
	padding: 1rem;
	animation: slideInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
	min-width: 0;
	width: 100%;
	container-type: inline-size;

	@media (max-width: 1024px) {
		justify-content: space-between;
	}

	@media (min-width: 1024px) {
		padding: 1.25rem;
	}

	&:hover {
		background-color: ${(props) =>
			props.theme.mode === "dark" ? "rgba(255, 255, 255, 0.04)" : "#f7fafe"};
		border-color: ${(props) => props.theme.colors.primary}44;
		transform: scale(1.02);
	}

	@keyframes slideInUp {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.label {
		font-size: 0.625rem;
		color: ${(props) => props.theme.colors.mutedForeground};
		font-weight: 900;
		text-transform: uppercase;
		letter-spacing: 0.15em;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.value {
		font-size: clamp(0.75rem, 16cqw, 1.75rem);
		font-weight: 700;
		color: ${(props) => props.theme.colors.foreground};
		margin-top: 0.5rem;
		letter-spacing: -0.02em;
		line-height: 1.1;
		white-space: nowrap;
	}
`;

const MotionStatCardWrapper = motion(StatCardWrapper);

interface StatCardProps {
	title?: string;
	value?: string | number;
	icon?: any;
	trend?: {
		value: number;
		isUp: boolean;
		label?: string;
	};
	trendIcon?: any;
	description?: string;
	color?: string;
	className?: string;
	elevated?: boolean;
	padding?: string;
	children?: React.ReactNode;
	onClick?: () => void;
}

export const StatCard = ({
	title,
	value,
	trend,
	trendIcon: TrendIcon,
	icon: Icon,
	description,
	color,
	children,
	...props
}: StatCardProps) => {
	const displayTitle = React.useMemo(() => {
		if (!title) return "";
		const words = title.split(" ");
		if (words.length === 1) return title;

		const mappings: { [key: string]: string } = {
			"Institutional Liquidity": "Liquidity",
			"Accounts Receivable": "Inflow",
			"Accounts Payable": "Liability",
			"Net Revenue": "Revenue",
			"Active Inventory": "Stocks",
			"Low Stock": "Low",
			"Stock Outage": "Out",
			"In Stock": "Healthy",
			"Total Active": "Total",
		};

		return mappings[title] || words[0];
	}, [title]);

	return (
		<MotionStatCardWrapper
			whileTap={{ scale: 0.97, backgroundColor: "rgba(0,0,0,0.05)" }}
			{...props}
		>
			{children || (
				<>
					<div className="flex items-center justify-between">
						<span className="label sm:hidden">{displayTitle}</span>
						<span className="label hidden sm:block">{title}</span>
						{Icon && (
							<div className="text-mutedForeground opacity-30">
								{typeof Icon === "function" ? (
									<Icon size={16} />
								) : (
									<FontAwesomeIcon icon={Icon} style={{ fontSize: "16px" }} />
								)}
							</div>
						)}
					</div>
					<div className="flex flex-col gap-1">
						<div className="value text-base sm:text-2xl lg:text-[1.75rem]">
							{value}
						</div>
						{trend && (
							<div className="flex items-center gap-1.5 mt-0.5">
								<span
									className={cn(
										"text-[8px] sm:text-[9px] font-black uppercase tracking-widest",
										trend.isUp ? "text-emerald-500" : "text-rose-500",
									)}
								>
									{trend.isUp ? "+" : "-"}
									{trend.value}%
								</span>
							</div>
						)}
					</div>
				</>
			)}
		</MotionStatCardWrapper>
	);
};

export const Badge = styled.span<{
	variant?:
		| "success"
		| "warning"
		| "danger"
		| "info"
		| "default"
		| "error"
		| "primary"
		| "secondary";
}>`
	display: inline-flex;
	align-items: center;
	gap: 0.375rem;
	padding: 0.3rem 0.75rem;
	font-size: 0.6rem;
	font-weight: 900;
	border-radius: 9999px;
	text-transform: uppercase;
	letter-spacing: 0.08em;
	transition: all 0.3s ease;
	backdrop-filter: blur(4px);

	${(props) => {
		const variant = props.variant || "default";

		let color: string;
		if (variant === "default") {
			color = props.theme.colors.mutedForeground;
		} else if (variant === "danger" || variant === "error") {
			color = props.theme.colors.status.error;
		} else if (variant === "primary") {
			color = props.theme.colors.primary;
		} else if (variant === "secondary") {
			color = props.theme.colors.mutedForeground;
		} else if (
			variant === "success" ||
			variant === "warning" ||
			variant === "info"
		) {
			color = props.theme.colors.status[variant];
		} else {
			color = props.theme.colors.mutedForeground;
		}

		return `
      background-color: ${color}15;
      color: ${color};
      border: 1px solid ${color}30;
    `;
	}}
`;

export const GlassPanel = styled.div`
	background: ${(props) => props.theme.colors.glassBackground};
	backdrop-filter: blur(16px);
	-webkit-backdrop-filter: blur(16px);
	border: 1px solid ${(props) => props.theme.colors.glassBorder};
	border-radius: 1.5rem;
	box-shadow: ${(props) =>
		props.theme.mode === "dark"
			? "0 8px 32px rgba(0, 0, 0, 0.4)"
			: "0 8px 32px rgba(8, 28, 61, 0.08)"};
`;

export const Card = UnifiedCard; // Alias for backward compatibility

export const StandardDetailRow = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 1rem 0;
	border-bottom: 1px solid ${(props) => props.theme.colors.border};

	&:last-child {
		border-bottom: none;
	}

	.label {
		font-size: 0.75rem;
		font-weight: 900;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: ${(props) => props.theme.colors.mutedForeground};
		flex-shrink: 0;
	}

	.value {
		font-size: 0.875rem;
		font-weight: 600;
		color: ${(props) => props.theme.colors.foreground};
		text-align: right;
		&.mono {
			font-family: ${(props) => props.theme.typography.monoFamily};
		}
	}
`;

export const StandardGridRow = styled.div`
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	gap: 1.5rem;
	padding: 1rem 0;
	border-bottom: 1px solid ${(props) => props.theme.colors.border};

	&:last-child {
		border-bottom: none;
	}

	.field {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.label {
		font-size: 0.625rem;
		font-weight: 950;
		text-transform: uppercase;
		letter-spacing: 0.15em;
		color: ${(props) => props.theme.colors.mutedForeground};
	}

	.value {
		font-size: 0.875rem;
		font-weight: 600;
		color: ${(props) => props.theme.colors.foreground};
		word-break: break-all;
		&.mono {
			font-family: ${(props) => props.theme.typography.monoFamily};
		}
	}
`;

export const Table = styled.table`
	width: 100%;
	border-collapse: collapse;
	text-align: left;
`;

export const Th = styled.th`
	padding: 1rem;
	font-size: 0.625rem;
	font-weight: 950;
	text-transform: uppercase;
	letter-spacing: 0.15em;
	color: ${(props) => props.theme.colors.mutedForeground};
	border-bottom: 1px solid ${(props) => props.theme.colors.border};
`;

export const Td = styled.td`
	padding: 1rem;
	font-size: 0.875rem;
	border-bottom: 1px solid ${(props) => props.theme.colors.border};
	color: ${(props) => props.theme.colors.foreground};
`;
