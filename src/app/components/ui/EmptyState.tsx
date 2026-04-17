import styled from '@emotion/styled';
import { theme } from '../../../core/styles/theme';
import { MousePointer2 } from 'lucide-react';

const EmptyContainer = styled.div`
  display: flex;
  flex-direction: column;
  items-center: center;
  justify-content: center;
  text-align: center;
  padding: 3rem;
  background-color: ${theme.colors.gray[50]};
  border: 2px border-style: dashed ${theme.colors.gray[200]};
  border-radius: ${theme.borderRadius.xl};
  height: 100%;
  min-height: 300px;
`;

const IconWrapper = styled.div`
  width: 4rem;
  height: 4rem;
  background-color: white;
  border-radius: ${theme.borderRadius.full};
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.5rem;
  color: ${theme.colors.gray[400]};
  box-shadow: ${theme.shadows.sm};
`;

const Title = styled.h3`
  font-size: 1.125rem;
  font-weight: ${theme.typography.fontWeight.semibold};
  color: ${theme.colors.gray[900]};
  margin-bottom: 0.5rem;
`;

const Description = styled.p`
  font-size: 0.875rem;
  color: ${theme.colors.gray[500]};
  max-width: 250px;
  margin: 0 auto;
`;

interface EmptyStateProps {
  icon?: any;
  title: string;
  description: string;
}

const EmptyState = ({ icon: Icon = MousePointer2, title, description }: EmptyStateProps) => {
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
