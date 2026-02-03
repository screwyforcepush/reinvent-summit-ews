
import React from "react";
import { Button } from "./ui/button";
import { ArrowLeft, ArrowRight, Shuffle } from "lucide-react";

export interface StepUncertaintySelectorProps {
  label: string; // e.g. "S", "T", "E", "P"
  title: string; // e.g. "Social Uncertainties"
  uncertainties: string[];
  uncertaintyIndex: number;
  setUncertaintyIndex: (idx: number) => void;
  response: string;
  onResponseChange: (val: string) => void;
  disabled?: boolean;
  onRandomClick?: () => void; // <- NEW
}

const StepUncertaintySelector: React.FC<StepUncertaintySelectorProps> = ({
  uncertainties,
  uncertaintyIndex,
  setUncertaintyIndex,
  response,
  onResponseChange,
  disabled = false,
  onRandomClick,
}) => {
  // Don't allow navigation out of bounds
  const atStart = uncertaintyIndex === 0;
  const atEnd = uncertaintyIndex === uncertainties.length - 1;

  return (
    <div>
      <div className="flex items-center w-full gap-4 mb-2">
        <Button
          type="button"
          size="icon"
          variant="ghost"
          disabled={atStart || disabled}
          onClick={() => setUncertaintyIndex(uncertaintyIndex - 1)}
          className="rounded-full border border-[#D7A705] text-[#D7A705] hover:bg-[#D7A705]/10"
          aria-label="Previous uncertainty"
        >
          <ArrowLeft />
        </Button>
        <div className="flex-1 text-[#2A3738] bg-[#FFFAEB] rounded-lg p-4 shadow text-base min-h-[92px] flex items-center">
          {uncertainties[uncertaintyIndex]}
        </div>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          disabled={atEnd || disabled}
          onClick={() => setUncertaintyIndex(uncertaintyIndex + 1)}
          className="rounded-full border border-[#D7A705] text-[#D7A705] hover:bg-[#D7A705]/10"
          aria-label="Next uncertainty"
        >
          <ArrowRight />
        </Button>
      </div>
      <div className="mt-2 text-xs text-[#8E9196] text-center">
        Uncertainty {uncertaintyIndex + 1} of {uncertainties.length}
      </div>
      {/* Random Uncertainty Button */}
      <div className="flex justify-center mt-2">
        <Button
          type="button"
          onClick={onRandomClick}
          disabled={disabled}
          className="rounded-lg bg-[#ea384c] hover:bg-[#d42d40] text-white font-semibold flex items-center gap-1"
          aria-label="Choose a random uncertainty"
        >
          <Shuffle size={18} className="mr-1" /> Random Uncertainty
        </Button>
      </div>
      <div className="mt-4">
        <textarea
          className="w-full h-36 p-3 border rounded-lg focus:ring-[#D7A705] focus:border-[#D7A705]"
          placeholder="Share your thoughts..."
          value={response}
          onChange={e => onResponseChange(e.target.value)}
          disabled={disabled}
        />
      </div>
    </div>
  );
};

export default StepUncertaintySelector;
