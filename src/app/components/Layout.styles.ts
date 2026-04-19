import styled from '@emotion/styled';
import { Link } from 'react-router';
import { theme } from '../../core/styles/theme';

export const LayoutWrapper = styled.div`
  display: flex;
  height: 100vh;
  width: 100vw;
  background-color: ${theme.colors.background};
  overflow: hidden;
`;

export const Sidebar = styled.aside<{ $collapsed: boolean; $mobileOpen?: boolean }>`
  border-right: 1px solid ${theme.colors.secondary};
  background-color: ${theme.colors.dark.background};
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  flex-direction: column;
  width: ${props => props.$collapsed ? '5rem' : '18rem'};
  z-index: 1001;
  box-shadow: 10px 0 30px -15px rgba(0,0,0,0.2);

  @media (max-width: 1023px) {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    width: 80% !important;
    max-width: 300px;
    transform: ${props => props.$mobileOpen ? 'translateX(0)' : 'translateX(-100%)'};
    box-shadow: 20px 0 50px rgba(0,0,0,0.2);
  }
`;

export const SidebarOverlay = styled.div<{ $show: boolean }>`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.4);
  backdrop-filter: blur(4px);
  z-index: 1000;
  display: ${props => props.$show ? 'block' : 'none'};
  transition: opacity 0.3s ease;
  
  @media (min-width: 1024px) {
    display: none;
  }
`;

export const SidebarHeader = styled.div`
  height: 4rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 0.75rem;
  border-bottom: 1px solid ${theme.colors.secondary};
  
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
  border: 1px solid ${theme.colors.secondary};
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
  transition: all 0.2s ease;
  text-decoration: none;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-size: 0.625rem;
  
  ${props => props.$active ? `
    background-color: ${theme.colors.secondary};
    color: white;
  ` : `
    color: ${theme.colors.mutedForeground};
    &:hover {
      background-color: ${theme.colors.secondary}44;
      color: white;
    }
  `}
`;

export const UserProfileCard = styled.div`
  border-top: 1px solid ${theme.colors.secondary};
  padding: 0.75rem;
`;

export const RoleButton = styled.button`
  display: flex;
  width: 100%;
  align-items: center;
  gap: 0.75rem;
  border-radius: ${theme.borderRadius.xl};
  border: 1px solid ${theme.colors.secondary};
  background-color: ${theme.colors.dark.background};
  color: white;
  padding: 0.5rem 0.75rem;
  transition: background-color 0.2s ease;
  cursor: pointer;
  
  &:hover {
    background-color: ${theme.colors.secondary};
  }
`;

export const Avatar = styled.div`
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 50%;
  background: linear-gradient(to bottom right, ${theme.colors.primary}, ${theme.colors.secondary});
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

  @media (max-width: 1023px) {
    padding-bottom: 64px; /* Space for BottomNav */
  }
`;

export const Header = styled.header`
  height: 4.5rem;
  background-color: rgba(238, 238, 238, 0.8); /* Match #EEEEEE with glass */
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid ${theme.colors.secondary}22;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1rem;
  z-index: 40;

  @media (min-width: 1024px) {
    padding: 0 1.5rem;
  }
`;

export const MobileHamburger = styled.button`
  padding: 0.5rem;
  margin-right: 0.5rem;
  border-radius: ${theme.borderRadius.lg};
  color: ${theme.colors.slate[600]};
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  @media (min-width: 1024px) {
    display: none;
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
    color: ${theme.colors.status.error};
    &:hover { background-color: ${theme.colors.status.error}22; }
  ` : `
    color: ${theme.colors.dark.foreground};
    &:hover { background-color: ${theme.colors.secondary}; }
  `}
  
  &:not(:last-child) {
    border-bottom: 1px solid ${theme.colors.secondary};
  }
`;
