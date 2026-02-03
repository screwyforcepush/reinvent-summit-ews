"use client";

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAppNavigate } from '../hooks/useAppRouter';
import ValizeLogo from '@/components/ValizeLogo';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import { Linkedin } from 'lucide-react';
import LightFooter from '@/components/LightFooter';
import { toast } from 'sonner';

const STAFF = [
  {
    name: "Rita McGrath",
    avatar: "/uploads/6884a586-fec0-44b9-b462-127b665321d5.png",
    title: "Professor, Columbia Business School",
    affiliation: "Founder, Valize",
    linkedin: "https://www.linkedin.com/in/ritamcgrath/"
  },
];

const ThankYou = () => {
  const navigate = useAppNavigate();
  const [surveyData, setSurveyData] = useState<any>(null);
  const [reportForm, setReportForm] = useState({ name: '', email: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchLatestResponse = async () => {
      const { data, error } = await supabase
        .from('keynote_survey_responses')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1);

      if (data && data.length > 0) {
        setSurveyData(data[0]);
      }
    };

    fetchLatestResponse();
  }, []);

  const handleReportChange = (field: string, value: string) => {
    setReportForm((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportForm.name.trim() || !reportForm.email.trim()) {
      toast.error("Please enter your name and email.");
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success("Look out for an email from our team one week after the Summit!");
      setReportForm({ name: '', email: '' });
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="flex justify-between items-center p-4 bg-white shadow-sm">
        <ValizeLogo />
      </header>
      
      <main className="container mx-auto px-4 py-8 max-w-3xl flex-grow">
        <div className="space-y-12">
          {/* Survey Summary */}
          <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Survey Responses</h2>
            {surveyData && (
              <div className="space-y-6">
                <ResponseItem 
                  title="Simplicity"
                  response={surveyData.simplicity_response}
                />
                <ResponseItem 
                  title="Coupling"
                  response={surveyData.coupling_response}
                />
                <ResponseItem 
                  title="Stewardship"
                  response={surveyData.stewardship_response}
                />
                <ResponseItem 
                  title="Diversity"
                  response={surveyData.diversity_response}
                />
                <ResponseItem 
                  title="Learning"
                  response={surveyData.learning_response}
                />
                <ResponseItem 
                  title="Innovation"
                  response={surveyData.innovation_response}
                />
                <ResponseItem 
                  title="Experiments (Bonus Question)"
                  response={surveyData.experiments_response}
                />
              </div>
            )}
          </div>

          {/* Return Home Button */}
          <div className="text-center">
            <Button 
              variant="outline" 
              onClick={() => navigate('/')}
            >
              Return Home
            </Button>
          </div>

          {/* Valize Team Section */}
          <div className="mt-10 bg-[#E5DEFF] p-8 rounded-lg">
            <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">THANK YOU!</h1>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-10">
              {STAFF.map(member => (
                <StaffMember key={member.name} member={member} />
              ))}
            </div>
          </div>
        </div>
      </main>

      <LightFooter />
    </div>
  );
};

const StaffMember = ({ member }: { member: typeof STAFF[number] }) => (
  <div className="flex flex-col items-center text-center">
    <Avatar className="w-24 h-24 mb-3 shadow-lg">
      <AvatarImage
        src={member.avatar}
        alt={member.name}
        className="object-cover"
      />
      <AvatarFallback>{member.name.split(' ').map(w => w[0]).join('')}</AvatarFallback>
    </Avatar>
    <div>
      <h3 className="text-lg font-bold">{member.name}</h3>
      <p className="text-gray-600 text-sm">{member.title}</p>
      {member.affiliation && <p className="text-gray-500 text-xs">{member.affiliation}</p>}
      <div className="flex gap-3 justify-center mt-2">
        {member.linkedin && (
          <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-[#0077b5] text-gray-600">
            <Linkedin size={20} />
          </a>
        )}
      </div>
    </div>
  </div>
);

const ResponseItem = ({ title, response }: { title: string; response: string }) => (
  <div>
    <h3 className="font-semibold text-gray-800 mb-2">{title}</h3>
    <p className="text-gray-600 bg-white p-4 rounded border">{response}</p>
  </div>
);

export default ThankYou;
