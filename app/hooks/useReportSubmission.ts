
import { useState } from 'react';
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ReportFormValues {
  name: string;
  email: string;
}

export function useReportSubmission() {
  const [reportForm, setReportForm] = useState<ReportFormValues>({ name: "", email: "" });
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);

  const updateReportForm = (field: string, val: string) => {
    setReportForm((prev) => ({ ...prev, [field]: val }));
  };
  
  const submitReportRequest = async (responseId: string) => {
    if (!reportForm.name.trim() || !reportForm.email.trim()) {
      toast.error("Please enter your full name and email.");
      return false;
    }
    
    setReportSubmitting(true);
    console.log("Submitting report request with ID:", responseId);
    console.log("Report form data:", reportForm);

    try {
      if (!responseId) {
        console.error("No response ID found for update");
        toast.error("Could not find your survey response. Please try again.");
        setReportSubmitting(false);
        return false;
      }
      
      // First verify the record exists
      const { data: checkData, error: checkError } = await supabase
        .from("seeing_around_corners_responses")
        .select("id")
        .eq("id", responseId)
        .single();
        
      if (checkError || !checkData) {
        console.error("Error checking record:", checkError);
        toast.error("Could not find your survey response. Please try again.");
        setReportSubmitting(false);
        return false;
      }
      
      // Now perform the update with all required fields
      const { data, error } = await supabase
        .from("seeing_around_corners_responses")
        .update({
          email: reportForm.email,
          name: reportForm.name,
          get_my_report: true
        })
        .eq("id", responseId);
      
      console.log("Update result:", { data, error });
      
      if (error) {
        console.error("Error updating report request:", error);
        toast.error("Failed to update your information. Please try again.");
        setReportSubmitting(false);
        return false;
      }
      
      // Success path
      console.log("Report request successful, updated data:", data);
      setIsReportDialogOpen(true);
      toast.success("Look out for an email from our team one week after the Summit!");
      return true;
    } catch (err) {
      console.error("Error updating report request:", err);
      toast.error("Failed to submit report request. Please try again.");
      return false;
    } finally {
      setReportSubmitting(false);
    }
  };

  return {
    reportForm,
    reportSubmitting,
    isReportDialogOpen,
    setIsReportDialogOpen,
    updateReportForm,
    submitReportRequest
  };
}
