import styled from "@emotion/styled";
import { UnifiedCard, StatCard, Badge, StandardDetailRow } from "../../core/styles/Surfaces.styles";

export const DashboardScope = styled.div`
	height: 100%;

	${(props) =>
		props.theme.mode === "light" &&
		`
		color: #050a15;

		.text-muted-foreground,
		.text-slate-400,
		.text-slate-500,
		.text-gray-900,
		.text-primary,
		.text-foreground,
		.text-blue-600,
		.text-emerald-600,
		.text-rose-600,
		.text-amber-600 {
			color: #081c3d !important;
		}

		.value,
		h1,
		h2,
		h3,
		h4,
		p,
		span,
		th,
		td,
		label {
			color: inherit;
		}

		.text-slate-900,
		.text-black,
		.text-foreground {
			color: #050a15 !important;
		}
	`}
`;

export const SectionHeader = styled.h3`
	font-size: 0.625rem;
	font-weight: 900;
	text-transform: uppercase;
	letter-spacing: 0.3em;
	color: ${(props) => props.theme.colors.mutedForeground};
	margin-bottom: 1.5rem;
`;

export const ReportHeader = styled.div`
	padding: 1.5rem 2rem;
	border-bottom: 1px solid ${(props) => props.theme.colors.border};
	background-color: ${(props) => props.theme.colors.glassBackground};
`;

export const StyledTable = styled.table`
	width: 100%;
	border-collapse: collapse;
	font-size: 0.875rem;

	thead th {
		text-align: left;
		padding: 0.75rem 1.5rem;
		font-size: 0.625rem;
		font-weight: 900;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: ${(props) => props.theme.colors.mutedForeground};
		background-color: ${(props) => props.theme.colors.background}80;
		border-bottom: 1px solid ${(props) => props.theme.colors.border};
	}

	tbody td {
		padding: 1rem 1.5rem;
		color: ${(props) => props.theme.colors.foreground};
		border-bottom: 1px solid ${(props) => props.theme.colors.border}40;
	}

	tbody tr:last-child td {
		border-bottom: none;
	}

	tbody tr:hover {
		background-color: ${(props) => props.theme.colors.background}80;
	}
`;

export const StatusBadge = styled.span<{ status: string }>`
	padding: 0.25rem 0.625rem;
	border-radius: 9999px;
	font-size: 0.625rem;
	font-weight: 900;
	text-transform: uppercase;
	letter-spacing: 0.05em;

	${(props: any) => {
		switch (props.status.toLowerCase()) {
			case "paid":
			case "instore":
			case "approved":
				return `
          background-color: ${props.theme.colors.success}15;
          color: ${props.theme.colors.success};
        `;
			case "pending":
			case "ongoing":
				return `
          background-color: ${props.theme.colors.warning}15;
          color: ${props.theme.colors.warning};
        `;
			case "rejected":
			case "void":
				return `
          background-color: ${props.theme.colors.danger}15;
          color: ${props.theme.colors.danger};
        `;
			default:
				return `
          background-color: ${props.theme.colors.muted}40;
          color: ${props.theme.colors.mutedForeground};
        `;
		}
	}}
`;

export const KPICard = styled(StatCard)`
	padding: 1.5rem;
	min-width: 0;
	animation: none; // Disabling individual animations for a cleaner look
`;

export const KPIIconWrapper = styled.div`
	width: 3.5rem;
	height: 3.5rem;
	display: flex;
	align-items: center;
	justify-content: center;
	background-color: ${(props) => props.theme.colors.background};
	border: 1px solid ${(props) => props.theme.colors.border};
	border-radius: 1rem;
	color: ${(props) => props.theme.colors.primary};
	flex-shrink: 0;
`;

export const ChartCard = styled(UnifiedCard)`
	padding: 2rem;
`;

export const ReportCard = styled(UnifiedCard)`
	padding: 0;
	border-radius: 2rem;
`;

export const ReportIconBox = styled.div<{ color?: string }>`
	width: 2.75rem;
	height: 2.75rem;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 1rem;
	flex-shrink: 0;
	background-color: ${(props: any) =>
		props.color && (props.theme.colors as any)[props.color] ? `${(props.theme.colors as any)[props.color]}15` : `${props.theme.colors.primary}15`};
	color: ${(props: any) =>
		props.color && (props.theme.colors as any)[props.color] ? (props.theme.colors as any)[props.color] : props.theme.colors.primary};
`;
