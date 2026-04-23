import styled from '@emotion/styled';
import { 
	UnifiedCard, 
	StatCard 
} from '../../../core/styles/Surfaces.styles';
import { PageContainer } from '../../../core/styles/Layout.styles';
import { Button, SearchInputWrapper } from '../../../core/styles/Controls.styles';

export const InventoryContainer = styled(PageContainer)``;

export const ControlCard = styled(UnifiedCard)`
  padding: 0.9rem 1rem;
  margin-bottom: 0;
`;

export const SearchBarRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

export const SearchWrapper = styled(SearchInputWrapper)`
  flex: 1;
`;

export const FilterWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  .icon-box {
    display: flex;
    height: 2.5rem;
    width: 2.5rem;
    align-items: center;
    justify-content: center;
    border-radius: 0.85rem;
    background-color: ${(props: any) => props.theme.colors.muted};
    color: ${(props: any) => props.theme.colors.mutedForeground};
  }
  
  select {
    border-radius: 1rem;
    border: 1px solid ${(props: any) => props.theme.colors.border};
    background-color: ${(props: any) => props.theme.colors.card};
    padding: 0.65rem 1rem;
    font-size: 0.8rem;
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
  margin-top: 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  border-top: 1px solid ${(props: any) => props.theme.colors.border};
  padding-top: 0.9rem;
`;

export const ContentGrid = styled.div`
  display: grid;
  flex: 1;
  gap: 1rem;
  min-height: 0;
  
  @media (min-width: 1024px) {
    grid-template-columns: minmax(0, 1fr) 28rem;
  }
`;

export const StyledRestockButton = styled(Button)`
  background-color: ${(props: any) => props.theme.colors.orange[500]};
  color: #FFFFFF;
  box-shadow: 0 10px 15px -3px rgba(249, 115, 22, 0.2);
  
  &:hover {
    background-color: ${(props: any) => props.theme.colors.orange[600]};
  }
`;

export const NewProductButton = styled(Button)``;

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
export const TableSurface = styled(UnifiedCard)`
  display: flex;
  flex: 1;
  min-height: 0;
  padding: 0;
  overflow: hidden;
  border-radius: 2rem;
  border: 1px solid ${(props: any) => props.theme.colors.border};
  background-color: ${(props: any) => props.theme.colors.card};
`;
