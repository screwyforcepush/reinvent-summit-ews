
import React from "react";
import { Button } from "./ui/button";

export interface StepSignalsSummaryProps {
  steps: {
    label: string;
    signal: string | null;
    response: string;
  }[];
  onDone: () => void;
}

const StepSignalsSummary: React.FC<StepSignalsSummaryProps> = ({ steps, onDone }) => (
  <div>
    <h2 className="text-2xl font-bold text-[#2A3738] mb-6 text-center">
      Your Signal Reflections
    </h2>
    <div className="space-y-6">
      {steps.map(({ label, signal, response }, i) => (
        <div key={i} className="bg-[#FFFAEB] p-4 rounded-lg">
          <div className="font-semibold text-[#2A3738] mb-2">{label}</div>
          <div className="font-medium text-[#2A3738] mb-1">
            Signal: <span className="text-[#D7A705]">{signal || "No selection"}</span>
          </div>
          <div className="text-[#2A3738]/80">
            {response || <span className="italic text-gray-400">No response</span>}
          </div>
        </div>
      ))}
    </div>
    <Button className="bg-[#D7A705] hover:bg-[#BF9504] text-white w-full mt-8" onClick={onDone}>
      Finish
    </Button>
  </div>
);

export default StepSignalsSummary;
