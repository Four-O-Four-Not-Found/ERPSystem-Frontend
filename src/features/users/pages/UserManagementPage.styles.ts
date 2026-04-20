import styled from "@emotion/styled";
import { theme } from "../../../core/styles/theme";

export const UsersContainer = styled.div`
	display: flex;
	flex-direction: column;
	height: calc(100vh - 64px);
	max-height: calc(100vh - 64px);
	background-color: ${(props: any) => props.theme.colors.slate[50]};
	padding: 1rem;
	gap: 1rem;
	overflow: hidden;
`;

export const GovernanceCard = styled.section`
	height: 30%;
	border-radius: 1.5rem;
	border: 1px solid ${(props: any) => props.theme.colors.slate[200]};
	background-color: ${(props: any) => props.theme.colors.white};
	padding: 1.25rem;
	box-shadow: ${(props: any) => props.theme.shadows.sm};
	display: flex;
	flex-direction: column;
	gap: 1rem;
`;

export const GovernanceHeader = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
`;

export const TitleSection = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.125rem;

	.badge {
		display: none;
	}

	h1 {
		font-size: 1rem;
		text-transform: uppercase;
		font-weight: 900;
		color: ${(props: any) => props.theme.colors.slate[900]};
		letter-spacing: 0.05em;
	}

	p {
		display: none;
	}
`;

export const PersonnelButton = styled.button`
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 0.5rem;
	overflow: hidden;
	border-radius: 1rem;
	background-color: ${(props: any) => props.theme.colors.primary};
	padding: 1rem 2rem;
	font-size: 0.875rem;
	font-weight: 900;
	color: ${(props: any) => props.theme.colors.white};
	box-shadow: 0 10px 15px -3px ${(props: any) => props.theme.colors.primary}33;
	transition: all 0.2s ease;
	border: none;
	cursor: pointer;

	&:hover {
		opacity: 0.9;
		box-shadow: 0 20px 25px -5px ${(props: any) => props.theme.colors.primary}4d;
	}

	&:active {
		transform: scale(0.95);
	}

	.line {
		position: absolute;
		bottom: -0.25rem;
		left: 0;
		right: 0;
		height: 0.25rem;
		width: 0;
		background-color: ${(props: any) => props.theme.colors.white}33;
		transition: width 0.3s ease;
	}

	&:hover .line {
		width: 100%;
	}
`;

export const StatsWrapper = styled.div`
	flex: 1;
	min-height: 0;
`;
