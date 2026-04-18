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
  padding: 2rem;
  border-radius: 2.5rem;
  border: 1px solid ${theme.colors.gray[100]};
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);

  &:hover {
    transform: translateY(-4px);
    border-color: ${theme.colors.blue[500]}20;
    box-shadow: 0 20px 40px -12px rgba(0,0,0,0.08);

    .kpi-icon-row {
      background-color: ${theme.colors.blue[600]};
      color: white;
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
  border-collapse: collapse;
  
  thead {
    background-color: ${theme.colors.gray[50]};
    border-bottom: 1px solid ${theme.colors.gray[200]};
  }
  
  th {
    padding: 0.75rem 1rem;
    text-align: left;
    font-size: 0.75rem;
    font-weight: ${theme.typography.fontWeight.medium};
    color: ${theme.colors.gray[600]};
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  
  td {
    padding: 0.75rem 1rem;
    font-size: 0.875rem;
    color: ${theme.colors.gray[900]};
  }
  
  tbody tr {
    border-bottom: 1px solid ${theme.colors.gray[200]};
    &:hover {
      background-color: ${theme.colors.gray[50]};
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
