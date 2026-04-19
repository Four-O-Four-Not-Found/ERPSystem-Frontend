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
`;

export const PageHeader = styled.div`
  margin-bottom: 2rem;
`;

export const UnifiedCard = styled.div<{ padding?: string }>`
  background-color: ${theme.colors.card};
  border-radius: 1.5rem;
  border: 1px solid ${theme.colors.gray[100]};
  padding: ${props => props.padding || '1.5rem'};
  box-shadow: ${theme.shadows.sm};
  transition: ${theme.transitions.default};
  
  &:hover {
    box-shadow: ${theme.shadows.md};
    border-color: ${theme.colors.gray[200]};
  }
`;

export const GlassPanel = styled.div`
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 2rem;
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.05);
`;

export const Card = UnifiedCard; // Alias for backward compatibility

export const StatCard = styled(UnifiedCard)`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  
  .label {
    font-size: 0.75rem;
    color: ${theme.colors.slate[400]};
    font-weight: 900;
    text-transform: uppercase;
    letter-spacing: 0.1em;
  }
  
  .value {
    font-size: 1.75rem;
    font-weight: 900;
    color: ${theme.colors.slate[900]};
    margin-top: 0.5rem;
    letter-spacing: -0.02em;
  }
  
  .icon-wrapper {
    width: 3rem;
    height: 3rem;
    border-radius: 1.25rem;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05);
  }
`;

export const Badge = styled.span<{ variant?: 'success' | 'warning' | 'danger' | 'info' | 'default' }>`
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.375rem 0.75rem;
  font-size: 0.625rem;
  font-weight: 900;
  border-radius: ${theme.borderRadius.full};
  text-transform: uppercase;
  letter-spacing: 0.05em;
  
  ${props => {
    switch (props.variant) {
      case 'success':
        return `
          background-color: ${theme.colors.emerald[50]};
          color: ${theme.colors.emerald[700]};
          border: 1px solid ${theme.colors.emerald[100]};
        `;
      case 'info':
        return `
          background-color: ${theme.colors.blue[50]};
          color: ${theme.colors.blue[700]};
          border: 1px solid ${theme.colors.blue[100]};
        `;
      case 'danger':
        return `
          background-color: ${theme.colors.red[50]};
          color: ${theme.colors.red[700]};
          border: 1px solid ${theme.colors.red[100]};
        `;
      case 'warning':
        return `
          background-color: #fffbeb;
          color: #b45309;
          border: 1px solid #fde68a;
        `;
      default:
        return `
          background-color: ${theme.colors.gray[50]};
          color: ${theme.colors.gray[600]};
          border: 1px solid ${theme.colors.gray[200]};
        `;
    }
  }}
`;

export const Button = styled.button<{ variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success', size?: 'sm' | 'md' | 'lg' }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.625rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  border-radius: 1.25rem;
  transition: ${theme.transitions.default};
  cursor: pointer;
  border: 1px solid transparent;

  ${props => {
    switch (props.size) {
      case 'sm': return 'padding: 0.5rem 1rem; font-size: 0.625rem;';
      case 'lg': return 'padding: 1rem 2rem; font-size: 0.875rem;';
      default: return 'padding: 0.75rem 1.5rem; font-size: 0.75rem;';
    }
  }}

  ${props => {
    switch (props.variant) {
      case 'primary':
        return `
          background-color: ${theme.colors.blue[600]};
          color: white;
          box-shadow: 0 10px 15px -3px ${theme.colors.blue[600]}33;
          &:hover { background-color: ${theme.colors.blue[700]}; transform: translateY(-1px); }
          &:active { transform: translateY(0); scale: 0.98; }
        `;
      case 'secondary':
        return `
          background-color: ${theme.colors.gray[100]};
          color: ${theme.colors.gray[900]};
          &:hover { background-color: ${theme.colors.gray[200]}; }
        `;
      case 'outline':
        return `
          background-color: white;
          border-color: ${theme.colors.gray[200]};
          color: ${theme.colors.slate[600]};
          box-shadow: ${theme.shadows.sm};
          &:hover { border-color: ${theme.colors.blue[400]}; color: ${theme.colors.blue[600]}; }
        `;
      case 'success':
        return `
          background-color: ${theme.colors.emerald[600]};
          color: white;
          box-shadow: 0 10px 15px -3px ${theme.colors.emerald[600]}33;
          &:hover { background-color: ${theme.colors.emerald[700]}; }
        `;
      case 'danger':
        return `
          background-color: ${theme.colors.red[600]};
          color: white;
          box-shadow: 0 10px 15px -3px ${theme.colors.red[600]}33;
          &:hover { background-color: ${theme.colors.red[700]}; }
        `;
      case 'ghost':
        return `
          background-color: transparent;
          color: ${theme.colors.slate[600]};
          &:hover { background-color: ${theme.colors.gray[50]}; color: ${theme.colors.slate[900]}; }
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
  padding: 0.75rem 1.25rem;
  border: 1px solid ${theme.colors.gray[200]};
  border-radius: 1.25rem;
  font-size: 0.75rem;
  font-weight: 700;
  transition: ${theme.transitions.fast};
  background-color: white;
  
  &::placeholder {
    color: ${theme.colors.slate[300]};
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  
  &:focus {
    outline: none;
    border-color: ${theme.colors.blue[400]};
    box-shadow: 0 0 0 4px ${theme.colors.blue[50]};
  }
`;

export const ActionRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

export const FilterGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

export const IconButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 1rem;
  color: ${theme.colors.slate[400]};
  background-color: white;
  border: 1px solid ${theme.colors.gray[100]};
  transition: ${theme.transitions.fast};
  cursor: pointer;
  
  &:hover {
    background-color: ${theme.colors.gray[50]};
    color: ${theme.colors.slate[900]};
    border-color: ${theme.colors.gray[300]};
  }
`;

export const Grid = styled.div<{ columns?: { default: number, md?: number, lg?: number }, gap?: string }>`
  display: grid;
  grid-template-columns: repeat(${props => props.columns?.default || 1}, minmax(0, 1fr));
  gap: ${props => props.gap || '1.5rem'};
  
  @media (min-width: 768px) {
    grid-template-columns: repeat(${props => props.columns?.md || props.columns?.default || 1}, minmax(0, 1fr));
  }
  
  @media (min-width: 1024px) {
    grid-template-columns: repeat(${props => props.columns?.lg || props.columns?.md || props.columns?.default || 1}, minmax(0, 1fr));
  }
`;

export const MainLayout7030 = styled.div`
  display: flex;
  flex-direction: column;
  height: 90vh;
  gap: 1.5rem;
  width: 100%;
  
  @media (min-width: 1024px) {
    flex-direction: row;
  }
`;

export const LeftColumn = styled.div`
  flex: 1;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  
  @media (min-width: 1024px) {
    flex: 0 0 70%;
    max-width: 70%;
  }
`;

export const RightColumn = styled.div`
  display: none;
  
  @media (min-width: 1024px) {
    display: flex;
    flex-direction: column;
    flex: 0 0 30%;
    max-width: 30%;
    height: 100%;
    min-height: 0;
  }
`;
