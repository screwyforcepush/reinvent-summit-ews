import { useState, useEffect, useRef } from 'react';

// Define a more specific type for events if possible, based on api/_utils/types.ts
// For now, using a generic structure based on the provided context.
export interface PipelineEvent {
  stage: string;
  message?: string;
  payload?: any;
  bucket?: string;
  status?: string;
  pdfUrl?: string;
  id?: string; // Added explicit ID field for tracking event sequence
  data?: {
    worksheetData?: string;
    pdfUrl?: string;
    [key: string]: any;
  };
}

// Define the type for worksheet data
export interface WorksheetData {
  participant: {
    name: string;
  };
  scenario_planning: {
    uncertainty_matrix: {
      uncertainty_1_condition_1: string;
      uncertainty_1_condition_2: string;
      uncertainty_2_condition_1: string;
      uncertainty_2_condition_2: string;
    };
    scenarios: Array<{
      number: number;
      conditions: string[];
      headline: string;
      description: string;
    }>;
  };
  scenario_analysis: {
    chosen_scenario: string;
    leading_indicators: Array<{
      indicator: string;
      timeframe: string;
    }>;
  };
  strategic_process: {
    reflection: string;
  };
  three_layer_radar: {
    immediate_competitors: string[];
    adjacent_players: string[];
    signals_of_change: string[];
  };
}

/**
 * Custom React hook to connect to the backend pipeline SSE endpoint
 * and manage the stream of events with robust reconnection logic.
 *
 * :ComponentRole: Custom React Hook (`usePipeline`)
 * :ArchitecturalPattern: Server-Sent Events (SSE) Client, React Hooks
 * :TechnologyVersion: React, TypeScript, EventSource API
 *
 * @param jobId - The ID of the job to track, or null to disable connection.
 * @returns An object containing the received events, any connection error, and parsed worksheet data.
 */
export function usePipeline(jobId: string | null) {
  const [events, setEvents] = useState<PipelineEvent[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [worksheetData, setWorksheetData] = useState<WorksheetData | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [reconnecting, setReconnecting] = useState<boolean>(false);
  const [connectionAttempts, setConnectionAttempts] = useState<number>(0);
  
  // Refs to manage connection state and avoid dependency loops
  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const heartbeatTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastHeartbeatTimeRef = useRef<number>(Date.now());
  const abortedRef = useRef<boolean>(false);
  
  const MAX_RECONNECT_ATTEMPTS = 10;
  const INITIAL_RECONNECT_DELAY = 2000; // 2 seconds initial delay

  useEffect(() => {
    // Do nothing if jobId is not provided
    if (!jobId) {
      setEvents([]); // Clear events if jobId becomes null
      setError(null); // Clear error if jobId becomes null
      setWorksheetData(null); // Clear worksheet data if jobId becomes null
      setPdfUrl(null); // Clear PDF URL if jobId becomes null
      setReconnecting(false); // Reset reconnecting state
      setConnectionAttempts(0); // Reset connection attempts
      return;
    }

    abortedRef.current = false;
    
    const connectToSSE = () => {
      if (abortedRef.current) return;

      // Only attempt reconnection if we haven't reached the maximum attempts
      if (connectionAttempts >= MAX_RECONNECT_ATTEMPTS && reconnecting) {
        setError(`Failed to connect after ${MAX_RECONNECT_ATTEMPTS} attempts. Please try refreshing the page.`);
        return;
      }

      // Clear any existing eventSource and timeouts
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      
      if (heartbeatTimeoutRef.current) {
        clearInterval(heartbeatTimeoutRef.current);
        heartbeatTimeoutRef.current = null;
      }

      // If we're reconnecting, update state and increment attempts
      if (reconnecting) {
        setConnectionAttempts(prev => prev + 1);
        console.log(`Reconnection attempt ${connectionAttempts + 1} for jobId: ${jobId}`);
      } else {
        setEvents([]); // Clear previous events on new connection (not reconnection)
        setError(null);
        setConnectionAttempts(0);
      }

      // Calculate exponential backoff delay for reconnection attempts
      const getBackoffDelay = () => {
        if (connectionAttempts <= 1) return INITIAL_RECONNECT_DELAY;
        // Exponential backoff with a max of 30 seconds
        return Math.min(INITIAL_RECONNECT_DELAY * Math.pow(2, connectionAttempts - 1), 35000);
      };

      // Establish EventSource connection
      // Get the last event ID to resume from where we left off
      const lastEventId = events.length > 0 && events[events.length - 1].id ? 
        events[events.length - 1].id : '';
      
      eventSourceRef.current = new EventSource(
        `/api/process?jobId=${jobId}${lastEventId ? `&lastEventId=${lastEventId}` : ''}`
      );
      
      console.log(`EventSource ${reconnecting ? 're' : ''}connected for jobId: ${jobId}`);
      
      // Set a timeout to detect if the connection doesn't establish within a reasonable time
      const connectionTimeout = setTimeout(() => {
        if (eventSourceRef.current && eventSourceRef.current.readyState === EventSource.CONNECTING) {
          console.log('Connection is taking too long, attempting to reconnect...');
          if (eventSourceRef.current) {
            eventSourceRef.current.close();
          }
          setReconnecting(true);
          reconnectTimeoutRef.current = setTimeout(connectToSSE, getBackoffDelay());
        }
      }, 10000); // 10 seconds timeout for initial connection

      // Update the heartbeat timestamp for ANY event type
      const lastHeartbeatTime = Date.now();
      lastHeartbeatTimeRef.current = lastHeartbeatTime;
      
      // Handle successful connection
      eventSourceRef.current.onopen = () => {
        console.log(`EventSource successfully ${reconnecting ? 're' : ''}connected`);
        clearTimeout(connectionTimeout);
        setReconnecting(false);
        setConnectionAttempts(0);
        
        // Reset lastHeartbeatTime when connection is established
        lastHeartbeatTimeRef.current = Date.now();
        
        // Check for heartbeat every 30 seconds (heartbeats come every 25s)
        if (heartbeatTimeoutRef.current) {
          clearInterval(heartbeatTimeoutRef.current);
        }
        
        heartbeatTimeoutRef.current = setInterval(() => {
          const now = Date.now();
          const timeSinceLastHeartbeat = now - lastHeartbeatTimeRef.current;
          
          // If no heartbeat received for 30 seconds (slightly above 25s expected interval), assume connection is dead
          if (timeSinceLastHeartbeat > 30000) {
            console.log('No heartbeat received for 30s, reconnecting...');
            if (eventSourceRef.current) {
              eventSourceRef.current.close();
            }
            setReconnecting(true);
            reconnectTimeoutRef.current = setTimeout(connectToSSE, getBackoffDelay());
            
            if (heartbeatTimeoutRef.current) {
              clearInterval(heartbeatTimeoutRef.current);
              heartbeatTimeoutRef.current = null;
            }
          }
        }, 10000); // Check more frequently than the heartbeat interval
      };

      // Listen for custom heartbeat events
      const heartbeatHandler = () => {
        lastHeartbeatTimeRef.current = Date.now();
        console.log(`Heartbeat received at ${new Date(lastHeartbeatTimeRef.current).toISOString()}`);
      };
      
      // Listen for both standard and custom heartbeat events
      eventSourceRef.current.addEventListener('heartbeat', heartbeatHandler);
      eventSourceRef.current.addEventListener('♥', heartbeatHandler);

      // Handle incoming messages - use one consistent approach, not both
      eventSourceRef.current.onmessage = (event) => {
        try {
          // Update heartbeat time for any message
          lastHeartbeatTimeRef.current = Date.now();
          
          // Parse the event data 
          const parsedData: PipelineEvent = JSON.parse(event.data);
          
          console.log('SSE Event:', parsedData);
          
          // Update events state with ID from the event if available
          setEvents((prevEvents) => [...prevEvents, {
            ...parsedData,
            id: event.lastEventId || parsedData.id || String(prevEvents.length)
          }]);

          // Extract worksheet data if available
          if (parsedData.stage === 'data' && parsedData.data?.worksheetData) {
            try {
              const parsedWorksheetData = JSON.parse(parsedData.data.worksheetData) as WorksheetData;
              setWorksheetData(parsedWorksheetData);
              console.log('Parsed worksheet data:', parsedWorksheetData);
            } catch (worksheetParseError) {
              console.error('Failed to parse worksheet data:', worksheetParseError);
            }
          }

          // Handle PDF URL - check in multiple places
          if (parsedData.data?.pdfUrl) {
            console.log('PDF URL found in data:', parsedData.data.pdfUrl);
            setPdfUrl(parsedData.data.pdfUrl);
          } else if (parsedData.pdfUrl) {
            console.log('PDF URL found directly:', parsedData.pdfUrl);
            setPdfUrl(parsedData.pdfUrl);
          }

          // Close connection on terminal stages
          if (parsedData.stage === 'done' || parsedData.stage === 'error') {
            console.log(`Closing EventSource for jobId: ${jobId} due to stage: ${parsedData.stage}`);
            if (eventSourceRef.current) {
              eventSourceRef.current.close();
              eventSourceRef.current = null;
            }
            
            if (heartbeatTimeoutRef.current) {
              clearInterval(heartbeatTimeoutRef.current);
              heartbeatTimeoutRef.current = null;
            }
          }
        } catch (parseError) {
          // Handle JSON parsing errors
          console.error('Failed to parse SSE event data:', event.data, parseError);
          // Don't set error or close connection for parse errors to improve resilience
        }
      };

      // Handle connection errors
      eventSourceRef.current.onerror = (err) => {
        console.error('EventSource failed:', err);
        
        if (eventSourceRef.current) {
          // Check if connection is closed or failed
          if (eventSourceRef.current.readyState === EventSource.CLOSED) {
            eventSourceRef.current.close();
            eventSourceRef.current = null;
            
            // Attempt to reconnect if we didn't already close intentionally
            setReconnecting(true);
            console.log(`Connection closed unexpectedly for jobId: ${jobId}, will attempt to reconnect...`);
            reconnectTimeoutRef.current = setTimeout(connectToSSE, getBackoffDelay());
          }
        }
      };
    };

    // Initialize the SSE connection
    connectToSSE();

    // Cleanup function
    return () => {
      abortedRef.current = true;
      
      if (eventSourceRef.current) {
        console.log(`Cleaning up EventSource for jobId: ${jobId}`);
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      
      if (heartbeatTimeoutRef.current) {
        clearInterval(heartbeatTimeoutRef.current);
        heartbeatTimeoutRef.current = null;
      }
    };

  }, [jobId]); // Removed reconnecting from dependencies to avoid re-creating the EventSource unnecessarily

  return { 
    events, 
    error, 
    worksheetData, 
    pdfUrl, 
    reconnecting,
    connectionAttempts 
  };
}