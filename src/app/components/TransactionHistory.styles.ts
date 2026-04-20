import styled from "@emotion/styled";
import { 
	UnifiedCard, 
	InteractiveCard, 
	StandardDetailRow, 
	StandardGridRow,
	GlassPanel 
} from "../../core/styles/Surfaces.styles";
import { SearchInputWrapper } from "../../core/styles/Controls.styles";

export const FilterSection = styled(UnifiedCard)`
	display: flex;
	align-items: center;
	gap: 1rem;
	margin-bottom: 1.5rem;
	padding: 1.25rem 1.5rem;
`;

export const SearchWrapper = styled(SearchInputWrapper)`
	flex: 1;
`;

export const TransactionList = styled.div`
	display: flex;
	flex-direction: column;
	gap: 1rem;
`;

export const TransactionCard = styled(InteractiveCard)<{ selected: boolean }>`
	width: 100%;
	padding: 1.25rem;
	border-color: ${(props) =>
		props.selected ? props.theme.colors.primary : props.theme.colors.border};
	box-shadow: ${(props) => (props.selected ? props.theme.shadows.md : "none")};
	background-color: ${(props) =>
		props.selected ? props.theme.colors.muted : props.theme.colors.card};

	&:hover {
		transform: translateX(8px);
		border-color: ${(props) => props.theme.colors.primary}80;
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

export const DetailView = styled(UnifiedCard)`
	padding: 0;
	overflow: hidden;
`;

export const DetailHeader = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 1.5rem 2rem;
	background-color: ${(props) => props.theme.colors.glassBackground};
	border-bottom: 1px solid ${(props) => props.theme.colors.border};

	h3 {
		font-weight: 900;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		font-size: 0.75rem;
		color: ${(props: any) => props.theme.colors.foreground};
	}
`;

export const DetailBody = styled.div`
	padding: 1.5rem 2rem;
`;

export const DetailRow = styled(StandardGridRow)``;

export const DeliveryInfo = styled(GlassPanel)`
	padding: 1.25rem;
	margin-bottom: 1.5rem;
	border-radius: 1.5rem;

	.title {
		font-size: 0.625rem;
		font-weight: 950;
		text-transform: uppercase;
		letter-spacing: 0.15em;
		color: ${(props) => props.theme.colors.primary};
		margin-bottom: 1rem;
		display: block;
	}
`;

export const ItemRow = styled(StandardDetailRow)``;

export const TotalSection = styled.div`
	padding-top: 1.5rem;
	margin-top: 1.5rem;
	border-top: 2px solid ${(props) => props.theme.colors.border};
	display: flex;
	justify-content: space-between;
	align-items: center;

	.label {
		font-size: 0.75rem;
		font-weight: 900;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: ${(props: any) => props.theme.colors.foreground};
	}

	.value {
		font-size: 1.5rem;
		font-weight: 950;
		letter-spacing: -0.02em;
		color: ${(props) => props.theme.colors.primary};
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

export const ModalContent = styled(UnifiedCard)<{ maxWidth?: string }>`
	padding: 0;
	max-width: ${(props) => props.maxWidth || "56rem"};
	width: 100%;
	max-height: 90vh;
	display: flex;
	flex-direction: column;
	border-radius: 2.5rem;
`;
