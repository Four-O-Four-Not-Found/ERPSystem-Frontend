import styled from '@emotion/styled';
import { theme } from '../../core/styles/theme';
import { Card } from '../../core/styles/BaseComponents.styles';

export const FilterSection = styled(Card)`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

export const SearchWrapper = styled.div`
  flex: 1;
  position: relative;
  
  svg {
    position: absolute;
    left: 0.75rem;
    top: 50%;
    transform: translateY(-50%);
    color: ${theme.colors.gray[400]};
    pointer-events: none;
  }
`;

export const TransactionList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const TransactionCard = styled.button<{ selected: boolean }>`
  width: 100%;
  text-align: left;
  background-color: ${theme.colors.white};
  border-radius: ${theme.borderRadius.lg};
  padding: 1.25rem;
  border: 1px solid ${props => props.selected ? theme.colors.blue[600] : theme.colors.gray[200]};
  box-shadow: ${props => props.selected ? theme.shadows.md : 'none'};
  transition: all 0.2s ease;
  cursor: pointer;
  
  &:hover {
    border-color: ${props => props.selected ? theme.colors.blue[600] : theme.colors.gray[300]};
  }
`;

export const HistoryGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
  height: calc(100vh - 400px); /* Adjust based on stats + filter height */
  min-height: 0;
  margin-top: 1.5rem;
  
  @media (min-width: 1024px) {
    grid-template-columns: 1fr 380px;
  }
`;

export const StickySidebar = styled.div`
  @media (min-width: 1024px) {
    height: 100%;
    overflow-y: auto;
  }
`;

export const DetailView = styled(Card)`
  padding: 1.5rem;
`;

export const DetailHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
  
  h3 {
    font-weight: ${theme.typography.fontWeight.semibold};
    color: ${theme.colors.gray[900]};
  }
`;

export const DetailRow = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
  font-size: 0.875rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid ${theme.colors.gray[200]};
  margin-bottom: 1rem;
  
  .label {
    color: ${theme.colors.gray[600]};
  }
  
  .value {
    font-weight: ${theme.typography.fontWeight.medium};
    color: ${theme.colors.gray[900]};
    &.mono { font-family: monospace; }
  }
`;

export const DeliveryInfo = styled.div`
  background-color: ${theme.colors.blue[50]};
  border-radius: ${theme.borderRadius.lg};
  padding: 1rem;
  font-size: 0.875rem;
  margin-bottom: 1rem;
  
  .title {
    font-weight: ${theme.typography.fontWeight.medium};
    color: ${theme.colors.gray[900]};
    margin-bottom: 0.75rem;
  }
`;

export const ItemRow = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 0.875rem;
  padding: 0.5rem 0;
  
  &:not(:last-child) {
    border-bottom: 1px solid ${theme.colors.gray[100]};
  }
  
  .item-info {
    flex: 1;
  }
  
  .item-name {
    font-weight: ${theme.typography.fontWeight.medium};
    color: ${theme.colors.gray[900]};
  }
  
  .item-meta {
    font-size: 0.75rem;
    color: ${theme.colors.gray[500]};
  }
  
  .item-price {
    font-weight: ${theme.typography.fontWeight.medium};
    color: ${theme.colors.gray[900]};
  }
`;

export const TotalSection = styled.div`
  padding-top: 1rem;
  border-top: 1px solid ${theme.colors.gray[200]};
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  .label {
    font-weight: ${theme.typography.fontWeight.semibold};
    color: ${theme.colors.gray[900]};
  }
  
  .value {
    font-size: 1.25rem;
    font-weight: ${theme.typography.fontWeight.bold};
    color: ${theme.colors.gray[900]};
  }
`;

export const FloatingButton = styled.button`
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  background-color: ${theme.colors.blue[600]};
  color: ${theme.colors.white};
  border-radius: ${theme.borderRadius.full};
  box-shadow: ${theme.shadows.lg};
  font-weight: ${theme.typography.fontWeight.medium};
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: ${theme.colors.blue[700]};
    transform: translateY(-2px);
    box-shadow: ${theme.shadows.xl};
  }
`;

export const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background-color: ${theme.colors.overlay};
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  padding: 1rem;
`;

export const ModalContent = styled.div<{ maxWidth?: string }>`
  background-color: ${theme.colors.white};
  border-radius: ${theme.borderRadius.lg};
  padding: 1.5rem;
  max-width: ${props => props.maxWidth || '56rem'};
  width: 100%;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: ${theme.shadows.xl};
`;
