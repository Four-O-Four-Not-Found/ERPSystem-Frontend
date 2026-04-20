import styled from "@emotion/styled";
import { Card } from "../../core/styles/BaseComponents.styles";

export const FilterSection = styled(Card)`
	display: flex;
	align-items: center;
	gap: 1rem;
	margin-bottom: 1.5rem;
`;

export const SearchWrapper = styled.div`
	flex: 1;
	position: relative;

	svg {
		position: absolute;
		left: 0.75rem;
		top: 50%;
		transform: translateY(-50%);
		color: ${(props: any) => props.theme.colors.mutedForeground};
		pointer-events: none;
	}
`;

export const TransactionList = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1rem;
`;

export const TransactionCard = styled.button<{ selected: boolean }>`
	width: 100%;
	text-align: left;
	background-color: ${(props) => props.theme.colors.card};
	border-radius: ${(props) => props.theme.borderRadius.lg};
	padding: 1.25rem;
	border: 1px solid
		${(props) =>
			props.selected ? props.theme.colors.primary : props.theme.colors.border};
	box-shadow: ${(props) => (props.selected ? props.theme.shadows.md : "none")};
	transition: all 0.2s ease;
	cursor: pointer;

	&:hover {
		border-color: ${(props) =>
			props.selected
				? props.theme.colors.primary
				: props.theme.colors.slate[300]};
	}
`;

export const HistoryGrid = styled.div`
	display: grid;
	grid-template-columns: 1fr;
	gap: 1.5rem;
	height: calc(100vh - 400px); /* Adjust based on stats + filter height */
	min-height: 0;
	margin-top: 1.5rem;

	@media (min-width: 1024px) {
		grid-template-columns: 1fr 380px;
	}
`;

export const StickySidebar = styled.div`
	@media (min-width: 1024px) {
		height: 100%;
		overflow-y: auto;
	}
`;

export const DetailView = styled(Card)`
	padding: 1.5rem;
`;

export const DetailHeader = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 1rem;

	h3 {
		font-weight: ${(props: any) => props.theme.typography.fontWeight.semibold};
		color: ${(props: any) => props.theme.colors.foreground};
	}
`;

export const DetailRow = styled.div`
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	gap: 0.75rem;
	font-size: 0.875rem;
	padding-bottom: 1rem;
	border-bottom: 1px solid ${(props: any) => props.theme.colors.border};
	margin-bottom: 1rem;

	.label {
		color: ${(props: any) => props.theme.colors.mutedForeground};
	}

	.value {
		font-weight: ${(props: any) => props.theme.typography.fontWeight.medium};
		color: ${(props: any) => props.theme.colors.foreground};
		&.mono {
			font-family: monospace;
		}
	}
`;

export const DeliveryInfo = styled.div`
	background-color: ${(props: any) => props.theme.colors.primary}1a;
	border-radius: ${(props: any) => props.theme.borderRadius.lg};
	padding: 1rem;
	font-size: 0.875rem;
	margin-bottom: 1rem;

	.title {
		font-weight: ${(props: any) => props.theme.typography.fontWeight.medium};
		color: ${(props: any) => props.theme.colors.foreground};
		margin-bottom: 0.75rem;
	}
`;

export const ItemRow = styled.div`
	display: flex;
	justify-content: space-between;
	font-size: 0.875rem;
	padding: 0.5rem 0;

	&:not(:last-child) {
		border-bottom: 1px solid ${(props: any) => props.theme.colors.slate[100]};
	}

	.item-info {
		flex: 1;
	}

	.item-name {
		font-weight: ${(props: any) => props.theme.typography.fontWeight.medium};
		color: ${(props: any) => props.theme.colors.foreground};
	}

	.item-meta {
		font-size: 0.75rem;
		color: ${(props: any) => props.theme.colors.mutedForeground};
	}

	.item-price {
		font-weight: ${(props: any) => props.theme.typography.fontWeight.medium};
		color: ${(props: any) => props.theme.colors.foreground};
	}
`;

export const TotalSection = styled.div`
	padding-top: 1rem;
	border-top: 1px solid ${(props: any) => props.theme.colors.slate[200]};
	display: flex;
	justify-content: space-between;
	align-items: center;

	.label {
		font-weight: ${(props: any) => props.theme.typography.fontWeight.semibold};
		color: ${(props: any) => props.theme.colors.foreground};
	}

	.value {
		font-size: 1.25rem;
		font-weight: ${(props: any) => props.theme.typography.fontWeight.bold};
		color: ${(props: any) => props.theme.colors.foreground};
	}
`;

export const FloatingButton = styled.button`
	position: fixed;
	bottom: 2rem;
	right: 2rem;
	display: flex;
	align-items: center;
	gap: 0.5rem;
	padding: 0.75rem 1.25rem;
	background-color: ${(props: any) => props.theme.colors.primary};
	color: ${(props: any) => props.theme.colors.white};
	border-radius: ${(props: any) => props.theme.borderRadius.full};
	box-shadow: ${(props: any) => props.theme.shadows.lg};
	font-weight: ${(props: any) => props.theme.typography.fontWeight.medium};
	border: none;
	cursor: pointer;
	transition: all 0.2s ease;

	&:hover {
		opacity: 0.9;
		transform: translateY(-2px);
		box-shadow: ${(props: any) => props.theme.shadows.xl};
	}
`;

export const ModalOverlay = styled.div`
	position: fixed;
	inset: 0;
	background-color: ${(props: any) => props.theme.colors.overlay};
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 50;
	padding: 1rem;
`;

export const ModalContent = styled.div<{ maxWidth?: string }>`
	background-color: ${(props: any) => props.theme.colors.card};
	border-radius: ${(props: any) => props.theme.borderRadius.lg};
	padding: 1.5rem;
	max-width: ${(props) => props.maxWidth || "56rem"};
	width: 100%;
	max-height: 90vh;
	display: flex;
	flex-direction: column;
	box-shadow: ${(props: any) => props.theme.shadows.xl};
	backdrop-filter: blur(20px);
`;
