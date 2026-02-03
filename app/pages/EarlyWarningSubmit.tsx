import React, { useState, useEffect } from "react";
import { EWSidebar } from "@/components/EWSidebar";
import { Button } from "@/components/ui/button";
import { ChevronLeft, DownloadCloud, Upload } from "lucide-react";
import ScenarioVisual from "@/components/ScenarioVisual";
import RadarVisual from "@/components/RadarVisual";
import ReportVisual from "@/components/ReportVisual";
import SignalVisual from "@/components/SignalVisual";
import EWSampleSubmitForm from "@/components/EWSampleSubmitForm";
import SEOHelmet from "@/components/SEOHelmet";
import { useIsMobile } from "@/hooks/use-mobile";
import AppLink from "@/components/AppLink"; // Replaced react-router-dom Link with AppLink for Next.js compatibility
import { usePipeline } from "@/hooks/usePipeline";
import WorksheetDataDisplay from "@/components/WorksheetDataDisplay"; // Import the worksheet data display component
import { useToast } from "@/hooks/use-toast";
import LoadingProgressBar from "@/components/LoadingProgressBar"; // Import the new LoadingProgressBar component

// Augment window interface to include sseRecorder
declare global {
  interface Window {
    sseRecorder?: any;
  }
}

const EarlyWarningSubmit = () => {
  const [showForm, setShowForm] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const isMobile = useIsMobile();
  const [llmStatus, setLlmStatus] = useState<string[]>([]);
  const { toast } = useToast();

  // --- Add New State ---
  const [jobId, setJobId] = useState<string | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  // --- /Add New State ---

  // --- Add SSE Recorder State ---
  const [sseRecorderLoaded, setSseRecorderLoaded] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  // --- /Add SSE Recorder State ---

  // --- Add Hook Call ---
  const { events, error, worksheetData } = usePipeline(jobId);
  // --- /Add Hook Call ---

  // --- Add Effect for Processing Events ---
  useEffect(() => {
    // Map events to llmStatus or similar display logic (optional enhancement)
    const statusUpdates = events.map(event =>
      `${event.stage}${event.bucket ? ` (${event.bucket})` : ''}: ${event.status || event.message || 'Running...'}`
    );
    // Combine with initial status if job just started
    if (jobId && events.length === 0 && !error) {
      setLlmStatus(["Pipeline initiated..."]);
    } else {
      setLlmStatus(statusUpdates);
    }

    // Check for completion
    const doneEvent = events.find(event => event.stage === 'done');
    if (doneEvent) {
      setIsComplete(true);
      // Standardized PDF URL location - always in event.data.pdfUrl
      const url = doneEvent.data?.pdfUrl || null;
      setPdfUrl(url);
      console.log("Pipeline complete. PDF URL:", url);
      // Add final status message
      setLlmStatus(prev => [...prev, url ? "Report generated successfully." : "Processing finished, but no report URL found."]);
    } else {
      // Reset completion state if jobId changes and it's not done yet, or if events clear
       if (!jobId || (events.length === 0 && !error)) { // Only reset if not in error state
         setIsComplete(false);
         setPdfUrl(null);
       }
    }

    // Handle hook errors
    if (error) {
      setLlmStatus(prev => [...prev, `Error: ${error}`]);
      setIsComplete(true); // Treat error as completion to stop spinners etc.
      setPdfUrl(null); // Ensure no download button on error
    }

  }, [events, error, jobId]); // Re-run when events, error or jobId change
  // --- /Add Effect for Processing Events ---

  // --- Form Submission Trigger ---
  const handleFormSubmitSuccess = (newJobId: string) => {
    console.log("Starting pipeline with Job ID:", newJobId);
    setJobId(newJobId); // Trigger the usePipeline hook
    setShowForm(false); // Close the form modal
    setLlmStatus([]); // Clear previous statuses
    setIsComplete(false); // Reset completion state
    setPdfUrl(null); // Reset PDF URL
  };
  // --- /Form Submission Trigger ---

  return (
    <div className={`min-h-screen flex bg-[#F1F0FB]`}>
      {/* Sidebar with collapse button */}
      <div className="relative">
        {!isMobile && (
          <>
            <div className={`transition-all duration-300 ${sidebarCollapsed ? 'w-0' : 'w-60'} overflow-hidden`}>
              <EWSidebar selected="Submit Data" />
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="absolute -right-4 top-8 bg-white shadow-md hover:bg-gray-50 rounded-full z-30 border"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            >
              <ChevronLeft className={`transition-transform ${sidebarCollapsed ? 'rotate-180' : ''}`} />
            </Button>
          </>
        )}
      </div>

      <div className="flex-1 flex flex-col min-h-screen">
        <SEOHelmet 
          title="Early Warning System | Submit Data"
          description="Submit your data to generate a tailored strategic foresight report."
          path="/ews"
        />

        {/* White header with logo */}
        <div className="bg-white py-4 px-6">
          <div className="container mx-auto text-center">
            {isMobile ? (
              <AppLink to="/">
                <img
                  src="/uploads/629d6a53-009e-4e1c-9591-0638d959406c.png"
                  alt="Reinvention Summit Dublin 2025 Logo"
                  className="h-16 mx-auto"
                  draggable={false}
                />
              </AppLink>
            ) : (
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                Early Warning System Dashboard
              </h1>
            )}
          </div>
        </div>

        {/* Description and Submit Data section */}
        {!jobId && (
        <div className="w-full border-b border-[#e0e0e0] py-8">
          <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
            {!isMobile && (
              <div className="max-w-2xl">
                <p className="text-gray-600 text-lg italic">
                  The Early Warning System Dashboard helps organizations identify and track emerging signals 
                  of change. Submit your strategic data to generate insights and foresight reports that can 
                  guide your decision-making process.
                </p>
              </div>
            )}
            <div className="w-full md:w-auto flex flex-col items-center gap-4">
              <h2 className="text-2xl font-semibold text-gray-900">Enter Your Workshop Data</h2>
              <p className="text-gray-600 mb-4">Submit your workshop details to generate a strategic report.</p>
              <Button
                className="px-8 py-6 text-xl bg-[#9b87f5] hover:bg-[#7E69AB] text-white rounded-xl shadow-lg font-bold transition-all hover:scale-[1.02] active:scale-[0.98]"
                onClick={() => setShowForm(true)}
              >
                Submit Data
              </Button>
            </div>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 relative overflow-y-auto">

          {/* LLM Status Display & Event Log */}
          {(jobId || llmStatus.length > 0) && ( // Show if there are statuses or a job is active
            <div className="w-full p-6 mb-4 bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-[#D6BCFA]">
              {/* Progress Bar - Show when job is running but not complete */}
              {jobId && !isComplete && (
                <div className="mb-4">
                  <LoadingProgressBar isComplete={isComplete} duration={180} />
                </div>
              )}
              
              {/* Download Button */}
              {isComplete && pdfUrl && (
                <Button
                  className="mt-4"
                  onClick={() => window.open(pdfUrl, '_blank')}
                  disabled={!isComplete || !pdfUrl} // Redundant check but safe
                >
                  Download Report (PDF)
                </Button>
              )}
              {isComplete && !pdfUrl && !error && (
                 <p className="mt-4 text-orange-600">Processing finished, but no report URL was provided.</p>
              )}
               {isComplete && error && (
                 <p className="mt-4 text-red-600">Processing failed. Please check the error message above.</p>
              )}
            </div>
          )}

          {/* Display Worksheet Data or Radar based on toggle */}
          {worksheetData && (
            <div className="w-full p-0 mb-6 bg-white rounded-xl shadow-lg border border-gray-200">
              <WorksheetDataDisplay data={worksheetData} />
            </div>
          )}

          {/* Hide non-essential visuals on mobile for simplicity and when displaying worksheet data or radar */}
          {!isMobile && !worksheetData && (
            <section className="max-w-5xl w-full mx-auto mt-4 opacity-50">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-3 animate-fade-in md:grid-rows-2">
                <div className="bg-white p-6 rounded-xl shadow-md">
                  <SignalVisual />
                </div>
                <div className="bg-white p-6 rounded-xl shadow-md">
                  <ScenarioVisual />
                </div>
                <div className="bg-white p-6 rounded-xl shadow-md">
                  <RadarVisual />
                </div>
                <div className="bg-white p-6 rounded-xl shadow-md">
                  <ReportVisual />
                </div>
              </div>
            </section>
          )}
        </main>
        
        {/* Footer */}
        <footer className="mt-auto py-6 bg-gray-100">
          <div className="container mx-auto text-center text-gray-600">
            © Valize 2025.
          </div>
        </footer>
        
        {/* The form modal */}
        <EWSampleSubmitForm 
          open={showForm} 
          onOpenChange={setShowForm}
          // onStatusUpdate={(status: string) => setLlmStatus(prev => [...prev, status])} // Replaced by usePipeline events
          onSubmitSuccess={handleFormSubmitSuccess} // Pass the new handler
        />
      </div>
    </div>
  );
};

export default EarlyWarningSubmit;
