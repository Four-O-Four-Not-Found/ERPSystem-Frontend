import styled from "@emotion/styled";

export const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background-color: ${(props: any) => props.theme.colors.overlay};
  backdrop-filter: blur(8px);
  z-index: 100;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 15vh;
  
  animation: fadeIn 0.2s ease-out;
  
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
`;

export const DialogContainer = styled.div`
  width: 100%;
  max-width: 650px;
  background-color: ${(props: any) => props.theme.colors.glassBackground};
  backdrop-filter: blur(40px);
  border-radius: 2rem;
  box-shadow: ${(props: any) => props.theme.shadows.xl};
  overflow: hidden;
  border: 1px solid ${(props: any) => props.theme.colors.glassBorder};
  
  animation: slideIn 0.2s ease-out;
  
  @keyframes slideIn {
    from { transform: translateY(-20px) scale(0.98); opacity: 0; }
    to { transform: translateY(0) scale(1); opacity: 1; }
  }
`;
