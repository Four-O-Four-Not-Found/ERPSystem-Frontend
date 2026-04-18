import styled from '@emotion/styled';
import { theme } from '../../../core/styles/theme';

export const UsersContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  height: calc(100vh - 64px);
  max-height: calc(100vh - 64px);
  background-color: ${theme.colors.gray[50]};
  padding: 1.5rem;
  gap: 1.5rem;
  overflow: hidden;
  
  @media (min-width: 1024px) {
    grid-template-columns: minmax(0, 1fr) 350px;
    padding: 1.5rem 2rem;
  }
`;

export const GovernanceCard = styled.section`
  border-radius: 1.5rem;
  border: 1px solid ${theme.colors.gray[200]};
  background-color: ${theme.colors.glassBackground};
  padding: 1.5rem;
  box-shadow: ${theme.shadows.sm};
  backdrop-filter: blur(12px);
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

export const GovernanceHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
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

export const PersonnelButton = styled.button`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  overflow: hidden;
  border-radius: 1rem;
  background-color: ${theme.colors.blue[600]};
  padding: 1rem 2rem;
  font-size: 0.875rem;
  font-weight: 900;
  color: ${theme.colors.white};
  box-shadow: 0 10px 15px -3px ${theme.colors.blue[600]}33;
  transition: all 0.2s ease;
  border: none;
  cursor: pointer;
  
  &:hover {
    background-color: ${theme.colors.blue[700]};
    box-shadow: 0 20px 25px -5px ${theme.colors.blue[600]}4d;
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

export const StatsWrapper = styled.div`
  margin-top: 2.5rem;
`;
