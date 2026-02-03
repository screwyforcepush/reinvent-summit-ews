
import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const TransitionStep: React.FC<{ onNext: () => void }> = ({ onNext }) => (
  <div className="text-center py-10">
    <div className="inline-block w-full max-w-lg">
      <div className="bg-gradient-to-br from-[#FFFAEB] to-[#FFE8C8] border border-[#F1E3C8] shadow-md rounded-2xl p-8">
        <h2 className="text-2xl font-bold text-[#2A3738] mb-6">
          Next Up: Explore Uncertainty
        </h2>
        <p className="text-[#2A3738]/80 mb-4">
          You've completed your leadership self-reflection.
        </p>
        <p className="text-[#2A3738]/80 mb-8">
          In the next section, you'll reflect on uncertainties of change across four domains:
          <span className="font-bold text-[#D7A705] ml-1">Social, Technological, Economic, and Political uncertainties.</span>
          <br />
          For each, select the uncertainty that resonates most and share your thoughts about its implications.
        </p>
        <Button
          onClick={onNext}
          className="bg-[#D7A705] hover:bg-[#BF9504] text-white mt-2"
        >
          Continue <ArrowRight className="ml-2" />
        </Button>
      </div>
    </div>
  </div>
);

export default TransitionStep;
