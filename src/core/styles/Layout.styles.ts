import styled from "@emotion/styled";

export const PageContainer = styled.div`
	padding: 0.75rem;
	display: flex;
	flex-direction: column;
	gap: 0.75rem;
	height: 100%;
	min-height: 0;
	width: 100%;
	overflow: hidden;
	background-color: ${(props) => props.theme.colors.background};
	container-type: inline-size;
	transition: background-color 0.5s ease;

	@media (min-width: 1024px) {
		padding: 1rem 1.25rem;
		gap: 1rem;
	}
`;

export const PageHeader = styled.div`
	margin-bottom: 0.5rem;
	@media (min-width: 1024px) {
		margin-bottom: 1.5rem;
	}
`;

export const Grid = styled.div<{
	columns?: { default: number; md?: number; lg?: number };
	gap?: string;
}>`
	display: grid;
	grid-template-columns: repeat(
		${(props) => props.columns?.default || 1},
		minmax(min-content, 1fr)
	);
	gap: ${(props) => props.gap || "0.75rem"};

	@media (min-width: 768px) {
		grid-template-columns: repeat(
			${(props) => props.columns?.md || props.columns?.default || 1},
			minmax(min-content, 1fr)
		);
		gap: ${(props) => props.gap || "1rem"};
	}

	@media (min-width: 1024px) {
		grid-template-columns: repeat(
			${(props) =>
				props.columns?.lg || props.columns?.md || props.columns?.default || 1},
			minmax(min-content, 1fr)
		);
		gap: ${(props) => props.gap || "1rem"};
	}
`;

export const MainLayout7030 = styled.div`
	display: flex;
	flex-direction: column;
	height: 100%;
	min-height: 0;
	gap: 1rem;
	width: 100%;

	@media (min-width: 1024px) {
		flex-direction: row;
	}
`;

export const LeftColumn = styled.div`
	flex: 1;
	height: 100%;
	min-height: 0;
	min-width: 0;
	display: flex;
	flex-direction: column;

	@media (min-width: 1024px) {
		flex: 0 0 70%;
		max-width: 70%;
	}
`;

export const RightColumn = styled.div`
	display: none;

	@media (min-width: 1024px) {
		display: flex;
		flex-direction: column;
		flex: 0 0 30%;
		max-width: 30%;
		height: 100%;
		min-height: 0;
		min-width: 0;
		container-type: inline-size;
	}
`;

export const ActionRow = styled.div`
	display: flex;
	align-items: center;
	gap: 0.75rem;
	width: 100%;
	flex-wrap: wrap;
`;

export const FilterGroup = styled.div`
	display: flex;
	align-items: center;
	gap: 0.5rem;
`;
