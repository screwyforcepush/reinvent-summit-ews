"use client";

import React, { ReactNode } from 'react';
import ValizeLogo from './ValizeLogo';
import { useAppLocation } from '../hooks/useAppRouter';

interface SurveyHeaderProps {
  children?: ReactNode;
}

const SurveyHeader = ({ children }: SurveyHeaderProps) => {
  const location = useAppLocation();
  
  const isKeynoteRelatedPage = location.pathname === '/keynote' || 
                               location.pathname === '/seeingaroundcorners' || 
                               location.pathname === '/thank-you';

  return (
    <header className="flex justify-between items-center p-4 bg-white">
      <ValizeLogo specialLogo={isKeynoteRelatedPage} />
      {children && <div className="flex-1 ml-4">{children}</div>}
    </header>
  );
};

export default SurveyHeader;
