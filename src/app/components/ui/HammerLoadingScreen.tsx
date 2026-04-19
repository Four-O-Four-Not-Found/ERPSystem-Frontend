import React from "react";
import * as S from "./HammerLoadingScreen.styles";

interface HammerLoadingScreenProps {
  message?: string;
  submessage?: string;
}

const HammerLoadingScreen: React.FC<HammerLoadingScreenProps> = ({ 
  message = "Building the Future", 
  submessage = "Hard at work syncing your data..." 
}) => {
  return (
    <S.Overlay>
      <S.AnimationContainer>
        {/* Sparks */}
        {[...Array(6)].map((_, i) => (
          <S.Spark key={i} index={i} />
        ))}

        {/* Hammer SVG */}
        <S.Hammer>
          <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Handle */}
            <path d="M70 70L30 30" stroke="#92400e" strokeWidth="12" strokeLinecap="round" />
            {/* Hammer Head */}
            <rect x="10" y="10" width="30" height="40" rx="4" fill="#64748b" transform="rotate(-45 10 10)" />
            <rect x="25" y="5" width="10" height="30" rx="2" fill="#475569" transform="rotate(-45 25 5)" />
            {/* Details */}
            <path d="M15 15L35 35" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </S.Hammer>

        {/* Nail SVG */}
        <S.Nail>
          <svg viewBox="0 0 40 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Nail head */}
            <rect x="5" y="0" width="30" height="6" rx="2" fill="#cbd5e1" />
            {/* Nail body */}
            <path d="M20 6V50L17 60L23 60L20 50V6Z" fill="#94a3b8" />
            {/* Shadows */}
            <path d="M20 6L23 50L20 60V6Z" fill="#64748b" />
          </svg>
        </S.Nail>
      </S.AnimationContainer>

      <S.LoadingText>
        {message}
        <span>{submessage}</span>
      </S.LoadingText>
    </S.Overlay>
  );
};

export default HammerLoadingScreen;
