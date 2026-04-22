import styled from "@emotion/styled";

export const Header = styled.header`
	height: 4.5rem;
	background-color: ${(props) => props.theme.colors.glassBackground};
	backdrop-filter: blur(20px);
	-webkit-backdrop-filter: blur(20px);
	border-bottom: 1px solid ${(props) => props.theme.colors.glassBorder};
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0 1rem;
	z-index: 40;
	box-shadow: ${(props) =>
		props.theme.mode === "light"
			? "0 6px 16px rgba(15, 23, 42, 0.04)"
			: "none"};
	border-radius: 1rem;
	margin-bottom: 0.5rem;

	@media (max-width: 640px) {
		padding: 0 0.75rem;
		height: 4.25rem;
		margin-bottom: 0.5rem;
	}
`;

export const MobileHamburger = styled.button`
	padding: 0.5rem;
	margin-right: 0.25rem;
	border-radius: 0.75rem;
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
