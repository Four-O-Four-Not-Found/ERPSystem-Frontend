import styled from '@emotion/styled';
import { theme } from '../../../core/styles/theme';
import { Card } from '../../../core/styles/BaseComponents.styles';

export const InventoryContainer = styled.div`
  display: flex;
  height: 100%;
  flex-direction: column;
  padding: 1.5rem 0.75rem;
  
  @media (min-width: 640px) {
    padding: 1.5rem 1rem;
  }
  
  @media (min-width: 1024px) {
    padding: 1.5rem;
  }
`;

export const ControlCard = styled(Card)`
  border-radius: 2rem;
  padding: 1.5rem;
  box-shadow: 0 20px 25px -5px ${theme.colors.black}0d, 0 8px 10px -6px ${theme.colors.black}0d;
  flex-shrink: 0;
  margin-bottom: 2rem;
`;

export const SearchBarRow = styled.div`
  display: flex;
  align-items: center;
  gap: 1.5rem;
`;

export const SearchWrapper = styled.div`
  position: relative;
  flex: 1;
  
  svg {
    position: absolute;
    left: 1.25rem;
    top: 50%;
    transform: translateY(-50%);
    color: ${theme.colors.gray[300]};
    pointer-events: none;
  }
`;

export const FilterWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  
  .icon-box {
    display: flex;
    height: 3rem;
    width: 3rem;
    align-items: center;
    justify-content: center;
    border-radius: 1.25rem;
    background-color: ${theme.colors.gray[50]};
    color: ${theme.colors.gray[400]};
  }
  
  select {
    border-radius: 1rem;
    border: 1px solid ${theme.colors.gray[100]};
    background-color: ${theme.colors.gray[50]};
    padding: 0.875rem 1.5rem;
    font-size: 0.875rem;
    font-weight: 900;
    color: ${theme.colors.gray[900]};
    outline: none;
    transition: all 0.2s ease;
    
    &:focus {
      background-color: ${theme.colors.white};
      border-color: ${theme.colors.blue[400]};
    }
  }
`;

export const ActionRow = styled.div`
  margin-top: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  border-top: 1px solid ${theme.colors.gray[50]};
  padding-top: 1.5rem;
`;

export const ContentGrid = styled.div`
  display: grid;
  flex: 1;
  gap: 2rem;
  min-height: 0;
  
  @media (min-width: 1280px) {
    grid-template-columns: minmax(0, 1fr) 28rem;
  }
`;

export const StyledRestockButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.625rem;
  border-radius: 1rem;
  background-color: ${theme.colors.orange[500]};
  padding: 0.75rem 1.5rem;
  font-size: 0.875rem;
  font-weight: 900;
  color: ${theme.colors.white};
  box-shadow: 0 10px 15px -3px ${theme.colors.orange[500]}33;
  transition: all 0.2s ease;
  border: none;
  cursor: pointer;
  
  &:hover {
    background-color: ${theme.colors.orange[600]};
    transform: translateY(-2px);
  }
`;

export const NewProductButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.625rem;
  border-radius: 1rem;
  background-color: ${theme.colors.gray[900]};
  padding: 0.75rem 1.5rem;
  font-size: 0.875rem;
  font-weight: 900;
  color: ${theme.colors.white};
  box-shadow: 0 20px 25px -5px ${theme.colors.black}1a;
  transition: all 0.2s ease;
  border: none;
  cursor: pointer;
  
  &:hover {
    background-color: ${theme.colors.gray[800]};
    transform: translateY(-2px);
  }
`;

export const ExportPDFButton = styled.button`
  display: flex;
  height: 3rem;
  width: 3rem;
  align-items: center;
  justify-content: center;
  border-radius: 1rem;
  background-color: ${theme.colors.blue[50]};
  color: ${theme.colors.blue[600]};
  box-shadow: 0 1px 2px 0 ${theme.colors.black}0d;
  transition: all 0.2s ease;
  border: none;
  cursor: pointer;
  
  &:hover {
    background-color: ${theme.colors.blue[600]};
    color: ${theme.colors.white};
  }
`;
