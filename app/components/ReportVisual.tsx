
import React from "react";
import { FileText } from "lucide-react";

export default function ReportVisual() {
  return (
    <div className="flex flex-col justify-between bg-gray-50 border border-[#e0e0e0] rounded-2xl shadow-sm p-6 min-h-[220px] transition-all group hover:bg-[#f5f5f5] animate-fade-in cursor-pointer">
      <div className="flex items-center justify-between mb-3">
        <span className="text-lg font-semibold text-gray-700">Reports</span>
        <FileText className="text-gray-300 group-hover:text-gray-500 transition-colors" size={28}/>
      </div>
      <div className="flex flex-col gap-2 py-2 flex-1 items-center justify-center">
        <div className="w-20 h-20 rounded-xl bg-[#eceef1] group-hover:bg-[#e0e0e0] flex items-center justify-center relative transition">
          <svg width="54" height="44" viewBox="0 0 54 44" fill="none">
            <rect x="2" y="2" width="50" height="40" rx="8" fill="#C8C8C9"/>
            <rect x="10" y="12" width="34" height="4" rx="2" fill="#BFD9E9"/>
            <rect x="10" y="22" width="24" height="4" rx="2" fill="#8E9196"/>
            <rect x="10" y="32" width="14" height="4" rx="2" fill="#A3B8C2"/>
          </svg>
        </div>
        <span className="block text-sm text-gray-500 mt-1 text-center">Auto-generated reports</span>
      </div>
      <button
        type="button"
        disabled
        className="mt-5 bg-[#f5f5f5] text-gray-500 font-medium py-2 rounded-xl w-full opacity-70 group-hover:bg-gray-300 group-hover:text-gray-700 transition-colors"
      >
        Download Report
      </button>
    </div>
  );
}
