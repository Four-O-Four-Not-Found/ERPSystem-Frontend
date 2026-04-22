import styled from '@emotion/styled';
import { theme } from '../../../core/styles/theme';

const posColors = {
  navy950: '#07111f',
  navy900: '#0b1b33',
  navy800: '#123055',
  navy700: '#1a4677',
  navy100: '#dbe8f8',
  navy50: '#eef4fb',
  ink: '#000000',
  white: '#ffffff',
  border: '#1d3557',
  mutedBorder: '#d5e0ef',
  textSoft: '#93a9c5',
};

export const POSLayout = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  background:
    radial-gradient(circle at top right, rgba(26, 70, 119, 0.08), transparent 24%),
    linear-gradient(180deg, #ffffff 0%, #f7fafe 100%);
  color: ${posColors.navy900};
  overflow: hidden;
`;

export const MainContent = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
`;

export const LeftPanel = styled.div`
  flex: 0 0 34%;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #ffffff 0%, ${posColors.navy50} 100%);
  border-left: 1px solid rgba(11, 27, 51, 0.1);
  overflow: hidden;
`;

export const RightPanel = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  background: transparent;
  overflow: hidden;
`;

export const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5rem 1rem;
  background: rgba(255, 255, 255, 0.94);
  border-bottom: 1px solid rgba(11, 27, 51, 0.08);
  box-shadow: 0 18px 40px rgba(7, 17, 31, 0.08);
  backdrop-filter: blur(14px);
  z-index: 10;
`;

export const StatusIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.7rem;
  color: ${posColors.navy700};

  span {
      font-weight: 600;
      color: ${posColors.navy900};
  }
`;

export const TicketContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0.75rem;
`;

export const TicketFooter = styled.div`
  padding: 0.9rem;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, ${posColors.navy50} 100%);
  border-top: 1px solid rgba(11, 27, 51, 0.08);
`;

export const TotalRow = styled.div<{ bold?: boolean; primary?: boolean }>`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.35rem;
  font-size: ${props => props.bold ? '1rem' : '0.8rem'};
  font-weight: ${props => props.bold ? '700' : '500'};
  color: ${props => props.primary ? posColors.ink : posColors.navy900};
`;

export const CatalogArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 1rem;
  gap: 0.75rem;
  overflow: hidden;
`;

export const CategoryTabs = styled.div`
  display: flex;
  gap: 0.35rem;
  overflow-x: auto;
  padding-bottom: 0.25rem;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
`;

export const CategoryTab = styled.button<{ active?: boolean }>`
  padding: 0.4rem 0.9rem;
  border-radius: ${theme.borderRadius.full};
  font-size: 0.7rem;
  font-weight: 600;
  white-space: nowrap;
  transition: all 0.2s;
  background-color: ${props => props.active ? posColors.ink : 'rgba(255, 255, 255, 0.96)'};
  color: ${props => props.active ? posColors.white : posColors.navy900};
  border: 1px solid ${props => props.active ? posColors.ink : posColors.mutedBorder};
  box-shadow: ${props => props.active ? '0 14px 30px rgba(0, 0, 0, 0.28)' : 'none'};

  &:hover {
      border-color: ${props => props.active ? posColors.ink : posColors.navy700};
  }
`;

export const ProductGrid = styled.div`
  flex: 1;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(124px, 1fr));
  gap: 0.75rem;
  overflow-y: auto;
  padding-right: 0.25rem;
`;

export const ProductTile = styled.button`
  display: flex;
  flex-direction: column;
  position: relative;
  display: flex;
  flex-direction: column;
  aspect-ratio: 1;
  padding: 0.8rem;
  position: relative;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.99) 0%, rgba(238, 244, 251, 0.98) 100%);
  border: 1px solid ${posColors.mutedBorder};
  border-radius: ${theme.borderRadius.lg};
  text-align: left;
  transition: all 0.2s;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  opacity: ${props => props.disabled ? 0.6 : 1};
  filter: ${props => props.disabled ? 'grayscale(0.4)' : 'none'};

  &:hover {
      transform: ${props => props.disabled ? 'none' : 'translateY(-2px)'};
      border-color: ${props => props.disabled ? posColors.mutedBorder : posColors.navy700};
      box-shadow: ${props => props.disabled ? 'none' : '0 18px 36px rgba(4, 14, 28, 0.22)'};
  }

  &:active {
      transform: ${props => props.disabled ? 'none' : 'scale(0.98)'};
  }
`;

export const TileName = styled.span`
  font-size: 0.8rem;
  font-weight: 600;
  color: ${posColors.navy900};
  margin-bottom: auto;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

export const TilePrice = styled.span`
  font-size: 0.75rem;
  font-weight: 700;
  color: ${posColors.ink};
`;

export const SoldOutBadge = styled.div`
  position: absolute;
  top: 0.8rem;
  right: 0.8rem;
  background: #ef4444;
  color: white;
  font-size: 8px;
  font-weight: 900;
  padding: 2px 6px;
  border-radius: 4px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  box-shadow: 0 4px 10px rgba(239, 68, 68, 0.3);
  z-index: 1;
`;

export const ActionFooter = styled.footer`
  height: 84px;
  background: rgba(255, 255, 255, 0.96);
  border-top: 1px solid rgba(11, 27, 51, 0.08);
  padding: 0.75rem 1rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

export const PrimaryAction = styled.button<{ variant?: 'danger' | 'warning' | 'primary' }>`
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  border-radius: 0.85rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-size: 0.75rem;
  transition: all 0.2s;
  border: 1px solid transparent;

  &:disabled {
      opacity: 0.45;
      cursor: not-allowed;
      box-shadow: none;
      transform: none;
  }

  ${props => {
      switch(props.variant) {
          case 'danger': return `
              background-color: rgba(255, 255, 255, 0.96);
              color: ${posColors.ink};
              border-color: rgba(0, 0, 0, 0.18);
              &:hover { background-color: ${posColors.white}; border-color: ${posColors.ink}; }
          `;
          case 'warning': return `
              background-color: ${posColors.navy900};
              color: ${posColors.white};
              border-color: ${posColors.navy900};
              &:hover { background-color: ${posColors.navy800}; border-color: ${posColors.navy800}; }
          `;
          default: return `
              background: linear-gradient(135deg, ${posColors.ink} 0%, ${posColors.navy950} 100%);
              color: ${posColors.white};
              border-color: rgba(11, 27, 51, 0.18);
              box-shadow: 0 16px 30px rgba(7, 17, 31, 0.14);
              &:hover { background: linear-gradient(135deg, ${posColors.navy950} 0%, ${posColors.navy900} 100%); }
          `;
      }
  }}
`;

export const CheckoutButton = styled(PrimaryAction)`
  flex: 2;
  font-size: 0.9rem;
`;
