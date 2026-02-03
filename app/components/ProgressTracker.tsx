
import React from 'react';
import { Progress } from '@/components/ui/progress';

interface ProgressTrackerProps {
  currentStep: number;
  totalSteps: number;
  includeSteps?: boolean;
}

const ProgressTracker: React.FC<ProgressTrackerProps> = ({ 
  currentStep, 
  totalSteps,
  includeSteps = false
}) => {
  // Calculate percent progress (avoid division by zero)
  const progressPercentage = totalSteps > 0
    ? Math.min((currentStep / totalSteps) * 100, 100)
    : 100;

  return (
    <div className="relative w-full mb-8">
      <Progress 
        value={progressPercentage} 
        className="h-2 bg-white/30"
        style={{
          '--progress-background': 'linear-gradient(to right, #FF44A8, #7656D8)'
        } as React.CSSProperties}
      />
      <div className="absolute top-4 right-0 text-[#8E9196] font-bold text-lg">
        {`${Math.round(progressPercentage)}%`}
      </div>
    </div>
  );
};

export default ProgressTracker;
