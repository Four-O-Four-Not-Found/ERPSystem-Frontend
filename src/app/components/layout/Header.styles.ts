import styled from "@emotion/styled";

export const Header = styled.header`
	height: 5.5rem;
	background-color: ${(props) => props.theme.colors.glassBackground};
	backdrop-filter: blur(40px);
	-webkit-backdrop-filter: blur(40px);
	border-bottom: 1px solid ${(props) => props.theme.colors.glassBorder};
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0 2.5rem;
	z-index: 40;

	@media (max-width: 640px) {
		padding: 0 1rem;
	}
`;

export const MobileHamburger = styled.button`
	padding: 0.5rem;
	margin-right: 0.5rem;
	border-radius: ${(props) => props.theme.borderRadius.lg};
	color: ${(props) => props.theme.colors.foreground};
	background: ${(props) => props.theme.colors.muted};
	border: 1px solid ${(props) => props.theme.colors.glassBorder};
	cursor: pointer;
	display: none;
	align-items: center;
	justify-content: center;

	@media (max-width: 1023px) {
		display: flex;
	}
`;
