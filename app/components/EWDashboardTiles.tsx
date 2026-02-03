
import React from "react";

const tiles = [
  { label: "Competitor Radar" },
  { label: "STEEP Signals Map" },
  { label: "Scenario Builder" },
  { label: "AI Trend Scanner" },
];

export function EWDashboardTiles() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {tiles.map((tile) => (
        <div
          key={tile.label}
          className="bg-gray-50 border border-[#e0e0e0] rounded-2xl shadow-sm px-6 py-10 flex flex-col items-center justify-center
            text-gray-500 text-xl font-semibold transition-all cursor-not-allowed hover:shadow-md hover:bg-[#f5f5f5]
            select-none"
        >
          <span>{tile.label}</span>
        </div>
      ))}
    </div>
  );
}
