import styled from '@emotion/styled';
import { theme } from '../../../core/styles/theme';

export const FinanceContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: calc(100vh - 64px);
  max-height: calc(100vh - 64px);
  background-color: ${(props: any) => props.theme.colors.slate[50]};
  padding: 1rem;
  gap: 1rem;
  overflow: hidden;
`;

export const PageHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  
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

export const AccountsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
  
  @media (min-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;
