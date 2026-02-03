
import React from "react";
import StepSignalsSummary from "../StepSignalsSummary";

interface Props {
  responses: string[];
  surveyQuestions: { title: string }[];
  stepSignals: { label: string; signal: string | null; response: string }[];
  onDone: () => void;
}

const SummaryReviewStep: React.FC<Props> = ({
  responses, surveyQuestions, stepSignals, onDone
}) => (
  <div className="space-y-6 text-left">
    <h2 className="text-2xl font-bold text-[#2A3738] mb-6 text-center">
      Review Your Reflections
    </h2>
    <div className="space-y-4">
      {surveyQuestions.map((q, idx) => (
        <div key={idx} className="bg-[#FFFAEB] p-4 rounded-lg">
          <h3 className="font-semibold text-[#2A3738] mb-2">{q.title}</h3>
          <p className="text-[#2A3738]/80">{responses[idx]}</p>
        </div>
      ))}
    </div>
    <StepSignalsSummary 
      steps={stepSignals} 
      onDone={onDone}
    />
  </div>
);

export default SummaryReviewStep;
