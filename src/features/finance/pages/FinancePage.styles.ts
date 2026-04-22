import styled from '@emotion/styled';
import { PageContainer } from '../../../core/styles/Layout.styles';

export const FinanceContainer = styled(PageContainer)``;

export const FinanceHeader = styled.div`
  margin-bottom: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  
  h1 {
    font-size: 1.2rem;
    font-weight: 950;
    color: ${(props: any) => props.theme.colors.foreground};
    letter-spacing: -0.02em;
    line-height: 1;
  }
  
  p {
    font-size: 0.65rem;
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.15em;
    color: ${(props: any) => props.theme.colors.mutedForeground};
  }
`;

export const AccountsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
  
  @media (min-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;
