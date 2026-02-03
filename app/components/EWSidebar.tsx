"use client";

import React from "react";
import {
  Signal,
  LayoutDashboard,
  Radar,
  FileChartLine,
  FileText,
  Settings,
  User
} from "lucide-react";
import AppLink from "./AppLink";

const NAVS = [
  { label: "Signals", icon: Signal },
  { label: "Scenarios", icon: LayoutDashboard },
  { label: "Radar View", icon: Radar },
  { label: "Reports", icon: FileChartLine },
  { label: "Submit Data", icon: FileText },
];

const BOTTOM_NAVS = [
  { label: "Settings", icon: Settings },
  { label: "My Account", icon: User },
];

export function EWSidebar({ selected }: { selected?: string }) {
  return (
    <aside className="bg-white min-h-screen w-60 flex flex-col justify-between py-8 px-4 border-r border-[#e0e0e0] sticky top-0 z-20 h-full">
      <div>
        <AppLink to="/" className="block mb-8">
          <img
            src="/uploads/629d6a53-009e-4e1c-9591-0638d959406c.png"
            alt="Reinvention Summit Dublin 2025 Logo"
            className="h-[75px] w-auto object-contain"
            draggable={false}
          />
        </AppLink>
        <nav>
          <ul className="space-y-3">
            {NAVS.map((nav) => (
              <li key={nav.label}>
                <button
                  className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200
                      uppercase font-bold text-sm tracking-wide relative group
                      ${
                        nav.label === "Submit Data"
                          ? "bg-[#9b87f5] text-white hover:bg-[#7E69AB] shadow-md hover:shadow-lg"
                          : "text-gray-500 bg-gray-100 hover:bg-gray-200 cursor-not-allowed opacity-50"
                      }
                      ${selected === nav.label ? "ring-2 ring-[#D6BCFA]" : ""}
                  `}
                  disabled={nav.label !== "Submit Data"}
                  title={nav.label !== "Submit Data" ? "Coming soon" : undefined}
                >
                  <span className="flex-1 flex justify-between items-center w-full">
                    <span className="flex items-center gap-3">
                      {nav.label}
                    </span>
                    <nav.icon
                      className={`transition-colors ${
                        nav.label === "Submit Data"
                          ? "text-white"
                          : "text-gray-400"
                      }`}
                      size={22}
                    />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      
      {/* Bottom navigation section */}
      <nav className="mt-auto">
        <ul className="space-y-3">
          {BOTTOM_NAVS.map((nav) => (
            <li key={nav.label}>
              <button
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200
                    text-gray-500 bg-gray-100 hover:bg-gray-200 cursor-not-allowed opacity-50
                    uppercase font-bold text-sm tracking-wide relative group"
                disabled
                title="Coming soon"
              >
                <span className="flex-1 flex justify-between items-center w-full">
                  <span className="flex items-center gap-3">
                    {nav.label}
                  </span>
                  <nav.icon
                    className="text-gray-400 transition-colors"
                    size={22}
                  />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
