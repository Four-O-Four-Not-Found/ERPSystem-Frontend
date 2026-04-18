import styled from '@emotion/styled';
import { Link } from 'react-router';
import { theme } from '../../core/styles/theme';

export const LayoutWrapper = styled.div`
  display: flex;
  height: 100vh;
  width: 100vw;
  background: linear-gradient(to bottom right, ${theme.colors.emerald[50]}, ${theme.colors.white}, ${theme.colors.red[50]});
  overflow: hidden;
`;

export const Sidebar = styled.aside<{ $collapsed: boolean }>`
  border-right: 1px solid ${theme.colors.emerald[100]};
  background-color: ${theme.colors.glassBackground};
  backdrop-filter: blur(4px);
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  width: ${props => props.$collapsed ? '4rem' : '16rem'};
`;

export const SidebarHeader = styled.div`
  height: 4rem;
  display: flex;
  items-center: center;
  justify-content: space-between;
  padding: 0 0.75rem;
  border-bottom: 1px solid ${theme.colors.emerald[100]};
  
  @media (min-width: 640px) {
    padding: 0 1rem;
  }
`;

export const LogoContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

export const LogoImage = styled.img`
  height: 2.5rem;
  width: 2.5rem;
  border-radius: ${theme.borderRadius.xl};
  border: 1px solid ${theme.colors.emerald[100]};
  object-fit: cover;
`;

export const NavContainer = styled.nav`
  flex: 1;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

export const StyledNavLink = styled(Link, {
  shouldForwardProp: (prop) => prop !== '$active'
})<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
  border-radius: ${theme.borderRadius.lg};
  transition: background-color 0.2s ease;
  text-decoration: none;
  
  ${props => props.$active ? `
    background-color: ${theme.colors.emerald[50]};
    color: ${theme.colors.emerald[700]};
  ` : `
    color: ${theme.colors.slate[700]};
    &:hover {
      background-color: ${theme.colors.red[50]};
    }
  `}
`;

export const UserProfileCard = styled.div`
  border-top: 1px solid ${theme.colors.emerald[100]};
  padding: 0.75rem;
`;

export const RoleButton = styled.button`
  display: flex;
  width: 100%;
  align-items: center;
  gap: 0.75rem;
  border-radius: ${theme.borderRadius.xl};
  border: 1px solid ${theme.colors.emerald[100]};
  background-color: ${theme.colors.white};
  padding: 0.5rem 0.75rem;
  transition: background-color 0.2s ease;
  cursor: pointer;
  
  &:hover {
    background-color: ${theme.colors.emerald[50]};
  }
`;

export const Avatar = styled.div`
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 50%;
  background: linear-gradient(to bottom right, ${theme.colors.emerald[600]}, ${theme.colors.red[600]});
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${theme.colors.white};
  font-size: 0.875rem;
`;

export const MainContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 100vh;
`;

export const Header = styled.header`
  height: 4rem;
  background-color: ${theme.colors.white}e6;
  border-bottom: 1px solid ${theme.colors.emerald[100]};
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 0.75rem;
  backdrop-filter: blur(4px);
  
  @media (min-width: 640px) {
    padding: 0 1rem;
  }
  
  @media (min-width: 1024px) {
    padding: 0 1.5rem;
  }
`;

export const DropdownMenu = styled.div<{ $alignment?: 'left' | 'right' }>`
  position: absolute;
  ${props => props.$alignment === 'right' ? 'right: 0;' : 'left: 0;'}
  z-index: 20;
  margin-top: 0.5rem;
  width: 13rem;
  overflow: hidden;
  border-radius: ${theme.borderRadius.xl};
  border: 1px solid ${theme.colors.emerald[100]};
  background-color: ${theme.colors.white};
  box-shadow: ${theme.shadows.lg};
`;

export const DropdownItem = styled.button<{ $variant?: 'danger' | 'default' }>`
  display: flex;
  width: 100%;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  font-weight: ${theme.typography.fontWeight.medium};
  transition: background-color 0.2s ease;
  background: transparent;
  border: none;
  cursor: pointer;
  
  ${props => props.$variant === 'danger' ? `
    color: ${theme.colors.red[700]};
    &:hover { background-color: ${theme.colors.red[50]}; }
  ` : `
    color: ${theme.colors.slate[700]};
    &:hover { background-color: ${theme.colors.emerald[50]}; }
  `}
  
  &:not(:last-child) {
    border-bottom: 1px solid ${theme.colors.emerald[100]};
  }
`;
