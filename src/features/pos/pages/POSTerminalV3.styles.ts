import styled from '@emotion/styled';
import { theme } from '../../../core/styles/theme';

export const POSLayout = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: ${theme.colors.slate[50]};
  color: ${theme.colors.slate[900]};
  overflow: hidden;
`;

export const MainContent = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
`;

export const LeftPanel = styled.div`
  flex: 0 0 40%;
  display: flex;
  flex-direction: column;
  background-color: ${theme.colors.white};
  border-right: 1px solid ${theme.colors.slate[200]};
  overflow: hidden;
`;

export const RightPanel = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

export const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1.5rem;
  background-color: ${theme.colors.white};
  border-bottom: 1px solid ${theme.colors.slate[200]};
  box-shadow: ${theme.shadows.sm};
  z-index: 10;
`;

export const StatusIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 0.75rem;
  color: ${theme.colors.slate[500]};

  span {
      font-weight: 600;
      color: ${theme.colors.slate[700]};
  }
`;

export const TicketContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
`;

export const TicketFooter = styled.div`
  padding: 1.5rem;
  background-color: ${theme.colors.slate[50]};
  border-top: 2px solid ${theme.colors.slate[100]};
`;

export const TotalRow = styled.div<{ bold?: boolean; primary?: boolean }>`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
  font-size: ${props => props.bold ? '1.125rem' : '0.875rem'};
  font-weight: ${props => props.bold ? '700' : '500'};
  color: ${props => props.primary ? theme.colors.blue[600] : theme.colors.slate[700]};
`;

export const CatalogArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  gap: 1.5rem;
  overflow: hidden;
`;

export const CategoryTabs = styled.div`
  display: flex;
  gap: 0.5rem;
  overflow-x: auto;
  padding-bottom: 0.5rem;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
`;

export const CategoryTab = styled.button<{ active?: boolean }>`
  padding: 0.5rem 1.25rem;
  border-radius: ${theme.borderRadius.full};
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
  transition: all 0.2s;
  background-color: ${props => props.active ? theme.colors.blue[600] : theme.colors.white};
  color: ${props => props.active ? theme.colors.white : theme.colors.slate[600]};
  border: 1px solid ${props => props.active ? theme.colors.blue[600] : theme.colors.slate[200]};
  box-shadow: ${props => props.active ? theme.shadows.md : 'none'};

  &:hover {
      border-color: ${theme.colors.blue[400]};
  }
`;

export const ProductGrid = styled.div`
  flex: 1;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 1rem;
  overflow-y: auto;
  padding-right: 0.5rem;
`;

export const ProductTile = styled.button`
  display: flex;
  flex-direction: column;
  aspect-ratio: 1;
  padding: 1rem;
  background-color: ${theme.colors.white};
  border: 1px solid ${theme.colors.slate[200]};
  border-radius: ${theme.borderRadius.lg};
  text-align: left;
  transition: all 0.2s;
  cursor: pointer;

  &:hover {
      transform: translateY(-2px);
      border-color: ${theme.colors.blue[400]};
      box-shadow: ${theme.shadows.md};
  }

  &:active {
      transform: scale(0.98);
  }
`;

export const TileName = styled.span`
  font-size: 0.875rem;
  font-weight: 600;
  color: ${theme.colors.slate[900]};
  margin-bottom: auto;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

export const TilePrice = styled.span`
  font-size: 0.8125rem;
  font-weight: 700;
  color: ${theme.colors.blue[600]};
`;

export const ActionFooter = styled.footer`
  height: 100px;
  background-color: ${theme.colors.white};
  border-top: 1px solid ${theme.colors.slate[200]};
  padding: 1rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
`;

export const PrimaryAction = styled.button<{ variant?: 'danger' | 'warning' | 'primary' }>`
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  border-radius: ${theme.borderRadius.lg};
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-size: 0.75rem;
  transition: all 0.2s;

  ${props => {
      switch(props.variant) {
          case 'danger': return `
              background-color: ${theme.colors.red[50]};
              color: ${theme.colors.red[600]};
              border: 1px solid ${theme.colors.red[100]};
              &:hover { background-color: ${theme.colors.red[100]}; }
          `;
          case 'warning': return `
              background-color: ${theme.colors.orange[50]};
              color: ${theme.colors.orange[600]};
              border: 1px solid ${theme.colors.orange[100]};
              &:hover { background-color: ${theme.colors.orange[100]}; }
          `;
          default: return `
              background-color: ${theme.colors.blue[600]};
              color: ${theme.colors.white};
              border: 1px solid ${theme.colors.blue[600]};
              box-shadow: ${theme.shadows.md};
              &:hover { background-color: ${theme.colors.blue[700]}; }
          `;
      }
  }}
`;

export const CheckoutButton = styled(PrimaryAction)`
  flex: 2;
  font-size: 1rem;
`;
