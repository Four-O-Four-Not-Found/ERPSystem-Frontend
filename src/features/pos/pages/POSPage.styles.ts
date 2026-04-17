import styled from '@emotion/styled';
import { theme } from '../../../core/styles/theme';

export const POSLayout = styled.div`
  display: grid;
  height: 100%;
  
  @media (min-width: 1024px) {
    grid-template-columns: minmax(0, 1fr) 26rem;
  }
  
  @media (min-width: 1280px) {
    grid-template-columns: minmax(0, 1fr) 28rem;
  }
`;

export const MainArea = styled.div`
  display: flex;
  flex-direction: column;
  background-color: ${theme.colors.gray[50]};
  overflow: hidden;
`;

export const POSHeader = styled.div`
  border-bottom: 1px solid ${theme.colors.gray[200]};
  background-color: ${theme.colors.white};
  padding: 1.5rem;
  box-shadow: ${theme.shadows.sm};
`;

export const HeaderContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  
  @media (min-width: 640px) {
    flex-direction: row;
    align-items: center;
  }
`;

export const CategoryNav = styled.div`
  border-bottom: 1px solid ${theme.colors.gray[200]};
  background-color: ${theme.colors.white};
  padding: 1rem 1.5rem;
`;

export const CategoryList = styled.div`
  display: flex;
  gap: 0.75rem;
  overflow-x: auto;
  padding-bottom: 0.25rem;
  
  /* Custom scrollbar */
  &::-webkit-scrollbar {
    height: 4px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: ${theme.colors.gray[200]};
    border-radius: ${theme.borderRadius.full};
  }
`;

export const CategoryButton = styled.button<{ active: boolean }>`
  border-radius: ${theme.borderRadius.xl};
  padding: 0.625rem 1.5rem;
  font-size: 0.875rem;
  font-weight: ${theme.typography.fontWeight.bold};
  transition: all 0.2s ease;
  white-space: nowrap;
  border: none;
  cursor: pointer;
  
  &:active {
    transform: scale(0.95);
  }
  
  ${props => props.active ? `
    background-color: ${theme.colors.gray[900]};
    color: ${theme.colors.white};
    box-shadow: 0 4px 6px -1px ${theme.colors.black}1a, 0 2px 4px -1px ${theme.colors.black}0f;
  ` : `
    background-color: ${theme.colors.gray[100]};
    color: ${theme.colors.gray[500]};
    &:hover {
      background-color: ${theme.colors.gray[200]};
      color: ${theme.colors.gray[700]};
    }
  `}
`;

export const ProductArea = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
  
  @media (min-width: 768px) {
    padding: 2rem;
  }
  
  /* Custom scrollbar */
  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: ${theme.colors.gray[200]};
    border-radius: ${theme.borderRadius.full};
  }
`;

export const SearchBox = styled.div`
  position: relative;
  flex: 1;
  
  svg {
    position: absolute;
    left: 1rem;
    top: 50%;
    transform: translateY(-50%);
    color: ${theme.colors.gray[400]};
    pointer-events: none;
  }
`;

export const VoidButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border-radius: ${theme.borderRadius.xl};
  border: 1px solid ${theme.colors.red[100]};
  background-color: ${theme.colors.red[50]};
  padding: 0.875rem 1.5rem;
  font-size: 0.875rem;
  font-weight: ${theme.typography.fontWeight.bold};
  color: ${theme.colors.red[500]};
  transition: all 0.2s ease;
  cursor: pointer;
  
  &:hover {
    background-color: ${theme.colors.red[100]};
    color: ${theme.colors.red[700]};
  }
  
  &:active {
    transform: scale(0.95);
  }
`;
