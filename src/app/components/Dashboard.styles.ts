import styled from '@emotion/styled';
import { theme } from '../../core/styles/theme';
import { Card } from '../../core/styles/BaseComponents.styles';

export const DashboardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 1.5rem;
  
  @media (min-width: 1024px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const KPICard = styled.div`
  background: white;
  padding: 2.5rem;
  border-radius: 2.5rem;
  border: 1px solid ${theme.colors.gray[100]};
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: ${theme.shadows.sm};

  &:hover {
    transform: translateY(-8px);
    border-color: ${theme.colors.blue[400]}40;
    box-shadow: ${theme.shadows.xl};

    .kpi-icon-row {
      background-color: ${theme.colors.blue[600]};
      color: white;
      transform: rotate(5deg) scale(1.1);
    }
  }
`;

export const KPIIconWrapper = styled.div`
  height: 3.5rem;
  width: 3.5rem;
  border-radius: 1rem;
  background-color: ${theme.colors.gray[50]};
  color: ${theme.colors.gray[900]};
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
`;

export const ChartCard = styled(Card)`
  h3 {
    font-weight: ${theme.typography.fontWeight.medium};
    color: ${theme.colors.gray[900]};
    margin-bottom: 1rem;
  }
`;

export const ReportCard = styled(Card)`
  padding: 0;
  overflow: hidden;
`;

export const ReportHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem;
  border-bottom: 1px solid ${theme.colors.gray[200]};
`;

export const ReportIconBox = styled.div<{ color: 'blue' | 'purple' | 'green' | 'orange' }>`
  width: 2.5rem;
  height: 2.5rem;
  border-radius: ${theme.borderRadius.lg};
  display: flex;
  align-items: center;
  justify-content: center;
  
  ${props => {
    switch (props.color) {
      case 'blue': return `background-color: ${theme.colors.blue[50]}; color: ${theme.colors.blue[600]};`;
      case 'purple': return `background-color: ${theme.colors.purple[50]}; color: ${theme.colors.purple[600]};`;
      case 'green': return `background-color: ${theme.colors.emerald[50]}; color: ${theme.colors.emerald[600]};`;
      case 'orange': return `background-color: ${theme.colors.orange[50]}; color: ${theme.colors.orange[600]};`;
    }
  }}
`;

export const StyledTable = styled.table`
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  
  thead {
    background-color: ${theme.colors.gray[50]};
    position: sticky;
    top: 0;
    z-index: 10;
  }
  
  th {
    padding: 1rem 1.5rem;
    text-align: left;
    font-size: 0.625rem;
    font-weight: 900;
    color: ${theme.colors.slate[400]};
    text-transform: uppercase;
    letter-spacing: 0.2em;
    border-bottom: 1px solid ${theme.colors.gray[100]};
  }
  
  td {
    padding: 1rem 1.5rem;
    font-size: 0.75rem;
    font-weight: 700;
    color: ${theme.colors.slate[900]};
    border-bottom: 1px solid ${theme.colors.gray[50]};
  }
  
  tbody tr {
    transition: ${theme.transitions.fast};
    &:hover {
      background-color: ${theme.colors.blue[50]}33;
      td { color: ${theme.colors.blue[600]}; }
    }
    &:last-child td {
      border-bottom: none;
    }
  }
`;

export const StatusBadge = styled.span<{ status: string }>`
  display: inline-flex;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  font-weight: ${theme.typography.fontWeight.medium};
  border-radius: ${theme.borderRadius.full};
  
  ${props => {
    const s = props.status.toLowerCase();
    if (s.includes('in stock') || s === 'completed') {
      return `background-color: ${theme.colors.emerald[50]}; color: ${theme.colors.emerald[700]};`;
    }
    if (s.includes('low stock') || s === 'pending') {
      return `background-color: ${theme.colors.orange[50]}; color: ${theme.colors.orange[700]};`;
    }
    if (s.includes('out of stock')) {
      return `background-color: ${theme.colors.red[50]}; color: ${theme.colors.red[700]};`;
    }
    return `background-color: ${theme.colors.gray[100]}; color: ${theme.colors.gray[700]};`;
  }}
`;
