import styled from "@emotion/styled";
import { keyframes } from "@emotion/react";

const swing = keyframes`
  0% { transform: rotate(0deg); }
  25% { transform: rotate(-35deg); }
  35% { transform: rotate(10deg); }
  45% { transform: rotate(0deg); }
  100% { transform: rotate(0deg); }
`;

const impact = keyframes`
  0% { transform: translateY(0); }
  34% { transform: translateY(0); }
  36% { transform: translateY(2px); }
  42% { transform: translateY(0); }
  100% { transform: translateY(0); }
`;

const spark1 = keyframes`
  0% { opacity: 0; transform: translate(0, 0) scale(0); }
  35% { opacity: 0; transform: translate(0, 0) scale(0); }
  36% { opacity: 1; transform: translate(-30px, -20px) scale(1); }
  60% { opacity: 0; transform: translate(-50px, -40px) scale(0.5); }
  100% { opacity: 0; }
`;

const spark2 = keyframes`
  0% { opacity: 0; transform: translate(0, 0) scale(0); }
  35% { opacity: 0; transform: translate(0, 0) scale(0); }
  36% { opacity: 1; transform: translate(30px, -20px) scale(1); }
  60% { opacity: 0; transform: translate(50px, -40px) scale(0.5); }
  100% { opacity: 0; }
`;

export const Overlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(15, 23, 42, 0.95);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  backdrop-filter: blur(8px);
`;

export const AnimationContainer = styled.div`
  position: relative;
  width: 200px;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const Hammer = styled.div`
  position: absolute;
  top: 40px;
  left: 60px;
  width: 80px;
  height: 80px;
  transform-origin: bottom right;
  animation: ${swing} 1.5s ease-in-out infinite;
  z-index: 2;

  svg {
    width: 100%;
    height: 100%;
    filter: drop-shadow(0 4px 6px rgba(0,0,0,0.3));
  }
`;

export const Nail = styled.div`
  position: absolute;
  bottom: 50px;
  width: 40px;
  height: 60px;
  animation: ${impact} 1.5s ease-in-out infinite;
  z-index: 1;

  svg {
    width: 100%;
    height: 100%;
  }
`;

interface SparkProps {
  index: number;
}

export const Spark = styled.div<SparkProps>`
  position: absolute;
  top: 90px;
  left: 95px;
  width: 6px;
  height: 6px;
  background: #fbbf24;
  border-radius: 50%;
  animation: ${props => props.index % 2 === 0 ? spark1 : spark2} 1.5s ease-out infinite;
  box-shadow: 0 0 10px #f59e0b;
`;

export const LoadingText = styled.h2`
  margin-top: 40px;
  color: #f8fafc;
  font-family: 'Inter', sans-serif;
  font-weight: 600;
  letter-spacing: -0.02em;
  opacity: 0.8;
  
  span {
    display: block;
    font-size: 0.875rem;
    font-weight: 400;
    text-align: center;
    color: #94a3b8;
    margin-top: 8px;
  }
`;
