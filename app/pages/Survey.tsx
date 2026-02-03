"use client";

import React, { useState } from 'react';
import { useAppNavigate } from '../hooks/useAppRouter';
import { supabase } from '@/integrations/supabase/client';
import SurveyHeader from '@/components/SurveyHeader';
import LightFooter from '@/components/LightFooter';
import ProgressTracker from '@/components/ProgressTracker';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { ArrowRight, User, Briefcase } from 'lucide-react';
import { Input } from '@/components/ui/input';
import SEOHelmet from '@/components/SEOHelmet';

const SURVEY_QUESTIONS = [
  {
    title: 'Have we made things as simple as possible?',
    evidenceOfAdoption: 'Evidence of adoption',
    description: 'We regularly review practices to make sure we are not adding heavy processes; people have what they need, when they need it, to get their jobs done.',
    reflection: 'how your organization approaches process simplification and resource accessibility.',
    dbField: 'simplicity_response'
  },
  {
    title: 'Are we thoughtful and intentional about loose vs. tight coupling?',
    evidenceOfAdoption: 'Evidence of adoption',
    description: 'People are able to experiment without creating risk for the whole enterprise; units can move forward without dependency on other units; an API like structure for teams.',
    reflection: 'how your teams are structured and their level of autonomy in experimentation.',
    dbField: 'coupling_response'
  },
  {
    title: 'Do we take a stewardship perspective?',
    evidenceOfAdoption: 'Evidence of adoption',
    description: 'We view our role in the organization as leaving it better than we found it; financial considerations are not our only driver; we pay attention to the well-being of multiple stakeholder groups.',
    reflection: 'how your organization balances financial goals with broader stakeholder interests.',
    dbField: 'stewardship_response'
  },
  {
    title: 'Do we operationalize for healthy diversity?',
    evidenceOfAdoption: 'Evidence of adoption',
    description: 'Our decision-making teams are designed to include diverse perspectives, diverse interpretations, diverse heuristics and diverse predictive models. We foster an environment of constructive critique.',
    reflection: 'how your organization incorporates diverse perspectives in decision-making.',
    dbField: 'diversity_response'
  },
  {
    title: 'Have we built in trial-and-error learning and feedback loops?',
    evidenceOfAdoption: 'Evidence of adoption',
    description: 'We have many ways in which we continually adjust to a changing environment through experimentation, probes and active management of a portfolio of projects with different levels of uncertainty in them.',
    reflection: 'your organization\'s approach to learning from experiments and feedback.',
    dbField: 'learning_response'
  },
  {
    title: 'Are we making space for emergence and self-organizing innovation?',
    evidenceOfAdoption: 'Evidence of adoption',
    description: 'There are multiple ways people can get small amounts of resources to try things out; we build some slack into our operating model; people willingly work on projects they are passionate about.',
    reflection: 'how your organization supports and enables innovation from within.',
    dbField: 'innovation_response'
  },
  {
    title: 'How might you design some simple experiments to learn what could work, or not, in your own settings?',
    evidenceOfAdoption: 'Bonus Question',
    description: '',
    reflection: 'how you might approach experimental learning in your organizational context.',
    dbField: 'experiments_response'
  }
];

const Survey = () => {
  const navigate = useAppNavigate();
  const [currentStep, setCurrentStep] = useState(-1);
  const [responses, setResponses] = useState<string[]>(new Array(SURVEY_QUESTIONS.length).fill(''));
  const [submitted, setSubmitted] = useState(false);
  
  const [userInfo, setUserInfo] = useState({
    name: '',
    jobTitle: '',
    company: ''
  });

  const handleUserInfoChange = (field: string, value: string) => {
    setUserInfo(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleResponseChange = (response: string) => {
    const newResponses = [...responses];
    newResponses[currentStep] = response;
    setResponses(newResponses);
  };

  const handleNext = async () => {
    if (currentStep === -1) {
      if (!userInfo.name.trim() || !userInfo.jobTitle.trim()) {
        toast.error("Please fill in all required fields.");
        return;
      }
    }

    if (currentStep >= 0 && !responses[currentStep].trim()) {
      toast.error("Please provide an answer before continuing.");
      return;
    }
    
    if (currentStep < SURVEY_QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else if (currentStep === SURVEY_QUESTIONS.length - 1) {
      try {
        setSubmitted(true);
        
        const submissionData = {
          name: userInfo.name,
          job_title: userInfo.jobTitle,
          company: userInfo.company,
          
          ...SURVEY_QUESTIONS.reduce((acc, question, index) => {
            acc[question.dbField] = responses[index];
            return acc;
          }, {} as Record<string, string>)
        };

        console.log('Submitting survey data:', submissionData);

        const { error } = await supabase
          .from('keynote_survey_responses')
          .insert(submissionData);

        if (error) {
          console.error('Error submitting survey:', error);
          throw error;
        }

        toast.success('Survey submitted successfully!');
        navigate('/thank-you');
      } catch (error) {
        console.error('Error submitting survey:', error);
        toast.error('Failed to submit survey. Please try again.');
        setSubmitted(false);
      }
    }
  };

  const handleBack = () => {
    if (currentStep > -1 && !submitted) {
      setCurrentStep(currentStep - 1);
    }
  };

  const isWelcomeScreen = currentStep === -1;
  const isSubmitPage = currentStep === SURVEY_QUESTIONS.length;

  return (
    <div className="flex flex-col min-h-screen bg-[#F1F0FB]">
      <SEOHelmet 
        title="Rita McGrath Keynote - Reinvention Summit"
        description="Explore key areas with this interactive survey, designed to help you think through the essential components of building truly adaptive, permissionless organizations."
        path="/keynote"
      />
      <SurveyHeader />
      <div className="container mx-auto px-4 pt-4 pb-2">
        {!isWelcomeScreen && !submitted && (
          <ProgressTracker 
            currentStep={currentStep + 1} 
            totalSteps={SURVEY_QUESTIONS.length} 
          />
        )}
      </div>
      
      <div className="flex-grow container mx-auto px-4 pb-8 max-w-xl">
        <div className="bg-white rounded-2xl shadow-sm p-5">
          {isWelcomeScreen ? (
            <div className="text-center">
              <img 
                src="/uploads/5c35e012-7106-4247-ab24-a394e3b5c1cc.png" 
                alt="6 Questions for Permissionless Structures" 
                className="mx-auto mb-6 w-full max-w-md"
              />
              <h2 className="text-2xl font-bold mb-4 text-[#2A3738]">
                6 Questions for Permissionless Structures
              </h2>
              <p className="text-[#2A3738]/80 mb-6">
                Explore key areas with this interactive survey, designed to help you think through the essential components of building truly adaptive, permissionless organizations.
              </p>
              
              <div className="space-y-4 mb-6">
                <div className="relative">
                  <Input 
                    placeholder="Full Name" 
                    value={userInfo.name}
                    onChange={(e) => handleUserInfoChange('name', e.target.value)}
                    className="pl-10"
                  />
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                </div>
                <div className="relative">
                  <Input 
                    placeholder="Job Title" 
                    value={userInfo.jobTitle}
                    onChange={(e) => handleUserInfoChange('jobTitle', e.target.value)}
                    className="pl-10"
                  />
                  <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                </div>
                <div className="relative">
                  <Input 
                    placeholder="Company" 
                    value={userInfo.company}
                    onChange={(e) => handleUserInfoChange('company', e.target.value)}
                    className="pl-10"
                  />
                  <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                </div>
              </div>
              
              <Button 
                onClick={handleNext}
                className="bg-[#7656D8] hover:bg-[#7656D8]/90 w-full"
              >
                Begin Survey <ArrowRight className="ml-2" />
              </Button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-8 h-8 rounded-full bg-[#7656D8] text-white flex items-center justify-center font-semibold">
                  {currentStep + 1}
                </div>
                <h2 className="text-xl font-bold text-[#2A3738]">
                  {SURVEY_QUESTIONS[currentStep]?.title}
                </h2>
              </div>
              <p className="text-[#2A3738]/80 font-semibold mb-2">
                {SURVEY_QUESTIONS[currentStep]?.evidenceOfAdoption}
              </p>
              <p className="text-[#2A3738]/80 mb-6">
                {SURVEY_QUESTIONS[currentStep]?.description}
              </p>
              <p className="font-bold text-[#2A3738] mb-2">
                Where do we stand?
              </p>
              <textarea
                className="w-full h-36 p-3 border rounded-lg focus:ring-[#7656D8] focus:border-[#7656D8]"
                placeholder="Reflect and share insights here..."
                value={responses[currentStep]}
                onChange={(e) => handleResponseChange(e.target.value)}
              />
              <div className="flex justify-between mt-4">
                <Button 
                  variant="outline" 
                  onClick={handleBack} 
                  disabled={currentStep === 0}
                  className="border-[#7656D8] text-[#7656D8] hover:bg-[#7656D8]/10"
                >
                  Back
                </Button>
                <Button 
                  onClick={handleNext}
                  className="bg-[#7656D8] hover:bg-[#7656D8]/90"
                >
                  {currentStep === SURVEY_QUESTIONS.length - 1 ? 'Finish' : 'Next'}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
      <LightFooter />
    </div>
  );
};

export default Survey;
