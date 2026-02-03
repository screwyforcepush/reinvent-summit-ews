"use client";

import React from "react";
import { usePathname } from "next/navigation";
import AppLink from "./AppLink";

interface ValizeLogoProps {
  specialLogo?: boolean;
}

export default function ValizeLogo({ specialLogo }: ValizeLogoProps) {
  const pathname = usePathname();

  // Show legacy logo on these main site pages
  const shouldShowClassicLogo =
    pathname === "/" || pathname === "/about" || pathname === "/contact" || pathname === "/privacy";

  // Show Summit logo (from user image) only on the three specified pages
  const shouldShowSummitLogo =
    pathname === "/keynote" || pathname === "/seeingaroundcorners" || pathname === "/thank-you";

  if (!shouldShowClassicLogo && !shouldShowSummitLogo) {
    return null;
  }

  return (
    <AppLink to="/" className="flex items-center gap-3 select-none cursor-pointer" aria-label="Go to home page">
      {shouldShowClassicLogo && (
        <img
          src="/uploads/7ffb0452-a8bb-4998-bac5-7fa515f520ec.png"
          alt="Valize Logo"
          style={{ height: "72px", width: "auto" }}
          className="object-contain"
          draggable={false}
        />
      )}
      {shouldShowSummitLogo && (
        <img
          src="/uploads/629d6a53-009e-4e1c-9591-0638d959406c.png"
          alt="Reinvention Summit Dublin 2025 Logo"
          style={{ height: "75px", width: "auto" }}
          className="object-contain"
          draggable={false}
        />
      )}
    </AppLink>
  );
}
