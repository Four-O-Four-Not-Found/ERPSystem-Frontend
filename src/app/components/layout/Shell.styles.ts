import styled from "@emotion/styled";

export const LayoutWrapper = styled.div`
	display: flex;
	height: 100vh;
	width: 100vw;
	background:
		radial-gradient(circle at top left, rgba(15, 43, 87, 0.08), transparent 30%),
		radial-gradient(circle at bottom right, rgba(59, 130, 246, 0.04), transparent 26%),
		${(props) => props.theme.colors.background};
	overflow: hidden;
	position: relative;
`;

export const MainContent = styled.div`
	flex: 1;
	display: flex;
	flex-direction: column;
	overflow: hidden;
	height: 100vh;
	background: transparent;
	padding: 0.5rem 0.5rem 0 0.5rem;

	@media (max-width: 1023px) {
		padding-bottom: 68px;
		padding-left: 0.5rem;
		padding-right: 0.5rem;
		padding-top: 0.5rem;
	}
`;

export const SidebarOverlay = styled.div<{ $show: boolean }>`
	position: fixed;
	inset: 0;
	background: rgba(2, 6, 23, 0.5);
	backdrop-filter: blur(12px);
	z-index: 1000;
	display: ${(props) => (props.$show ? "block" : "none")};
	transition: opacity 0.3s ease;

	@media (min-width: 1024px) {
		display: none;
	}
`;
