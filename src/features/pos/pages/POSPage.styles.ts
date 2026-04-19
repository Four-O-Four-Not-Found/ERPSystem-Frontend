import styled from '@emotion/styled';
import { theme } from '../../../core/styles/theme';

export const POSLayout = styled.div`
  display: grid;
  height: 100%;
  background-color: ${theme.colors.dark.background};
  color: ${theme.colors.dark.foreground};
  
  @media (min-width: 1024px) {
    /* 70/30 Split for expert high-density usage */
    grid-template-columns: 70% 30%;
  }
`;

export const MainArea = styled.div`
  display: flex;
  flex-direction: column;
  background-color: ${theme.colors.dark.background};
  overflow: hidden;
`;

export const POSHeader = styled.div`
  border-bottom: 1px solid ${theme.colors.dark.border};
  background-color: ${theme.colors.dark.background};
  padding: 2rem;
`;

export const HeaderContent = styled.div`
  display: flex;
  align-items: center;
  gap: 1.5rem;
`;

export const CategoryNav = styled.div`
  border-bottom: 1px solid ${theme.colors.dark.border};
  background-color: ${theme.colors.dark.muted};
  padding: 1rem 2rem;
`;

export const CategoryList = styled.div`
  display: flex;
  gap: 0.75rem;
  overflow-x: auto;
  padding-bottom: 0.25rem;
  
  &::-webkit-scrollbar {
    height: 4px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: ${theme.colors.dark.border};
    border-radius: ${theme.borderRadius.full};
  }
`;

export const CategoryButton = styled.button<{ active: boolean }>`
  border-radius: ${theme.borderRadius.xl};
  padding: 0.625rem 1.5rem;
  font-size: 0.75rem;
  font-weight: ${theme.typography.fontWeight.bold};
  text-transform: uppercase;
  letter-spacing: 0.1em;
  transition: all 0.2s ease;
  white-space: nowrap;
  border: 1px solid transparent;
  cursor: pointer;
  
  &:active {
    transform: scale(0.95);
  }
  
  ${props => props.active ? `
    background-color: ${theme.colors.status.info};
    color: ${theme.colors.white};
    box-shadow: 0 4px 12px ${theme.colors.status.info}40;
  ` : `
    background-color: ${theme.colors.dark.muted};
    color: ${theme.colors.dark.mutedForeground};
    border-color: ${theme.colors.dark.border};
    &:hover {
      background-color: ${theme.colors.dark.border};
      color: ${theme.colors.dark.foreground};
    }
  `}
`;

export const ProductArea = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 2rem;
  background-color: ${theme.colors.dark.background};
  
  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: ${theme.colors.dark.border};
    border-radius: ${theme.borderRadius.full};
  }
`;

export const SearchBox = styled.div`
  position: relative;
  flex: 1;
  
  svg {
    position: absolute;
    left: 1.5rem;
    top: 50%;
    transform: translateY(-50%);
    color: ${theme.colors.dark.mutedForeground};
    pointer-events: none;
  }

  input {
    background-color: ${theme.colors.dark.muted} !important;
    border: 2px solid ${theme.colors.dark.border} !important;
    color: ${theme.colors.white} !important;
    padding-left: 4.5rem !important;
    height: 4.5rem !important;
    font-size: 1.5rem !important;
    border-radius: 2rem !important;

    &:focus {
      border-color: ${theme.colors.status.info} !important;
      box-shadow: 0 0 20px ${theme.colors.status.info}20 !important;
    }
  }
`;

export const VoidButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border-radius: ${theme.borderRadius.xl};
  border: 1px solid ${theme.colors.red[700]}40;
  background-color: ${theme.colors.red[700]}20;
  padding: 0.75rem 1.25rem;
  font-size: 0.75rem;
  font-weight: ${theme.typography.fontWeight.bold};
  color: ${theme.colors.red[400]};
  text-transform: uppercase;
  letter-spacing: 0.1em;
  transition: all 0.2s ease;
  cursor: pointer;
  
  &:hover {
    background-color: ${theme.colors.red[700]}40;
    color: ${theme.colors.red[300]};
  }
`;

export const CartArea = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: ${theme.colors.dark.muted};
  border-left: 1px solid ${theme.colors.dark.border};
`;

export const CartHeader = styled.div`
  padding: 2rem;
  border-bottom: 1px solid ${theme.colors.dark.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const CartFooter = styled.div`
  padding: 2rem;
  background-color: ${theme.colors.dark.background};
  border-top: 1px solid ${theme.colors.dark.border};
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;
