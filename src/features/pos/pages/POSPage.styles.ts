import styled from "@emotion/styled";

export const POSLayout = styled.div`
	display: grid;
	height: 100%;
	background-color: ${(props) => props.theme.colors.background};
	color: ${(props) => props.theme.colors.foreground};

	@media (min-width: 1024px) {
		/* 70/30 Split for expert high-density usage */
		grid-template-columns: 70% 30%;
	}
`;

export const MainArea = styled.div`
	display: flex;
	flex-direction: column;
	background-color: ${(props) => props.theme.colors.background};
	overflow: hidden;
`;

export const POSHeader = styled.div`
	border-bottom: 1px solid ${(props) => props.theme.colors.border};
	background-color: ${(props) => props.theme.colors.background};
	padding: 2rem;
`;

export const HeaderContent = styled.div`
	display: flex;
	align-items: center;
	gap: 1.5rem;
`;

export const CategoryNav = styled.div`
	border-bottom: 1px solid ${(props) => props.theme.colors.border};
	background-color: ${(props) => props.theme.colors.muted};
	padding: 1rem 2rem;
`;

export const CategoryList = styled.div`
	display: flex;
	gap: 0.75rem;
	overflow-x: auto;
	padding-bottom: 0.25rem;

	&::-webkit-scrollbar {
		height: 4px;
	}
	&::-webkit-scrollbar-track {
		background: transparent;
	}
	&::-webkit-scrollbar-thumb {
		background: ${(props) => props.theme.colors.border};
		border-radius: ${(props) => props.theme.borderRadius.full};
	}
`;

export const CategoryButton = styled.button<{ active: boolean }>`
	border-radius: ${(props) => props.theme.borderRadius.xl};
	padding: 0.625rem 1.5rem;
	font-size: 0.75rem;
	font-weight: ${(props) => props.theme.typography.fontWeight.bold};
	text-transform: uppercase;
	letter-spacing: 0.1em;
	transition: all 0.2s ease;
	white-space: nowrap;
	border: 1px solid transparent;
	cursor: pointer;

	&:active {
		transform: scale(0.95);
	}

	${(props) =>
		props.active
			? `
    background-color: ${props.theme.colors.status.info};
    color: ${props.theme.colors.white};
    box-shadow: 0 4px 12px ${props.theme.colors.status.info}40;
  `
			: `
    background-color: ${props.theme.colors.muted};
    color: ${props.theme.colors.mutedForeground};
    border-color: ${props.theme.colors.border};
    &:hover {
      background-color: ${props.theme.colors.border};
      color: ${props.theme.colors.foreground};
    }
  `}
`;

export const ProductArea = styled.div`
	flex: 1;
	overflow-y: auto;
	padding: 2rem;
	background-color: ${(props) => props.theme.colors.background};

	&::-webkit-scrollbar {
		width: 6px;
	}
	&::-webkit-scrollbar-track {
		background: transparent;
	}
	&::-webkit-scrollbar-thumb {
		background: ${(props) => props.theme.colors.border};
		border-radius: ${(props) => props.theme.borderRadius.full};
	}
`;

export const SearchBox = styled.div`
	position: relative;
	flex: 1;

	svg {
		position: absolute;
		left: 1.5rem;
		top: 50%;
		transform: translateY(-50%);
		color: ${(props) => props.theme.colors.mutedForeground};
		pointer-events: none;
	}

	input {
		background-color: ${(props) => props.theme.colors.muted} !important;
		border: 2px solid ${(props) => props.theme.colors.border} !important;
		color: ${(props) => props.theme.colors.foreground} !important;
		padding-left: 4.5rem !important;
		height: 4.5rem !important;
		font-size: 1.5rem !important;
		border-radius: 2rem !important;

		&:focus {
			border-color: ${(props) => props.theme.colors.status.info} !important;
			box-shadow: 0 0 20px ${(props) => props.theme.colors.status.info}20 !important;
		}
	}
`;

export const VoidButton = styled.button`
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 0.5rem;
	border-radius: ${(props) => props.theme.borderRadius.xl};
	border: 1px solid ${(props) => props.theme.colors.red[700]}40;
	background-color: ${(props) => props.theme.colors.red[700]}20;
	padding: 0.75rem 1.25rem;
	font-size: 0.75rem;
	font-weight: ${(props) => props.theme.typography.fontWeight.bold};
	color: ${(props) => props.theme.colors.red[400]};
	text-transform: uppercase;
	letter-spacing: 0.1em;
	transition: all 0.2s ease;
	cursor: pointer;

	&:hover {
		background-color: ${(props) => props.theme.colors.red[700]}40;
		color: ${(props) => props.theme.colors.red[300]};
	}
`;

export const CartArea = styled.div`
	display: flex;
	flex-direction: column;
	height: 100%;
	background-color: ${(props) => props.theme.colors.muted};
	border-left: 1px solid ${(props) => props.theme.colors.border};
`;

export const CartHeader = styled.div`
	padding: 2rem;
	border-bottom: 1px solid ${(props) => props.theme.colors.border};
	display: flex;
	align-items: center;
	justify-content: space-between;
`;

export const CartFooter = styled.div`
	padding: 2rem;
	background-color: ${(props) => props.theme.colors.background};
	border-top: 1px solid ${(props) => props.theme.colors.border};
	display: flex;
	flex-direction: column;
	gap: 1.5rem;
`;

export const QuickActionButton = styled.button`
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 0.5rem;
	padding: 1rem;
	border-radius: ${(props) => props.theme.borderRadius.xl};
	border: 1px solid ${(props) => props.theme.colors.border};
	background-color: ${(props) => props.theme.colors.background};
	color: ${(props) => props.theme.colors.foreground};
	font-size: 0.625rem;
	font-weight: ${(props) => props.theme.typography.fontWeight.bold};
	text-transform: uppercase;
	letter-spacing: 0.1em;
	transition: all 0.2s ease;
	cursor: pointer;

	&:hover {
		background-color: ${(props) => props.theme.colors.muted};
		border-color: ${(props) => props.theme.colors.status.info};
	}

	svg {
		color: ${(props) => props.theme.colors.status.info};
	}
`;
