import styled from "@emotion/styled";

export const TableRoot = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  background-color: ${(props) => props.theme.colors.card};
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  overflow: hidden;
  border: 1px solid ${(props) => props.theme.colors.border};
  border-radius: 2rem;
  transition: ${(props) => props.theme.transitions.default};
  box-shadow: ${(props) =>
    props.theme.mode === "dark"
      ? props.theme.shadows.lg
      : props.theme.shadows.md};
`;

export const Toolbar = styled.div`
  padding: 1.5rem 2rem;
  border-bottom: 1px solid ${(props) => props.theme.colors.border};
  background-color: ${(props) => props.theme.colors.glassBackground};
  backdrop-filter: blur(20px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1.5rem;
  flex-shrink: 0;

  @media (min-width: 640px) {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
  }
`;

export const StickyHeader = styled.thead`
  position: sticky;
  top: 0;
  z-index: 10;
  background-color: ${(props) => props.theme.colors.glassBackground};
  backdrop-filter: blur(16px);
  border-bottom: 1px solid ${(props) => props.theme.colors.border};
`;

export const TableRow = styled.tr<{ $isSelected?: boolean }>`
  transition: all 0.2s ease;
  cursor: pointer;
  border-bottom: 1px solid ${(props) => props.theme.colors.border};
  background-color: ${(props) => {
    if (props.$isSelected) return props.theme.colors.primary + "15";
    return "transparent";
  }};

  &:hover {
    background-color: ${(props) => props.theme.colors.muted};
    filter: brightness(1.05);
    transform: none; 
  }
`;

export const TableCellContent = styled.span`
  font-size: 0.875rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: ${(props) => props.theme.colors.foreground};

  tr:hover & {
    color: ${(props) => props.theme.colors.primary};
  }
`;

export const Footer = styled.div`
  padding: 1.5rem 2rem;
  border-top: 1px solid ${(props) => props.theme.colors.border};
  background-color: ${(props) => props.theme.colors.glassBackground};
  backdrop-filter: blur(20px);
  display: flex;
  flex-direction: column;
  gap: 1rem;
  flex-shrink: 0;

  @media (min-width: 640px) {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
`;
