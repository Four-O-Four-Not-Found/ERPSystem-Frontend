import styled from "@emotion/styled";
import { UnifiedCard, StatCard, Badge, StandardDetailRow } from "../../core/styles/Surfaces.styles";

export const DashboardScope = styled.div`
	height: 100%;
`;

export const SectionHeader = styled.h3`
	font-size: 0.7rem;
	font-weight: 900;
	text-transform: uppercase;
	letter-spacing: 0.24em;
	color: ${(props) => props.theme.mode === "dark" ? "#9fb2cc" : "#5f738c"};
	margin-bottom: 1rem;
`;

export const ReportHeader = styled.div`
	padding: 0.9rem 1rem;
	border-bottom: 1px solid ${(props) => props.theme.colors.border};
	background-color: ${(props) => props.theme.colors.glassBackground};
`;

export const StyledTable = styled.table`
	width: 100%;
	border-collapse: collapse;
	font-size: 0.875rem;

	thead th {
		text-align: left;
		padding: 0.55rem 1rem;
		font-size: 0.625rem;
		font-weight: 900;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: ${(props) => props.theme.colors.mutedForeground};
		background-color: ${(props) => props.theme.colors.background}80;
		border-bottom: 1px solid ${(props) => props.theme.colors.border};
	}

	tbody td {
		padding: 0.7rem 1rem;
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
	padding: 0.9rem;
	min-width: 0;
	animation: none; // Disabling individual animations for a cleaner look
`;

export const KPIIconWrapper = styled.div`
	width: 2.5rem;
	height: 2.5rem;
	display: flex;
	align-items: center;
	justify-content: center;
	background-color: ${(props) => props.theme.colors.background};
	border: 1px solid ${(props) => props.theme.colors.border};
	border-radius: 0.8rem;
	color: ${(props) => props.theme.colors.primary};
	flex-shrink: 0;
`;

export const ChartCard = styled(UnifiedCard)`
	padding: 1rem;
`;

export const ReportCard = styled(UnifiedCard)`
	padding: 0;
	border-radius: 1rem;
`;

export const ReportIconBox = styled.div<{ color?: string }>`
	width: 2.25rem;
	height: 2.25rem;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 0.8rem;
	flex-shrink: 0;
	background-color: ${(props: any) =>
		props.color && (props.theme.colors as any)[props.color] ? `${(props.theme.colors as any)[props.color]}15` : `${props.theme.colors.primary}15`};
	color: ${(props: any) =>
		props.color && (props.theme.colors as any)[props.color] ? (props.theme.colors as any)[props.color] : props.theme.colors.primary};
`;
