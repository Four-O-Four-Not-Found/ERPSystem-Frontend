import React from "react";
import { useNavigate, useLocation } from "react-router";
import styled from "@emotion/styled";
import { theme } from "../../../core/styles/theme";
import { navItems } from "../layout/layoutConfig";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const BottomNavContainer = styled.nav`
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 64px;
  background: ${(props: any) => props.theme.colors.glassBackground};
  backdrop-filter: blur(20px);
  border-top: 1px solid ${(props: any) => props.theme.colors.glassBorder};
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 0 10px;
  z-index: 1000;

  @media (min-width: 1024px) {
    display: none;
  }
`;

const NavButton = styled.button<{ active: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  background: none;
  border: none;
  color: ${(props) => props.active ? props.theme.colors.status.info : props.theme.colors.mutedForeground};
  transition: all 0.2s ease;
  flex: 1;
  padding: 8px 0;

  span {
    font-size: 9px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  svg {
    width: 20px;
    height: 20px;
  }
`;

interface MobileBottomNavProps {
  role: string;
}

const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ role }) => {
  const navigate = useNavigate();
  const location = useLocation();

  // Pick top 4-5 items based on role for the bottom nav
  const getPrimaryItems = () => {
    const all = navItems.filter(item => item.roles.includes(role));
    // Logical priority: Dashboard, POS (if cashier), Inventory, Finance
    return all.slice(0, 5); 
  };

  const primaryItems = getPrimaryItems();

  return (
    <BottomNavContainer>
      {primaryItems.map((item) => {
        const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
        const Icon = item.icon;

        return (
          <NavButton 
            key={item.path} 
            active={isActive}
            onClick={() => navigate(item.path)}
          >
            <FontAwesomeIcon icon={Icon} style={{ fontSize: "20px" }} />
            <span>{item.label.split(' ')[0]}</span>
          </NavButton>
        );
      })}
    </BottomNavContainer>
  );
};

export default MobileBottomNav;
