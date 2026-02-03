// Define event data type
export interface LogEventData {
  textLength?: number;
  duration?: string;
  resultCount?: number;
  queryPreview?: string;
  bucketCount?: number;
  length?: number;
  size?: number;
  url?: string;
  totalDuration?: string;
  pdfUrl?: string;
  stack?: string;
  worksheetData?: string;
  [key: string]: unknown;
}

// Define event type
export interface LogEvent {
  timestamp: string;
  stage: string;
  message: string;
  data?: LogEventData;
  id?: string; // Event ID for resuming - changed from number to string for flexibility
}

// In-memory job cache (for development - in production we would use Redis or a database)
const jobCache: Record<string, LogEvent[]> = {};

// In-memory stream controllers (for SSE)
const streamControllers: Record<string, { 
  controller: ReadableStreamDefaultController;
  lastActivity: number;  // Timestamp of last activity
}[]> = {};

// Connection timeout (30 minutes in milliseconds)
const CONNECTION_TIMEOUT = 30 * 60 * 1000;

// Heartbeat interval (25 seconds - under all known proxy idle limits)
const HEARTBEAT_INTERVAL = 25 * 1000;

// Setup interval for cleanup
const CLEANUP_INTERVAL = 5 * 60 * 1000; // 5 minutes

// Set up periodic cleanup of stale connections and job data
// This function runs in the Node.js context, not in the browser
if (typeof process !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    
    // Clean up stale connections
    Object.keys(streamControllers).forEach(jobId => {
      const staleConnections = streamControllers[jobId].filter(
        ({ lastActivity }) => now - lastActivity > CONNECTION_TIMEOUT
      );
      
      // Close stale connections
      staleConnections.forEach(({ controller }) => {
        try {
          controller.close();
          console.log(`[${new Date().toISOString()}] [sse-manager] Closed stale connection for job ${jobId}`);
        } catch (error) {
          console.error(`Failed to close stale connection: ${error}`);
        }
      });
      
      // Remove stale connections from array
      streamControllers[jobId] = streamControllers[jobId].filter(
        ({ lastActivity }) => now - lastActivity <= CONNECTION_TIMEOUT
      );
    });
    
    // Clean up empty controller arrays
    Object.keys(streamControllers).forEach(jobId => {
      if (streamControllers[jobId].length === 0) {
        delete streamControllers[jobId];
      }
    });
    
    // Optionally, clean up old job data from cache if needed
    // This would depend on your retention policy
    
  }, CLEANUP_INTERVAL);
}

/**
 * Helper function to log messages with timestamps and store in the job cache
 * @param jobId The unique job identifier
 * @param stage The current pipeline stage
 * @param message The log message
 * @param data Additional data to include
 * @returns The created event object
 */
export function logEvent(jobId: string, stage: string, message: string, data?: LogEventData) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [${stage}] [${jobId}] ${message}`);
  
  // Create event object
  const event = {
    timestamp,
    stage,
    message,
    ...(data ? { data } : {}),
  };
  
  // Initialize job cache if needed
  if (!jobCache[jobId]) {
    jobCache[jobId] = [];
  }
  
  // Add event ID for resuming - use timestamp-index for uniqueness
  const eventIndex = jobCache[jobId].length;
  const eventId = `${Date.now()}-${eventIndex}`;
  const eventWithId = { ...event, id: eventId };
  
  // Store in job cache
  jobCache[jobId].push(eventWithId);
  
  // Send to connected clients via SSE
  if (streamControllers[jobId] && streamControllers[jobId].length > 0) {
    const encoder = new TextEncoder();
    const eventData = `id: ${eventId}\ndata: ${JSON.stringify(eventWithId)}\n\n`;
    
    // Send to all connected clients
    const controllers = [...streamControllers[jobId]];
    for (const { controller } of controllers) {
      try {
        controller.enqueue(encoder.encode(eventData));
        
        // Update last activity timestamp
        const connection = streamControllers[jobId].find(c => c.controller === controller);
        if (connection) {
          connection.lastActivity = Date.now();
        }
      } catch (error) {
        console.error(`Failed to send event to client: ${error}`);
        // If we can't send to this controller, remove it
        streamControllers[jobId] = streamControllers[jobId].filter(c => c.controller !== controller);
      }
    }
  }
  
  return eventWithId;
}

/**
 * Helper function to close all stream connections for a job
 * @param jobId The unique job identifier
 */
export function closeEventStreams(jobId: string) {
  if (streamControllers[jobId]) {
    const controllers = [...streamControllers[jobId]];
    for (const { controller } of controllers) {
      try {
        // Check if the controller can be enqueued (if it can't, it's likely already closed)
        // This check uses an empty try/catch to test if the controller is still open
        try {
          const encoder = new TextEncoder();
          const now = Date.now();
          
          // Try to enqueue a comment-based ping as a test (for backward compatibility)
          controller.enqueue(encoder.encode(`: shutdown ${now}\n\n`));
          
          // If we reached here, the controller is still open
          
          // Send a proper heartbeat event one last time
          sendHeartbeat(controller);
          
          // Send a proper end event so clients can detect clean shutdown
          // Use both a generic 'done' event and a specific 'close' event
          controller.enqueue(encoder.encode(`event: done\ndata: {"stage":"done","message":"Stream closed by server","timestamp":"${now}"}\n\n`));
          controller.enqueue(encoder.encode(`event: close\ndata: {"message":"Stream closed by server","timestamp":"${now}"}\n\n`));
          
          // Now close it
          controller.close();
        } catch (enqueueError) {
          // Controller is probably already closed, just log and continue
          console.log(`Controller for job ${jobId} appears to be already closed, skipping close operation`);
        }
      } catch (error) {
        console.error(`Failed to close stream controller: ${error}`);
      }
    }
    // Clear the controllers array
    delete streamControllers[jobId];
  }
}

/**
 * Get events for a job
 * @param jobId The unique job identifier
 * @returns Array of events for the job, or null if not found
 */
export function getJobEvents(jobId: string): LogEvent[] | null {
  return jobCache[jobId] || null;
}

/**
 * Check if a job exists
 * @param jobId The unique job identifier 
 * @returns True if the job exists
 */
export function jobExists(jobId: string): boolean {
  return !!jobCache[jobId];
}

/**
 * Helper function to send a heartbeat to keep connections alive
 * @param controller The ReadableStreamDefaultController to send the heartbeat to
 * @returns True if successful, false if failed
 */
function sendHeartbeat(controller: ReadableStreamDefaultController): boolean {
  try {
    const encoder = new TextEncoder();
    const now = Date.now();
    
    // Send both a comment (for backward compat) and a proper event
    controller.enqueue(encoder.encode(`: ping ${now}\n\n`));
    
    // Send a proper heartbeat event that can be listened for directly
    controller.enqueue(encoder.encode(`event: heartbeat\ndata: {"timestamp":"${now}"}\n\n`));
    
    // Also send a unicode heart symbol event as an alternative
    controller.enqueue(encoder.encode(`event: ♥\ndata: {}\n\n`));
    
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Initialize a new SSE stream for a client
 * @param jobId The unique job identifier
 * @param lastEventId Optional last event ID for resuming
 * @returns A new ReadableStream for the SSE connection
 */
export function createSseStream(jobId: string, lastEventId?: string | number): ReadableStream {
  const encoder = new TextEncoder();
  
  return new ReadableStream({
    start(controller) {
      // Send only events after lastEventId if provided
      if (jobCache[jobId]) {
        let startIndex = 0;
        
        // If lastEventId is provided, find the matching event or the next one
        if (lastEventId !== undefined) {
          const stringLastEventId = String(lastEventId);
          // Find the index of the event with this ID, or the one right after it
          const foundIndex = jobCache[jobId].findIndex(event => event.id === stringLastEventId);
          if (foundIndex !== -1) {
            // Start with the next event after the one with lastEventId
            startIndex = foundIndex + 1;
          }
          
          // Log resumption point if resuming
          if (startIndex > 0) {
            console.log(`[${new Date().toISOString()}] [sse-manager] Resuming SSE stream for job ${jobId} from event ${startIndex} of ${jobCache[jobId].length}`);
          }
        }
        
        // Send existing events beginning from startIndex
        for (let i = startIndex; i < jobCache[jobId].length; i++) {
          const event = jobCache[jobId][i];
          const id = event.id || `${i}`;
          controller.enqueue(encoder.encode(`id: ${id}\ndata: ${JSON.stringify(event)}\n\n`));
        }
      }
      
      // Send an initial heartbeat to establish the connection fully
      sendHeartbeat(controller);
      
      // Store the controller for later use with timestamp
      if (!streamControllers[jobId]) {
        streamControllers[jobId] = [];
      }
      
      streamControllers[jobId].push({
        controller,
        lastActivity: Date.now()
      });
      
      // Add a heartbeat every 25 seconds to keep the connection alive
      const heartbeatInterval = setInterval(() => {
        try {
          const success = sendHeartbeat(controller);
          
          if (success) {
            // Update last activity
            const connection = streamControllers[jobId]?.find(c => c.controller === controller);
            if (connection) {
              connection.lastActivity = Date.now();
            } else {
              // Connection no longer exists, clear interval
              clearInterval(heartbeatInterval);
            }
          } else {
            // Failed to send heartbeat
            clearInterval(heartbeatInterval);
            
            // Remove the controller
            if (streamControllers[jobId]) {
              streamControllers[jobId] = streamControllers[jobId].filter(c => c.controller !== controller);
              
              // Clean up the job entry if no more controllers
              if (streamControllers[jobId].length === 0) {
                delete streamControllers[jobId];
              }
            }
          }
        } catch (error) {
          // Error sending heartbeat, connection probably closed
          clearInterval(heartbeatInterval);
          
          // Remove the controller
          if (streamControllers[jobId]) {
            streamControllers[jobId] = streamControllers[jobId].filter(c => c.controller !== controller);
            
            // Clean up the job entry if no more controllers
            if (streamControllers[jobId].length === 0) {
              delete streamControllers[jobId];
            }
          }
        }
      }, HEARTBEAT_INTERVAL); // 25 seconds - optimized for Vercel
    }
  });
} 