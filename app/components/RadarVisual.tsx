
import React from "react";
import { Radar } from "lucide-react";

export default function RadarVisual() {
  return (
    <div className="flex flex-col justify-between bg-gray-50 border border-[#e0e0e0] rounded-2xl shadow-sm p-6 min-h-[220px] transition-all group hover:bg-[#f5f5f5] animate-fade-in cursor-pointer">
      <div className="flex items-center justify-between mb-3">
        <span className="text-lg font-semibold text-gray-700">Radar View</span>
        <Radar className="text-gray-300 group-hover:text-gray-500 transition-colors" size={28} />
      </div>
      <div className="flex flex-col gap-2 py-2 flex-1 items-center justify-center">
        <div className="w-20 h-20 rounded-full bg-[#eceef1] group-hover:bg-[#e0e0e0] flex items-center justify-center relative transition">
          <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
            <circle cx="28" cy="28" r="24" fill="#C8C8C9" opacity="0.4"/>
            <circle cx="28" cy="28" r="16" fill="#BFD9E9" opacity="0.4"/>
            <circle cx="28" cy="28" r="8" fill="#A3B8C2" opacity="0.7"/>
            <ellipse cx="28" cy="36" rx="3" ry="2" fill="#8E9196" opacity="0.7"/>
          </svg>
        </div>
        <span className="block text-sm text-gray-500 mt-1 text-center">Domains overview heatmap</span>
      </div>
      <button
        type="button"
        disabled
        className="mt-5 bg-[#f5f5f5] text-gray-500 font-medium py-2 rounded-xl w-full opacity-70 group-hover:bg-gray-300 group-hover:text-gray-700 transition-colors"
      >
        View Radar
      </button>
    </div>
  );
}
