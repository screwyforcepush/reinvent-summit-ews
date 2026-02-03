"use client";

import React from 'react';
import NextLink from 'next/link';
import { Button } from "@/components/ui/button";

// This component replaces react-router-dom Links with Next.js Links
// It supports both regular links and Button links

interface AppLinkProps {
  to: string;
  children: React.ReactNode;
  className?: string;
  asButton?: boolean; // Flag to render as a button
  onClick?: () => void; // Add onClick support
}

export default function AppLink({ to, children, className, asButton = false, onClick }: AppLinkProps) {
  // Convert the path to proper format for Next.js
  const href = to as any; // Type assertion to avoid TS errors with Next.js Link
  
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) {
      onClick();
    }
  };
  
  if (asButton) {
    return (
      <Button asChild className={className}>
        <NextLink href={href} onClick={handleClick}>{children}</NextLink>
      </Button>
    );
  }
  
  return (
    <NextLink href={href} className={className} onClick={handleClick}>
      {children}
    </NextLink>
  );
} 