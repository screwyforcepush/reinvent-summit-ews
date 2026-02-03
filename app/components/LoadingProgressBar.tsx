import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface LoadingProgressBarProps {
  isComplete: boolean;
  duration?: number; // in seconds
}

const loadingMessages = [
  // Initial setup & OCR phase
  "Initializing temporal scanners...",
  "Calibrating future perception modules...",
  "Decoding worksheet patterns...",
  "Extracting scenario frameworks...",
  "Analyzing uncertainty intersections...",
  
  // Parsing phase
  "Mapping potential future states...",
  "Building scenario quadrants...",
  "Identifying critical uncertainties...",
  "Structuring decision matrix...",
  "Calculating inflection points...",
  
  // Search query generation
  "Generating intelligence vectors...",
  "Formulating temporal queries...",
  "Preparing STEEP category scanners...",
  "Configuring radar parameters...",
  "Activating signal detection...",
  
  // Research phase - by STEEP category
  "Scanning social sentiment patterns...",
  "Analyzing consumer behavior trends...",
  "Mapping technological trajectories...",
  "Detecting Waymo deployment signals...",
  "Tracking competing autonomous systems...",
  "Measuring economic adoption indicators...",
  "Evaluating market transition signals...",
  "Assessing environmental impact patterns...",
  "Monitoring climate-AV intersections...",
  "Tracking regulatory horizon shifts...",
  "Mapping policy landscape evolution...",
  
  // Scoring phase
  "Evaluating signal strength...",
  "Calculating scenario probabilities...",
  "Weighting temporal indicators...",
  "Cross-referencing signal patterns...",
  "Measuring inflection acceleration...",
  "Detecting emergence patterns...",
  "Validating predictive models...",
  "Computing strategic implications...",
  "Triangulating scenario signals...",
  "Refining probability distribution...",
  
  // Report generation
  "Synthesizing strategic insights...",
  "Materializing future pathways...",
  "Rendering strategic opportunities...",
  "Constructing narrative projections...",
  "Assembling decision frameworks...",
  "Prioritizing early warning systems...",
  "Finalizing temporal radar...",
  
  // Completion
  "Future mapping complete",
  "Strategic visualization ready",
  "Temporal analysis finalized"
];

export default function LoadingProgressBar({ isComplete, duration = 300 }: LoadingProgressBarProps) {
  const [progress, setProgress] = useState(0);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [showMessage, setShowMessage] = useState(true);
  const [showCompletionDialog, setShowCompletionDialog] = useState(false);
  const [stuckAt99, setStuckAt99] = useState(false);

  useEffect(() => {
    if (isComplete) {
      setProgress(100);
      return;
    }

    const totalSteps = loadingMessages.length;
    const intervalTime = (duration * 1000) / 99; // Total duration divided into 99 steps to cap at 99%
    const messageChangeInterval = duration * 1000 / totalSteps;

    // Progress bar animation
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 99) {
          clearInterval(progressInterval);
          setStuckAt99(true);
          return 99;
        }
        return prev + 1;
      });
    }, intervalTime);

    // Message fade in/out animation
    const messageInterval = setInterval(() => {
      setShowMessage(false);
      
      setTimeout(() => {
        setCurrentMessageIndex(prev => {
          // Don't loop past the last message
          if (prev >= totalSteps - 1) {
            clearInterval(messageInterval);
            return totalSteps - 1;
          }
          return prev + 1;
        });
        setShowMessage(true);
      }, 500); // Wait for fade out before changing message
      
    }, messageChangeInterval);

    return () => {
      clearInterval(progressInterval);
      clearInterval(messageInterval);
    };
  }, [isComplete, duration]);

  // Show completion dialog after staying at 99% for 10 seconds
  useEffect(() => {
    if (stuckAt99) {
      const timeoutId = setTimeout(() => {
        setShowCompletionDialog(true);
      }, 10000); // 10 seconds timeout
      
      return () => clearTimeout(timeoutId);
    }
  }, [stuckAt99]);

  if (showCompletionDialog) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full py-6 px-4 bg-[#f5f5f8] rounded-lg shadow-sm"
      >
        <div className="text-center text-gray-800 font-medium text-lg">
          Your report is complete. It will be emailed to you after the workshop.
        </div>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="flex justify-between text-sm text-gray-500 mb-1">
        <span>Processing</span>
        <span>{Math.min(progress, 99)}%</span>
      </div>
      
      <div className="w-full h-2.5 bg-[#eceef1] rounded-full overflow-hidden">
        <div 
          className="h-full bg-[#9b87f5] rounded-full transition-all duration-500 ease-in-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      
      <div className="h-8">
        <AnimatePresence mode="wait">
          {showMessage && (
            <motion.div
              key={currentMessageIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5 }}
              className="text-gray-600 font-medium"
            >
              {loadingMessages[currentMessageIndex]}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
} 