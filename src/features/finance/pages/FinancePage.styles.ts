import styled from '@emotion/styled';
import { theme } from '../../../core/styles/theme';

export const FinanceContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  background-color: ${theme.colors.gray[50]};
  padding: 1.5rem;
  gap: 2rem;
  align-items: start;
  
  @media (min-width: 1024px) {
    grid-template-columns: 1fr 380px;
    padding: 2.5rem 2rem;
  }
`;

export const PageHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  
  h1 {
    font-size: 1.875rem;
    font-weight: 900;
    color: ${theme.colors.gray[900]};
    letter-spacing: -0.025em;
  }
  
  p {
    font-size: 0.875rem;
    font-weight: ${theme.typography.fontWeight.medium};
    color: ${theme.colors.gray[500]};
  }
`;

export const AccountsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
  
  @media (min-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;
