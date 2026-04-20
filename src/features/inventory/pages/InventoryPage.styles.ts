import styled from '@emotion/styled';
import { Card } from '../../../core/styles/BaseComponents.styles';

export const InventoryContainer = styled.div`
  display: flex;
  height: calc(100vh - 64px); 
  max-height: calc(100vh - 64px);
  flex-direction: column;
  padding: 1rem 1.5rem;
  overflow: hidden;
  gap: 1rem;
`;

export const ControlCard = styled(Card)`
  border-radius: 1.5rem;
  padding: 1.25rem;
  box-shadow: ${(props: any) => props.theme.shadows.sm};
  flex-shrink: 0;
  margin-bottom: 0.25rem;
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
    color: ${(props: any) => props.theme.colors.mutedForeground};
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
    background-color: ${(props: any) => props.theme.colors.muted};
    color: ${(props: any) => props.theme.colors.mutedForeground};
  }
  
  select {
    border-radius: 1rem;
    border: 1px solid ${(props: any) => props.theme.colors.border};
    background-color: ${(props: any) => props.theme.colors.card};
    padding: 0.875rem 1.5rem;
    font-size: 0.875rem;
    font-weight: 900;
    color: ${(props: any) => props.theme.colors.foreground};
    outline: none;
    transition: all 0.2s ease;
    
    &:focus {
      background-color: ${(props: any) => props.theme.colors.card};
      border-color: ${(props: any) => props.theme.colors.primary}88;
    }
  }
`;

export const ActionRow = styled.div`
  margin-top: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  border-top: 1px solid ${(props: any) => props.theme.colors.border};
  padding-top: 1.5rem;
`;

export const ContentGrid = styled.div`
  display: grid;
  flex: 1;
  gap: 2rem;
  min-height: 0;
  
  @media (min-width: 1024px) {
    grid-template-columns: minmax(0, 1fr) 28rem;
  }
`;

export const StyledRestockButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.625rem;
  border-radius: 1rem;
  background-color: ${(props: any) => props.theme.colors.orange[500]};
  padding: 0.75rem 1.5rem;
  font-size: 0.875rem;
  font-weight: 900;
  color: #FFFFFF;
  box-shadow: 0 10px 15px -3px rgba(249, 115, 22, 0.2);
  transition: all 0.2s ease;
  border: none;
  cursor: pointer;
  
  &:hover {
    background-color: ${(props: any) => props.theme.colors.orange[600]};
    transform: translateY(-2px);
  }
`;

export const NewProductButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.625rem;
  border-radius: 1rem;
  background-color: ${(props: any) => props.theme.colors.primary};
  padding: 0.75rem 1.5rem;
  font-size: 0.875rem;
  font-weight: 900;
  color: #FFFFFF;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
  border: none;
  cursor: pointer;
  
  &:hover {
    filter: brightness(1.1);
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
  background-color: ${(props: any) => props.theme.colors.primary}1a;
  color: ${(props: any) => props.theme.colors.primary};
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
  border: none;
  cursor: pointer;
  
  &:hover {
    background-color: ${(props: any) => props.theme.colors.primary};
    color: ${(props: any) => props.theme.colors.white};
  }
`;
