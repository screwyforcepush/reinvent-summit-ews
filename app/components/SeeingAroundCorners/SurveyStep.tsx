
import React from "react";
import { Button } from "@/components/ui/button";

interface Props {
  idx: number;
  total: number;
  question: { title: string; description: string };
  value: string;
  onChange: (val: string) => void;
  onBack: () => void;
  onNext: () => void;
  stepDisabled?: boolean;
}

const SurveyStep: React.FC<Props> = ({
  idx, total, question, value, onChange, onBack, onNext, stepDisabled
}) => (
  <>
    <div className="flex items-center gap-4 mb-4">
      <div className="w-8 h-8 rounded-full bg-[#D7A705] text-white flex items-center justify-center font-semibold">
        {idx + 1}
      </div>
      <h2 className="text-xl font-bold text-[#2A3738]">{question.title}</h2>
    </div>
    <p className="text-[#2A3738]/80 mb-6">{question.description}</p>
    <textarea
      className="w-full h-36 p-3 border rounded-lg focus:ring-[#D7A705] focus:border-[#D7A705]"
      placeholder="Share any details..."
      value={value}
      onChange={e => onChange(e.target.value)}
      disabled={stepDisabled}
    />
    <div className="flex justify-between mt-4">
      <Button 
        variant="outline" 
        onClick={onBack} 
        disabled={idx === 0}
        className="border-[#D7A705] text-[#D7A705] hover:bg-[#D7A705]/10"
      >
        Back
      </Button>
      <Button 
        onClick={onNext}
        className="bg-[#D7A705] hover:bg-[#BF9504] text-white"
      >
        Next
      </Button>
    </div>
  </>
);

export default SurveyStep;
