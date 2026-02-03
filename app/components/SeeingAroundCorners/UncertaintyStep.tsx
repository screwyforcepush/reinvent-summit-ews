
import React from "react";
import StepUncertaintySelector from "@/components/StepSignalSelector";
import { Button } from "@/components/ui/button";

interface Props {
  meta: {
    label: string;
    title: string;
    signals: string[];
  };
  uncertaintyIndex: number;
  setUncertaintyIndex: (idx: number) => void;
  response: string;
  onResponseChange: (val: string) => void;
  disabled: boolean;
  onRandomClick: () => void;
  onBack: () => void;
  onNext: () => void;
  isLast: boolean;
}

const UncertaintyStep: React.FC<Props> = ({
  meta, uncertaintyIndex, setUncertaintyIndex,
  response, onResponseChange, disabled, onRandomClick,
  onBack, onNext, isLast
}) => (
  <>
    <div className="flex items-center gap-4 mb-4">
      <span className="flex justify-center items-center w-10 h-10 rounded-full bg-[#D7A705] text-white font-bold text-xl select-none shadow">
        {meta.label}
      </span>
      <h2 className="text-xl font-bold text-[#2A3738]">{meta.title}</h2>
    </div>
    <StepUncertaintySelector
      label={meta.label}
      title={meta.title}
      uncertainties={meta.signals}
      uncertaintyIndex={uncertaintyIndex}
      setUncertaintyIndex={setUncertaintyIndex}
      response={response}
      onResponseChange={onResponseChange}
      disabled={disabled}
      onRandomClick={onRandomClick}
    />
    <div className="flex justify-between mt-6">
      <Button
        variant="outline"
        onClick={onBack}
        className="border-[#D7A705] text-[#D7A705] hover:bg-[#D7A705]/10"
      >
        Back
      </Button>
      <Button
        onClick={onNext}
        className="bg-[#D7A705] hover:bg-[#BF9504] text-white"
      >
        {isLast ? "Summary" : "Next"}
      </Button>
    </div>
  </>
);

export default UncertaintyStep;
