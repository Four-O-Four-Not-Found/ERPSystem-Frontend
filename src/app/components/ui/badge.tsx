import styled from '@emotion/styled';
import { theme } from '../../../core/styles/theme';

export type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'default' | 'primary';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
}

const getVariantStyles = (variant: BadgeVariant = 'default') => {
  switch (variant) {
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
        border: 1px solid #fef3c7;
      `;
    case 'primary':
      return `
        background-color: ${theme.colors.blue[600]};
        color: white;
      `;
    default:
      return `
        background-color: ${theme.colors.gray[100]};
        color: ${theme.colors.gray[700]};
        border: 1px solid ${theme.colors.gray[200]};
      `;
  }
};

export const Badge = styled.span<BadgeProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  padding: ${props => props.size === 'sm' ? '0.125rem 0.375rem' : '0.25rem 0.625rem'};
  font-size: ${props => props.size === 'sm' ? '0.7rem' : '0.75rem'};
  font-weight: ${theme.typography.fontWeight.medium};
  border-radius: ${theme.borderRadius.full};
  white-space: nowrap;
  
  ${props => getVariantStyles(props.variant)}

  svg {
    width: ${props => props.size === 'sm' ? '0.75rem' : '0.875rem'};
    height: ${props => props.size === 'sm' ? '0.75rem' : '0.875rem'};
  }
`;

export default Badge;
