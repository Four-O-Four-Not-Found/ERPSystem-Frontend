import styled from "@emotion/styled";

export const Header = styled.header`
	height: 5.25rem;
	background-color: ${(props) => props.theme.colors.glassBackground};
	backdrop-filter: blur(26px);
	-webkit-backdrop-filter: blur(26px);
	border-bottom: 1px solid ${(props) => props.theme.colors.glassBorder};
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0 1.5rem;
	z-index: 40;
	box-shadow: ${(props) =>
		props.theme.mode === "light"
			? "0 10px 24px rgba(15, 23, 42, 0.05)"
			: "none"};
	border-radius: 1.25rem;
	margin-bottom: 1rem;

	@media (max-width: 640px) {
		padding: 0 1rem;
		height: 4.75rem;
		margin-bottom: 0.75rem;
	}
`;

export const MobileHamburger = styled.button`
	padding: 0.5rem;
	margin-right: 0.5rem;
	border-radius: 0.875rem;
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
