import styled from "@emotion/styled";

export const SectionHeader = styled.h3`
	font-size: 0.625rem;
	font-weight: 900;
	text-transform: uppercase;
	letter-spacing: 0.3em;
	color: #94a3b8;
	margin-bottom: 1.5rem;
`;

export const ReportHeader = styled.div`
	padding: 1.25rem 1.5rem;
	border-bottom: 1px solid ${(props) => props.theme.colors.border};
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
          background-color: #ECFDF5;
          color: #059669;
        `;
			case "pending":
			case "ongoing":
				return `
          background-color: #FFFBEB;
          color: #D97706;
        `;
			case "rejected":
			case "void":
				return `
          background-color: #FEF2F2;
          color: #DC2626;
        `;
			default:
				return `
          background-color: ${props.theme.colors.background};
          color: ${props.theme.colors.mutedForeground};
        `;
		}
	}}
`;

export const KPICard = styled.div`
	display: flex;
	align-items: center;
	padding: 1.5rem;
	background-color: ${(props) => props.theme.colors.card};
	backdrop-filter: blur(20px);
	border: 1px solid ${(props) => props.theme.colors.border};
	border-radius: 1rem;
	box-shadow: ${(props) => props.theme.shadows.sm};
	transition:
		transform 0.2s ease,
		box-shadow 0.2s ease;

	&:hover {
		transform: translateY(-2px);
		box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
	}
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

export const ChartCard = styled.div`
	background-color: ${(props) => props.theme.colors.card};
	backdrop-filter: blur(20px);
	border: 1px solid ${(props) => props.theme.colors.border};
	border-radius: 1.5rem;
	padding: 1.5rem;
	box-shadow: ${(props) => props.theme.shadows.sm};
`;

export const ReportCard = styled.div`
	background-color: ${(props) => props.theme.colors.card};
	backdrop-filter: blur(20px);
	border: 1px solid ${(props) => props.theme.colors.border};
	border-radius: 1.5rem;
	overflow: hidden;
	box-shadow: ${(props) => props.theme.shadows.sm};
`;

export const ReportIconBox = styled.div<{ color?: string }>`
	width: 2.75rem;
	height: 2.75rem;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 1rem;
	flex-shrink: 0;

	${(props: any) => {
		switch (props.color) {
			case "blue":
				return "background-color: #EFF6FF; color: #2563EB;";
			case "purple":
				return "background-color: #FAF5FF; color: #9333EA;";
			case "green":
				return "background-color: #ECFDF5; color: #059669;";
			case "orange":
				return "background-color: #FFF7ED; color: #EA580C;";
			default:
				return "background-color: #F8FAFC; color: #475569;";
		}
	}}
`;
