"use client";

import React, { useState, useEffect } from "react";
import { useAppNavigate } from "../hooks/useAppRouter";
import { supabase } from "@/integrations/supabase/client";
import SurveyHeader from "@/components/SurveyHeader";
import LightFooter from "@/components/LightFooter";
import ProgressTracker from "@/components/ProgressTracker";
import { toast } from "sonner";
import SEOHelmet from "@/components/SEOHelmet";
import {
  SURVEY_QUESTIONS,
  UNCERTAINTY_META,
  STAFF
} from "@/utils/seeingAroundCorners";
import UserInfoForm from "@/components/SeeingAroundCorners/UserInfoForm";
import SurveyStep from "@/components/SeeingAroundCorners/SurveyStep";
import TransitionStep from "@/components/SeeingAroundCorners/TransitionStep";
import UncertaintyStep from "@/components/SeeingAroundCorners/UncertaintyStep";
import SummaryReviewStep from "@/components/SeeingAroundCorners/SummaryReviewStep";
import ThankYouStep from "@/components/SeeingAroundCorners/ThankYouStep";
import { useReportSubmission } from "@/hooks/useReportSubmission";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

type StepSelection = { uncertaintyIndex: number; response: string };

const initialStepSelections = UNCERTAINTY_META.map(() => ({
  uncertaintyIndex: 0,
  response: "",
}));

const totalSteps =
  1 + // Welcome
  SURVEY_QUESTIONS.length +
  1 + // Section Transition
  UNCERTAINTY_META.length +
  1 + // Summary
  1; // Thank You

const SeeingAroundCorners = () => {
  const navigate = useAppNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [userInfo, setUserInfo] = useState({
    name: "",
    jobTitle: "",
    company: "",
  });
  const [responses, setResponses] = useState<string[]>(
    new Array(SURVEY_QUESTIONS.length).fill("")
  );
  const [stepSelections, setStepSelections] = useState<StepSelection[]>(
    initialStepSelections
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sacResponseId, setSacResponseId] = useState<string | null>(null);
  
  // Use our custom hook for report submission
  const {
    reportForm,
    reportSubmitting,
    isReportDialogOpen,
    setIsReportDialogOpen,
    updateReportForm,
    submitReportRequest
  } = useReportSubmission();

  const handleUserInfoChange = (field: string, value: string) => {
    setUserInfo(prev => ({ ...prev, [field]: value }));
  };

  const handleResponseChange = (idx: number, value: string) => {
    setResponses(prev => prev.map((r, i) => i === idx ? value : r));
  };

  const handleStepUncertaintyIndex = (stepIdx: number, idx: number) => {
    setStepSelections(prev => prev.map(
      (sel, i) => i === stepIdx ? { ...sel, uncertaintyIndex: idx } : sel
    ));
  };

  const handleStepResponseChange = (stepIdx: number, val: string) => {
    setStepSelections(prev =>
      prev.map((s, i) => i === stepIdx ? { ...s, response: val } : s)
    );
  };

  const handleRandomUncertainty = (stepIdx: number) => {
    const signals = UNCERTAINTY_META[stepIdx].signals;
    if (!signals || signals.length === 0) return;
    let newIdx = Math.floor(Math.random() * signals.length);
    if (signals.length > 1 && newIdx === stepSelections[stepIdx].uncertaintyIndex) {
      newIdx = (newIdx + 1) % signals.length;
    }
    handleStepUncertaintyIndex(stepIdx, newIdx);
  };

  const nextStep = async () => {
    if (currentStep === 0) {
      if (!userInfo.name.trim() || !userInfo.jobTitle.trim()) {
        toast.error("Please fill in all required fields.");
        return;
      }
      return setCurrentStep(currentStep + 1);
    }
    
    if (currentStep > 0 && currentStep <= SURVEY_QUESTIONS.length) {
      const qIdx = currentStep - 1;
      if (!responses[qIdx]?.trim()) {
        toast.error("Please provide an answer before continuing.");
        return;
      }
      return setCurrentStep(currentStep + 1);
    }
    
    if (currentStep === SURVEY_QUESTIONS.length + 1) {
      return setCurrentStep(currentStep + 1);
    }
    
    if (
      currentStep > SURVEY_QUESTIONS.length + 1 &&
      currentStep <= SURVEY_QUESTIONS.length + 1 + UNCERTAINTY_META.length
    ) {
      const stepIdx = currentStep - (SURVEY_QUESTIONS.length + 2);
      if (!stepSelections[stepIdx].response.trim()) {
        toast.error("Please share your thoughts before continuing.");
        return;
      }
      return setCurrentStep(currentStep + 1);
    }
    
    if (currentStep === totalSteps - 2) {
      setIsSubmitting(true);
      try {
        const socialSignalText = UNCERTAINTY_META[0].signals[stepSelections[0].uncertaintyIndex];
        const technologicalSignalText = UNCERTAINTY_META[1].signals[stepSelections[1].uncertaintyIndex];
        const economicSignalText = UNCERTAINTY_META[2].signals[stepSelections[2].uncertaintyIndex];
        const politicalSignalText = UNCERTAINTY_META[3].signals[stepSelections[3].uncertaintyIndex];

        const submissionData: Record<string, any> = {
          name: userInfo.name,
          job_title: userInfo.jobTitle,
          company: userInfo.company,

          ...SURVEY_QUESTIONS.reduce((acc, q, i) => {
            acc[q.dbField] = responses[i];
            return acc;
          }, {} as Record<string, string>),

          social_signal_index: stepSelections[0].uncertaintyIndex,
          technological_signal_index: stepSelections[1].uncertaintyIndex,
          economic_signal_index: stepSelections[2].uncertaintyIndex,
          political_signal_index: stepSelections[3].uncertaintyIndex,
          
          social_response: stepSelections[0].response,
          technological_response: stepSelections[1].response,
          economic_response: stepSelections[2].response,
          political_response: stepSelections[3].response,
          
          social_signal_text: socialSignalText,
          technological_signal_text: technologicalSignalText,
          economic_signal_text: economicSignalText,
          political_signal_text: politicalSignalText,
        };

        console.log("Submitting these fields:", submissionData);

        const { data, error } = await supabase
          .from('seeing_around_corners_responses')
          .insert(submissionData)
          .select('id')
          .single();

        if (error) {
          console.error("Supabase insert error:", error);
          throw error;
        }
        
        if (data?.id) {
          console.log("Successfully saved response with ID:", data.id);
          // Store the ID in state and localStorage as backup
          setSacResponseId(data.id);
          localStorage.setItem('sacResponseId', data.id);
        } else {
          console.error("No ID returned from insert");
          throw new Error("Failed to get response ID");
        }

        setCurrentStep(currentStep + 1);
      } catch (err) {
        console.error("Submission failed (catch):", err);
        toast.error('Failed to submit. Try again');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }
  };

  const prevStep = () => {
    if (currentStep > 0 && currentStep < totalSteps - 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const calcPercent = () => {
    return Math.floor((currentStep / (totalSteps - 2)) * 100);
  };

  // Handle report submission
  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Get the response ID from state or localStorage (as backup)
    const responseId = sacResponseId || localStorage.getItem('sacResponseId');
    
    if (!responseId) {
      toast.error("Could not find your survey response. Please try again.");
      console.error("No response ID found for update", { 
        stateId: sacResponseId, 
        localStorageId: localStorage.getItem('sacResponseId') 
      });
      return;
    }
    
    // Try to submit the report
    await submitReportRequest(responseId);
  };

  // Recover response ID from localStorage if needed
  useEffect(() => {
    if (!sacResponseId) {
      const savedId = localStorage.getItem('sacResponseId');
      if (savedId) {
        console.log("Recovered response ID from localStorage:", savedId);
        setSacResponseId(savedId);
      }
    }
// eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Log when response ID changes
  useEffect(() => {
    console.log("Current sacResponseId state:", sacResponseId);
  }, [sacResponseId]);

  let slideContent: React.ReactNode = null;

  const isWelcome = currentStep === 0;
  const surveyIdx = currentStep - 1;
  const isTransition = currentStep === SURVEY_QUESTIONS.length + 1;
  const stepUncertaintyIdx = currentStep - (SURVEY_QUESTIONS.length + 2);
  const isStepUncertainties =
    currentStep > SURVEY_QUESTIONS.length + 1 &&
    currentStep <= SURVEY_QUESTIONS.length + 1 + UNCERTAINTY_META.length;
  const isSummary =
    currentStep === SURVEY_QUESTIONS.length + 1 + UNCERTAINTY_META.length + 1;
  const isThankYou =
    currentStep === SURVEY_QUESTIONS.length + 1 + UNCERTAINTY_META.length + 2;

  if (isWelcome) {
    slideContent = (
      <UserInfoForm
        userInfo={userInfo}
        onChange={handleUserInfoChange}
        onNext={nextStep}
      />
    );
  } else if (surveyIdx >= 0 && surveyIdx < SURVEY_QUESTIONS.length) {
    slideContent = (
      <SurveyStep
        idx={surveyIdx}
        total={SURVEY_QUESTIONS.length}
        question={SURVEY_QUESTIONS[surveyIdx]}
        value={responses[surveyIdx]}
        onChange={(val) => handleResponseChange(surveyIdx, val)}
        onBack={prevStep}
        onNext={nextStep}
        stepDisabled={isSubmitting}
      />
    );
  } else if (isTransition) {
    slideContent = <TransitionStep onNext={nextStep} />;
  } else if (isStepUncertainties) {
    const meta = UNCERTAINTY_META[stepUncertaintyIdx];
    slideContent = (
      <UncertaintyStep
        meta={meta}
        uncertaintyIndex={stepSelections[stepUncertaintyIdx].uncertaintyIndex}
        setUncertaintyIndex={(idx) =>
          handleStepUncertaintyIndex(stepUncertaintyIdx, idx)
        }
        response={stepSelections[stepUncertaintyIdx].response}
        onResponseChange={(val) =>
          handleStepResponseChange(stepUncertaintyIdx, val)
        }
        disabled={isSubmitting}
        onRandomClick={() => handleRandomUncertainty(stepUncertaintyIdx)}
        onBack={prevStep}
        onNext={nextStep}
        isLast={stepUncertaintyIdx === UNCERTAINTY_META.length - 1}
      />
    );
  } else if (isSummary) {
    const stepSignals = UNCERTAINTY_META.map((meta, i) => ({
      label: meta.title,
      signal: meta.signals[stepSelections[i].uncertaintyIndex],
      response: stepSelections[i].response,
    }));

    slideContent = (
      <SummaryReviewStep
        responses={responses}
        surveyQuestions={SURVEY_QUESTIONS}
        stepSignals={stepSignals}
        onDone={nextStep}
      />
    );
  } else if (isThankYou) {
    slideContent = (
      <ThankYouStep
        staff={STAFF}
        reportForm={reportForm}
        reportSubmitting={reportSubmitting}
        onFormChange={updateReportForm}
        onSubmit={handleReportSubmit}
        navigateHome={() => navigate("/")}
        isReportDialogOpen={isReportDialogOpen}
        setIsReportDialogOpen={setIsReportDialogOpen}
        responseId={sacResponseId}
      />
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#FFFAEB]">
      <SEOHelmet
        title="Snow Melts from the Edges - Leadership Survey"
        description="Reflect on how you lead through change and spot inflection points before they happen."
        path="/seeingaroundcorners"
      />
      <SurveyHeader />
      <div className="container mx-auto px-4 pt-4 pb-2">
        <ProgressTracker currentStep={currentStep} totalSteps={totalSteps - 2} />
      </div>
      <div className="flex-grow container mx-auto px-4 pb-8 max-w-xl flex items-center justify-center">
        <div className="w-full">{slideContent}</div>
      </div>
      <LightFooter />
      <Dialog open={isReportDialogOpen} onOpenChange={setIsReportDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Thank You!</DialogTitle>
            <DialogDescription>
              You'll receive an emailed copy of your report after the Summit.
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SeeingAroundCorners;
