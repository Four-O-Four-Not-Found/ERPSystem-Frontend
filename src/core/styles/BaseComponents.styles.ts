import styled from '@emotion/styled';
import { theme } from './theme';

export const PageContainer = styled.div`
  padding: 1.5rem 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  height: calc(100vh - 4.25rem);
  width: 100%;
  overflow: hidden;
  
  @media (min-width: 640px) {
    padding-left: 1rem;
    padding-right: 1rem;
  }
  
  @media (min-width: 1024px) {
    padding-left: 1.5rem;
    padding-right: 1.5rem;
  }
`;export const PageHeader = styled.div`
  margin-bottom: 2rem;
`;


export const Card = styled.div<{ padding?: string }>`
  background-color: ${theme.colors.card};
  border-radius: ${theme.borderRadius.lg};
  border: 1px solid ${theme.colors.gray[200]};
  padding: ${props => props.padding || '1.25rem'};
  box-shadow: ${theme.shadows.sm};
  transition: ${theme.transitions.default};
`;

export const StatCard = styled(Card)`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  
  .label {
    font-size: 0.875rem;
    color: ${theme.colors.gray[600]};
  }
  
  .value {
    font-size: 1.5rem;
    font-weight: ${theme.typography.fontWeight.semibold};
    color: ${theme.colors.gray[900]};
    margin-top: 0.5rem;
  }
  
  .icon-wrapper {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: ${theme.borderRadius.lg};
    display: flex;
    align-items: center;
    justify-content: center;
  }
`;

export const Badge = styled.span<{ variant?: 'success' | 'warning' | 'danger' | 'info' | 'default' }>`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  font-weight: ${theme.typography.fontWeight.medium};
  border-radius: ${theme.borderRadius.sm};
  
  ${props => {
    switch (props.variant) {
      case 'success':
        return `
          background-color: ${theme.colors.emerald[50]};
          color: ${theme.colors.emerald[700]};
        `;
      case 'info':
        return `
          background-color: ${theme.colors.blue[50]};
          color: ${theme.colors.blue[700]};
        `;
      case 'danger':
        return `
          background-color: ${theme.colors.red[50]};
          color: ${theme.colors.red[700]};
        `;
      case 'warning':
        return `
          background-color: #fffbeb;
          color: #b45309;
        `;
      default:
        return `
          background-color: ${theme.colors.gray[100]};
          color: ${theme.colors.gray[700]};
        `;
    }
  }}
`;

export const Button = styled.button<{ variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success', size?: 'sm' | 'md' | 'lg' }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  ${props => {
    switch (props.size) {
      case 'sm': return 'padding: 0.375rem 0.75rem; font-size: 0.75rem;';
      case 'lg': return 'padding: 0.75rem 1.5rem; font-size: 1rem;';
      default: return 'padding: 0.5rem 1rem; font-size: 0.875rem;';
    }
  }}
  border: 1px solid transparent;

  ${props => {
    switch (props.variant) {
      case 'primary':
        return `
          background-color: ${theme.colors.blue[600]};
          color: white;
          &:hover { background-color: ${theme.colors.blue[700]}; }
        `;
      case 'secondary':
        return `
          background-color: ${theme.colors.gray[100]};
          color: ${theme.colors.gray[700]};
          &:hover { background-color: ${theme.colors.gray[200]}; }
        `;
      case 'outline':
        return `
          background-color: transparent;
          border-color: ${theme.colors.gray[200]};
          color: ${theme.colors.gray[700]};
          &:hover { background-color: ${theme.colors.gray[50]}; border-color: ${theme.colors.gray[300]}; }
        `;
      case 'success':
        return `
          background-color: ${theme.colors.emerald[600]};
          color: white;
          &:hover { background-color: ${theme.colors.emerald[700]}; }
        `;
      case 'danger':
        return `
          background-color: ${theme.colors.red[600]};
          color: white;
          &:hover { background-color: ${theme.colors.red[700]}; }
        `;
      default:
        return `
          background-color: ${theme.colors.blue[600]};
          color: white;
          &:hover { background-color: ${theme.colors.blue[700]}; }
        `;
    }
  }}
`;

export const Input = styled.input`
  width: 100%;
  padding: 0.5rem 1rem;
  border: 1px solid ${theme.colors.gray[300]};
  border-radius: ${theme.borderRadius.lg};
  font-size: 0.875rem;
  transition: ${theme.transitions.fast};
  
  &:focus {
    outline: none;
    border-color: ${theme.colors.blue[600]};
    box-shadow: 0 0 0 2px ${theme.colors.blue[50]};
  }
`;

export const IconButton = styled.button`
  padding: 0.5rem;
  border-radius: ${theme.borderRadius.lg};
  color: ${theme.colors.gray[600]};
  transition: ${theme.transitions.fast};
  cursor: pointer;
  
  &:hover {
    background-color: ${theme.colors.gray[100]};
    color: ${theme.colors.gray[900]};
  }
`;

export const Grid = styled.div<{ columns?: { default: number, md?: number, lg?: number }, gap?: string }>`
  display: grid;
  grid-template-columns: repeat(${props => props.columns?.default || 1}, minmax(0, 1fr));
  gap: ${props => props.gap || '1rem'};
  
  @media (min-width: 768px) {
    grid-template-columns: repeat(${props => props.columns?.md || props.columns?.default || 1}, minmax(0, 1fr));
  }
  
  @media (min-width: 1024px) {
    grid-template-columns: repeat(${props => props.columns?.lg || props.columns?.md || props.columns?.default || 1}, minmax(0, 1fr));
  }
`;
