
import React from "react";

// This is just a simple placeholder visual (chart lookalike)
export function SampleDashboardVisual() {
  return (
    <div className="w-full h-48 bg-gradient-to-br from-[#e0e0e0] to-[#f5f5f5] rounded-2xl flex items-center justify-center shadow-inner relative overflow-hidden animate-fade-in">
      <div className="absolute inset-0 flex justify-center items-center pointer-events-none">
        <svg width="220" height="90" viewBox="0 0 220 90" fill="none">
          <rect x="10" y="40" width="24" height="38" rx="4" fill="#10acdc" opacity="0.7"/>
          <rect x="44" y="25" width="24" height="53" rx="4" fill="#81e5fc" opacity="0.55"/>
          <rect x="78" y="15" width="24" height="63" rx="4" fill="#10acdc" opacity="0.33"/>
          <rect x="112" y="60" width="24" height="18" rx="4" fill="#0b9ec1" opacity="0.3"/>
          <rect x="146" y="35" width="24" height="43" rx="4" fill="#10acdc" opacity="0.48"/>
          <rect x="180" y="10" width="24" height="68" rx="4" fill="#34c9ef" opacity="0.62"/>
        </svg>
      </div>
      <span className="absolute bottom-3 right-5 text-xs text-gray-400 tracking-tight z-10">
        Example signal intensity by domain
      </span>
    </div>
  );
}
