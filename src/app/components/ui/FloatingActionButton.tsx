import React from "react";
import styled from "@emotion/styled";
import { Plus } from "lucide-react";
import { theme } from "../../../core/styles/theme";

const FABContainer = styled.button`
  position: fixed;
  bottom: 80px; /* Above the bottom nav */
  right: 20px;
  width: 56px;
  height: 56px;
  border-radius: 28px;
  background: ${theme.colors.emerald[600]};
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
  border: none;
  cursor: pointer;
  z-index: 900;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);

  &:active {
    scale: 0.9;
    background: ${theme.colors.emerald[700]};
  }

  @media (min-width: 1024px) {
    display: none;
  }
`;

interface FloatingActionButtonProps {
  onClick: () => void;
  icon?: React.ReactNode;
}

const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({ onClick, icon }) => {
  return (
    <FABContainer onClick={onClick}>
      {icon || <Plus size={24} strokeWidth={3} />}
    </FABContainer>
  );
};

export default FloatingActionButton;
