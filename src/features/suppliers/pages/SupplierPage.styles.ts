import styled from "@emotion/styled";
import { theme } from "../../../core/styles/theme";

export const SupplierContainer = styled.div`
	display: flex;
	height: 100%;
	flex-direction: column;
	background-color: transparent;
	overflow: hidden;
`;

export const SupplyHeader = styled.div`
	border-bottom: 1px solid ${theme.colors.glassBorder};
	background-color: rgba(255, 255, 255, 0.01);
	backdrop-filter: blur(20px);
	padding: 1.5rem 2rem;
`;

export const HeaderContent = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
`;

export const TitleSection = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.25rem;

	h1 {
		font-size: 1.25rem;
		text-transform: uppercase;
		font-weight: 900;
		color: ${theme.colors.white};
		letter-spacing: 0.1em;
	}

	p {
		font-size: 0.75rem;
		font-weight: 600;
		color: ${theme.colors.mutedForeground};
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}
`;

export const OnboardButton = styled.button`
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 0.5rem;
	overflow: hidden;
	border-radius: ${theme.borderRadius.lg};
	background-color: ${theme.colors.primary};
	padding: 0.875rem 1.75rem;
	font-size: 0.8125rem;
	font-weight: 800;
	color: ${theme.colors.white};
	box-shadow: 0 10px 20px -10px rgba(37, 99, 235, 0.4);
	transition: all 0.2s ease;
	border: none;
	cursor: pointer;
	text-transform: uppercase;
	letter-spacing: 0.05em;

	&:hover {
		background-color: #3b82f6;
		transform: translateY(-1px);
		box-shadow: 0 15px 25px -10px rgba(37, 99, 235, 0.5);
	}

	&:active {
		transform: scale(0.98);
	}
`;

export const MainGrid = styled.div`
	display: flex;
	flex: 1;
	overflow: hidden;
	width: 100%;
`;

export const SidebarArea = styled.aside`
	border-right: 1px solid ${theme.colors.glassBorder};
	background-color: rgba(255, 255, 255, 0.01);
	overflow-y: auto;
	width: 28rem;
	flex-shrink: 0;

	@media (max-width: 1280px) {
		width: 24rem;
	}

	@media (max-width: 1023px) {
		display: none;
	}
`;

export const ContentArea = styled.main`
	flex: 1;
	overflow-y: auto;
	display: flex;
	flex-direction: column;
	background-color: transparent;
	width: 100%;

	/* Custom scrollbar to match glass aesthetic */
	&::-webkit-scrollbar {
		width: 6px;
	}
	&::-webkit-scrollbar-track {
		background: transparent;
	}
	&::-webkit-scrollbar-thumb {
		background: rgba(255, 255, 255, 0.1);
		border-radius: 10px;
	}
`;

export const EmptyState = styled.div`
	display: flex;
	height: 100%;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 4rem;
	text-align: center;

	.icon-wrapper {
		position: relative;
		margin-bottom: 2rem;

		.pulse-bg {
			position: absolute;
			inset: 0;
			transform: scale(1.5);
			background-color: ${theme.colors.primary};
			border-radius: 50%;
			filter: blur(32px);
			opacity: 0.1;
		}

		.icon-box {
			position: relative;
			display: flex;
			height: 6rem;
			width: 6rem;
			align-items: center;
			justify-content: center;
			border-radius: 2rem;
			background-color: rgba(255, 255, 255, 0.03);
			border: 1px solid ${theme.colors.glassBorder};
			color: rgba(255, 255, 255, 0.2);
		}
	}

	h3 {
		font-size: 1.5rem;
		font-weight: 800;
		color: ${theme.colors.white};
	}

	p {
		margin-top: 0.75rem;
		max-width: 24rem;
		font-size: 0.875rem;
		font-weight: 500;
		color: ${theme.colors.mutedForeground};
	}
`;
