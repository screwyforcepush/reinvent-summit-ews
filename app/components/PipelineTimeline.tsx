import * as React from "react";
import { Badge } from "@/components/ui/badge"; // Correct path from Librarian context
import { cn } from "@/lib/utils"; // Assuming utils for cn function exists

// Interface for the event object, based on Librarian context
interface PipelineEvent {
  stage: string;    // e.g., 'setup', 'ocr', 'research', 'score', 'report', 'pdf', 'upload', 'done', 'error'
  message?: string; // Optional status message
  payload?: any;    // Optional data payload
  bucket?: string;  // Optional STEEP bucket for 'research' stage
  status?: string;  // Optional status within a stage (e.g., 'running', 'complete', 'error')
  pdfUrl?: string;  // Optional URL for the final PDF report ('done' stage)
  data?: {         // Standardized data structure
    pdfUrl?: string; // PDF URL in standardized location
    [key: string]: any;
  };
  // Add timestamp if implemented in usePipeline hook later
  // timestamp?: string;
}

interface PipelineTimelineProps {
  events: PipelineEvent[];
}

// Helper function to determine badge variant based on stage/status
const getBadgeVariant = (event: PipelineEvent): "default" | "secondary" | "destructive" | "outline" | null => {
  if (event.stage === 'error' || event.status === 'error') {
    return "destructive";
  }
  if (event.status === 'complete' || event.stage === 'done') {
    return "default"; // Use default (often primary color) for completion
  }
   if (event.status === 'running') {
     return "secondary"; // Use secondary for in-progress
   }
  return null; // No badge if no specific status matches
};

// Helper function to get the display message
const getEventMessage = (event: PipelineEvent): string => {
  if (event.stage === 'error') {
    return event.message || "An error occurred.";
  }
  if (event.stage === 'done') {
    return event.data?.pdfUrl ? `Report ready: ${event.data.pdfUrl}` : "Pipeline complete. Report generated.";
  }
  if (event.stage === 'research' && event.status === 'complete') {
    return `Research complete for ${event.bucket}.`;
  }
   if (event.stage === 'research' && event.status === 'running') {
    return `Running research for ${event.bucket}...`;
  }
  if (event.stage === 'score' && event.status === 'complete') {
    // Example: Accessing payload data safely
    const sourceCount = event.payload?.scores?.length || 'some';
    return `Scored ${sourceCount} sources.`;
  }
   if (event.stage === 'ocr' && event.status === 'complete') {
    return `OCR processing complete.`;
  }
  // Fallback message generation
  return event.message || event.status || `Processing ${event.stage}...`;
};

export function PipelineTimeline({ events }: PipelineTimelineProps) {
  if (!events || events.length === 0) {
    return <p className="text-sm text-muted-foreground p-4">Waiting for pipeline events...</p>;
  }

  // Reverse events to show the latest first (optional, adjust as needed)
  const reversedEvents = [...events].reverse();

  return (
    <div className="relative pl-6 space-y-6 border-l-2 border-border">
      {/* Vertical line using border on parent */}
      {reversedEvents.map((event, index) => {
        const badgeVariant = getBadgeVariant(event);
        const displayMessage = getEventMessage(event);

        return (
          <div key={`${event.stage}-${event.bucket || ''}-${index}`} className="relative flex items-start space-x-3">
            {/* Dot */}
            <div className="absolute -left-[calc(0.75rem+1px)] top-1"> {/* Position dot over the line */}
              <span className={cn(
                "flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-background", // Ring creates space around dot
                event.stage === 'error' || event.status === 'error' ? 'bg-red-500' :
                event.status === 'complete' || event.stage === 'done' ? 'bg-green-500' :
                'bg-blue-500' // Default color for running/other
              )}>
                {/* Optional: Icon can go here */}
              </span>
            </div>

            {/* Content */}
            <div className="flex-1 space-y-1 pt-0.5"> {/* Adjust top padding to align text with dot center */}
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium capitalize">
                  {event.stage} {event.bucket ? `(${event.bucket})` : ''}
                </h3>
                {/* Optional: Timestamp */}
                {/* {event.timestamp && <span className="text-xs text-muted-foreground">{event.timestamp}</span>} */}
              </div>
              <p className="text-sm text-muted-foreground">
                {displayMessage}
              </p>
              {badgeVariant && (
                <Badge variant={badgeVariant} className="capitalize mt-1">
                  {event.status || event.stage}
                </Badge>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}