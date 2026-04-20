import styled from "@emotion/styled";

export const TableRoot = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  background-color: ${(props) => props.theme.colors.card};
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  overflow: hidden;
  border: 1px solid ${(props) => props.theme.colors.border};
  border-radius: 1.5rem;
  transition: ${(props) => props.theme.transitions.default};
  box-shadow: ${(props) =>
    props.theme.mode === "dark"
      ? "0 4px 20px rgba(0, 0, 0, 0.15)"
      : "0 4px 20px rgba(8, 28, 61, 0.08)"};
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
    const isDark = props.theme.mode === "dark";
    if (props.$isSelected) return isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(8, 28, 61, 0.05)";
    return "transparent";
  }};

  &:hover {
    background-color: ${(props) =>
      props.theme.mode === "dark"
        ? "rgba(255, 255, 255, 0.02)"
        : "rgba(8, 28, 61, 0.02)"};
    filter: brightness(1.05);
    transform: none; 
  }
`;

export const TableCellContent = styled.span`
  font-size: 0.875rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: ${(props) => props.theme.colors.foreground}e6; // 90% opacity

  tr:hover & {
    color: ${(props) => props.theme.colors.foreground};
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
