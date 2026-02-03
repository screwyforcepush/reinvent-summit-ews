
import React from "react";
import { LayoutDashboard } from "lucide-react";

export default function ScenarioVisual() {
  return (
    <div className="flex flex-col justify-between bg-gray-50 border border-[#e0e0e0] rounded-2xl shadow-sm p-6 min-h-[220px] transition-all group hover:bg-[#f5f5f5] animate-fade-in cursor-pointer">
      <div className="flex items-center justify-between mb-3">
        <span className="text-lg font-semibold text-gray-700">Scenarios</span>
        <LayoutDashboard className="text-gray-300 group-hover:text-gray-500 transition-colors" size={28} />
      </div>
      <div className="flex flex-col gap-2 py-2 flex-1 items-center justify-center">
        <div className="w-20 h-20 rounded-xl bg-[#eceef1] group-hover:bg-[#e0e0e0] flex items-center justify-center relative transition">
          <svg width="60" height="42" viewBox="0 0 60 42" fill="none">
            <rect x="6" y="8" width="48" height="6" rx="2" fill="#C8C8C9"/>
            <rect x="12" y="18" width="30" height="5" rx="2" fill="#BFD9E9" />
            <rect x="12" y="27" width="36" height="6" rx="2" fill="#8E9196" />
          </svg>
        </div>
        <span className="block text-sm text-gray-500 mt-1 text-center">Possible scenario outcomes</span>
      </div>
      <button
        type="button"
        disabled
        className="mt-5 bg-[#f5f5f5] text-gray-500 font-medium py-2 rounded-xl w-full opacity-70 group-hover:bg-gray-300 group-hover:text-gray-700 transition-colors"
      >
        Build Scenario
      </button>
    </div>
  );
}
