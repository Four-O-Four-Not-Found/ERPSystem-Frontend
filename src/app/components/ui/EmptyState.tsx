import styled from "@emotion/styled";
import { MousePointer2 } from "lucide-react";

const EmptyContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 3rem;
  background-color: ${(props: any) =>
		props.theme.mode === "dark"
			? "rgba(28, 37, 50, 0.92)"
			: props.theme.colors.slate[50]};
  border: 2px dashed ${(props: any) =>
		props.theme.mode === "dark"
			? "rgba(148, 163, 184, 0.18)"
			: props.theme.colors.slate[200]};
  border-radius: ${(props: any) => props.theme.borderRadius.xl};
  height: 100%;
  min-height: 300px;
  user-select: none;
`;

const IconWrapper = styled.div`
	width: 4rem;
	height: 4rem;
	background-color: ${(props: any) =>
		props.theme.mode === "dark"
			? "rgba(22, 30, 42, 0.92)"
			: props.theme.colors.white};
	border-radius: ${(props: any) => props.theme.borderRadius.full};
	display: flex;
	align-items: center;
	justify-content: center;
	margin: 0 auto 1.5rem;
	color: ${(props: any) =>
		props.theme.mode === "dark"
			? props.theme.colors.mutedForeground
			: props.theme.colors.slate[400]};
	pointer-events: none;
	box-shadow: ${(props: any) => props.theme.shadows.sm};
`;

const Title = styled.h3`
	font-size: 1.125rem;
	font-weight: ${(props: any) => props.theme.typography.fontWeight.semibold};
	color: ${(props: any) => props.theme.colors.foreground};
	margin-bottom: 0.5rem;
`;

const Description = styled.p`
	font-size: 0.875rem;
	color: ${(props: any) =>
		props.theme.mode === "dark"
			? props.theme.colors.mutedForeground
			: props.theme.colors.slate[500]};
	max-width: 250px;
	margin: 0 auto;
`;

interface EmptyStateProps {
	icon?: any;
	title: string;
	description: string;
}

const EmptyState = ({
	icon: Icon = MousePointer2,
	title,
	description,
}: EmptyStateProps) => {
	return (
		<EmptyContainer>
			<IconWrapper>
				<Icon size={32} />
			</IconWrapper>
			<Title>{title}</Title>
			<Description>{description}</Description>
		</EmptyContainer>
	);
};

export default EmptyState;
