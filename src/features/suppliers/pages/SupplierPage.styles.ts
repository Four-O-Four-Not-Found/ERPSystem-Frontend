import styled from '@emotion/styled';
import { theme } from '../../../core/styles/theme';

export const SupplierContainer = styled.div`
  display: flex;
  height: calc(100vh - 64px);
  flex-direction: column;
  background-color: ${theme.colors.gray[50]};
  overflow: hidden;
`;

export const SupplyHeader = styled.div`
  border-bottom: 1px solid ${theme.colors.gray[200]};
  background-color: ${theme.colors.glassBackground};
  padding: 2rem;
  box-shadow: ${theme.shadows.sm};
  backdrop-filter: blur(12px);
`;

export const HeaderContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  
  @media (min-width: 1024px) {
    flex-direction: row;
    align-items: flex-start;
    justify-content: space-between;
  }
`;

export const TitleSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  
  .badge {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    
    .dot {
      height: 0.5rem;
      width: 0.5rem;
      border-radius: ${theme.borderRadius.full};
      background-color: ${theme.colors.blue[600]};
      animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }
    
    .text {
      font-size: 0.625rem;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.3em;
      color: ${theme.colors.blue[600]};
    }
  }
  
  h1 {
    font-size: 1.875rem;
    font-weight: 900;
    color: ${theme.colors.gray[900]};
    letter-spacing: -0.025em;
  }
  
  p {
    max-width: 36rem;
    font-size: 0.875rem;
    font-weight: ${theme.typography.fontWeight.medium};
    color: ${theme.colors.gray[500]};
  }
  
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: .5; }
  }
`;

export const OnboardButton = styled.button`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  overflow: hidden;
  border-radius: 1rem;
  background-color: ${theme.colors.gray[900]};
  padding: 1rem 2rem;
  font-size: 0.875rem;
  font-weight: 900;
  color: ${theme.colors.white};
  box-shadow: 0 10px 15px -3px ${theme.colors.black}1a;
  transition: all 0.2s ease;
  border: none;
  cursor: pointer;
  
  &:hover {
    background-color: ${theme.colors.black};
  }
  
  &:active {
    transform: scale(0.95);
  }
  
  .line {
    position: absolute;
    bottom: -0.25rem;
    left: 0;
    right: 0;
    height: 0.25rem;
    width: 0;
    background-color: ${theme.colors.white}33;
    transition: width 0.3s ease;
  }
  
  &:hover .line {
    width: 100%;
  }
`;

export const MainGrid = styled.div`
  display: grid;
  flex: 1;
  overflow: hidden;
  grid-template-columns: 1fr;
  gap: 0; /* Removing gap for a cleaner edge-to-edge sidebar look */
  
  @media (min-width: 1024px) {
    grid-template-columns: minmax(0, 1fr) 22rem;
  }
  
  @media (min-width: 1280px) {
    grid-template-columns: minmax(0, 1fr) 24rem;
  }
`;

export const SidebarArea = styled.aside`
  border-left: 1px solid ${theme.colors.gray[200]};
  background-color: ${theme.colors.white};
  padding: 1.5rem;
  
  @media (min-width: 768px) {
    padding: 2rem;
  }
`;

export const ContentArea = styled.main`
  overflow-y: auto;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
  
  @media (min-width: 768px) {
    padding: 2.5rem;
  }
  
  /* Custom scrollbar */
  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: ${theme.colors.gray[200]};
    border-radius: ${theme.borderRadius.full};
  }
`;

export const EmptyState = styled.div`
  display: flex;
  height: 60vh;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  text-align: center;
  
  .icon-wrapper {
    position: relative;
    margin-bottom: 2rem;
    
    .pulse-bg {
      position: absolute;
      inset: 0;
      transform: scale(1.5);
      background-color: ${theme.colors.blue[100]};
      border-radius: ${theme.borderRadius.full};
      filter: blur(24px);
      opacity: 0.2;
      animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }
    
    .icon-box {
      position: relative;
      display: flex;
      height: 6rem;
      width: 6rem;
      align-items: center;
      justify-content: center;
      border-radius: 2.5rem;
      background-color: ${theme.colors.white};
      border: 1px solid ${theme.colors.gray[100]};
      box-shadow: 0 20px 25px -5px ${theme.colors.black}0d;
      color: ${theme.colors.gray[300]};
    }
  }
  
  h3 {
    font-size: 1.25rem;
    font-weight: 900;
    color: ${theme.colors.gray[900]};
  }
  
  p {
    margin-top: 0.5rem;
    max-width: 24rem;
    font-size: 0.875rem;
    font-weight: ${theme.typography.fontWeight.medium};
    color: ${theme.colors.gray[500]};
  }
`;
