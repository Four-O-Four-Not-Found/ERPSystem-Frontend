import styled from "@emotion/styled";

export const TableRoot = styled.div`
	display: flex;
	flex-direction: column;
	height: 100%;
	width: 100%;
	background-color: ${(props) =>
		props.theme.mode === "dark"
			? "rgba(18, 30, 48, 0.94)"
			: props.theme.colors.card};
	backdrop-filter: blur(20px);
	-webkit-backdrop-filter: blur(20px);
	overflow: hidden;
	border: 1px solid ${(props) => props.theme.colors.border};
	border-radius: 0.9rem;
	transition: ${(props) => props.theme.transitions.default};
	box-shadow: ${(props) =>
		props.theme.mode === "dark"
			? "0 24px 48px rgba(0, 0, 0, 0.5)"
			: "0 24px 48px rgba(15, 23, 42, 0.08)"};
`;

export const Toolbar = styled.div`
	padding: 0.75rem 0.9rem;
	border-bottom: 1px solid ${(props) => props.theme.colors.border};
	background-color: transparent;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	gap: 1.5rem;
	flex-shrink: 0;

	@media (min-width: 640px) {
		flex-direction: row;
		flex-wrap: wrap;
		align-items: center;
	}
`;

export const StickyHeader = styled.thead<{ $dense?: boolean }>`
	position: sticky;
	top: 0;
	z-index: 10;
	background-color: ${(props) =>
		props.theme.mode === "dark"
			? "rgba(15, 26, 42, 0.96)"
			: "rgba(255, 255, 255, 0.88)"};
	backdrop-filter: blur(12px);
	border-bottom: 1px solid ${(props) => props.theme.colors.border};

	th {
		padding: ${(props: any) =>
			props.$dense ? "0.75rem 0.65rem" : "1.25rem 1.5rem"};
	}
`;

export const TableRow = styled.tr<{ $isSelected?: boolean; $dense?: boolean }>`
	transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
	cursor: pointer;
	border-bottom: 1px solid ${(props) => props.theme.colors.border};
	background-color: ${(props) => {
		if (props.$isSelected) return props.theme.colors.primary + "15";
		return "transparent";
	}};

	&:hover {
		background-color: ${(props) =>
			props.theme.mode === "dark"
				? "rgba(120, 167, 255, 0.04)"
				: "rgba(8, 28, 61, 0.02)"};
	}

	td {
		padding: ${(props: any) =>
			props.$dense ? "0.5rem 0.65rem" : "0.65rem 0.65rem"};
		@media (min-width: 1024px) {
			padding: ${(props: any) =>
				props.$dense ? "0.5rem 0.9rem" : "0.75rem 0.9rem"};
		}
	}
`;

export const ExpandedRow = styled.tr`
	border-bottom: 1px solid ${(props) => props.theme.colors.border};
	background-color: ${(props) =>
		props.theme.mode === "dark"
			? "rgba(15, 26, 42, 0.88)"
			: "rgba(0, 0, 0, 0.01)"};
	animation: fadeIn 0.3s ease-out;

	@keyframes fadeIn {
		from {
			opacity: 0;
			transform: translateY(-4px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
`;

export const TableCellContent = styled.span`
	font-size: 0.875rem;
	font-weight: 500;
	color: ${(props) => props.theme.colors.foreground};
	transition: color 0.3s ease;

	tr:hover & {
		color: ${(props) => props.theme.colors.primary};
	}
`;

export const Footer = styled.div`
	padding: 0.75rem 0.9rem;
	border-top: 1px solid ${(props) => props.theme.colors.border};
	background-color: transparent;
	display: flex;
	flex-direction: column;
	gap: 1rem;
	flex-shrink: 0;

	@media (min-width: 640px) {
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
	}
`;
