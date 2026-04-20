import styled from "@emotion/styled";

export const LayoutWrapper = styled.div`
	display: flex;
	height: 100vh;
	width: 100vw;
	background-color: ${(props) => props.theme.colors.background};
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

	@media (max-width: 1023px) {
		padding-bottom: 74px;
	}
`;

export const SidebarOverlay = styled.div<{ $show: boolean }>`
	position: fixed;
	inset: 0;
	background: rgba(0, 0, 0, 0.6);
	backdrop-filter: blur(8px);
	z-index: 1000;
	display: ${(props) => (props.$show ? "block" : "none")};
	transition: opacity 0.3s ease;

	@media (min-width: 1024px) {
		display: none;
	}
`;
