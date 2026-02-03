import { NextRequest, NextResponse } from 'next/server';
import { processJob } from '../../lib/job-processor';
import { 
  logEvent, 
  jobExists, 
  getJobEvents, 
  createSseStream,
} from '../../lib/sse-manager';

// Define request body interface
interface ProcessRequestBody {
  jobId: string;
  imageBase64?: string;
  images?: Array<{ base64Data: string; mimeType: string }>;
  // New URL-based approach
  imageUrls?: string[];
  imageMimeTypes?: Record<string, string>;
}

// Configure runtime for Vercel
export const runtime = 'nodejs';
// Define maximum runtime
export const maxDuration = 800;

/**
 * Handler for GET requests - used to retrieve job status
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const jobId = url.searchParams.get('jobId');
  const lastEventId = url.searchParams.get('lastEventId');
  
  if (!jobId) {
    return NextResponse.json(
      { error: 'Missing required parameter: jobId' },
      { status: 400 }
    );
  }
  
  logEvent(jobId, 'get-request', `Received GET request for job ID: ${jobId}${lastEventId ? ` with lastEventId: ${lastEventId}` : ''}`);
  
  // Check if job exists
  if (!jobExists(jobId)) {
    logEvent(jobId, 'error', `Job ID not found: ${jobId}`);
    return NextResponse.json(
      { error: 'Job not found' },
      { status: 404 }
    );
  }
  
  // Check if client is requesting SSE
  const accept = req.headers.get('Accept');
  const isSSE = accept && accept.includes('text/event-stream');
  
  if (isSSE) {
    // Get last-event-id from header (standard SSE) or from query param (our custom approach)
    // Header takes precedence if both are present
    const headerLastEventId = req.headers.get('Last-Event-ID');
    const finalLastEventId = headerLastEventId || lastEventId || undefined;
    
    if (finalLastEventId) {
      logEvent(jobId, 'sse-reconnect', `Client reconnecting with Last-Event-ID: ${finalLastEventId}`);
    }
    
    // Create SSE stream
    const stream = createSseStream(jobId, finalLastEventId);
    
    // Return a response with the Vercel-optimized headers
    const response = new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Content-Encoding': 'none',     // stop automatic gzip buffering
        'Connection': 'keep-alive',
        'Transfer-Encoding': 'chunked',
      }
    });
    
    // Disable Node's 2-min idle timeout (only works if using node runtime)
    // This is wrapped in try/catch as it might not be available in all environments
    try {
      const socket = (response as any).socket;
      if (socket) {
        socket.setTimeout(0);
      }
    } catch (error) {
      console.warn('Could not disable socket timeout:', error);
    }
    
    return response;
  }
  
  // Return JSON response (for non-SSE requests)
  const events = getJobEvents(jobId);
  logEvent(jobId, 'response', `Returning ${events?.length || 0} events for job ID: ${jobId}`);
  
  return NextResponse.json({ 
    jobId, 
    events: events || [] 
  });
}

/**
 * Handler for POST requests - initiates a new processing job
 */
export async function POST(req: NextRequest) {
  try {
    // Parse request body
    const { jobId, imageBase64, images, imageUrls, imageMimeTypes } = await req.json() as ProcessRequestBody;
    
    // Check for jobId and one of the image inputs (in order of preference: imageUrls, images, imageBase64)
    if (!jobId) {
      return NextResponse.json(
        { error: 'Missing required field: jobId' },
        { status: 400 }
      );
    }
    
    const hasImageUrls = imageUrls && imageUrls.length > 0;
    const hasImages = images && images.length > 0;
    const hasImageBase64 = !!imageBase64;
    
    if (!hasImageUrls && !hasImages && !hasImageBase64) {
      logEvent(jobId, 'error', 'No image data provided. Expected imageUrls, images, or imageBase64');
      return NextResponse.json(
        { error: 'No image data provided. Expected imageUrls, images, or imageBase64' },
        { status: 400 }
      );
    }
    
    // Log the start of a new job
    logEvent(jobId, 'initialize', 'Starting new processing job');
    
    // Process the job asynchronously - passing the parameters in order of preference
    if (hasImageUrls) {
      // New URL-based approach
      processJob(jobId, undefined, undefined, imageUrls, imageMimeTypes).catch((error: unknown) => {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        const errorStack = error instanceof Error ? error.stack : undefined;
        logEvent(jobId, 'error', `Unhandled error in job processing: ${errorMessage}`, { stack: errorStack });
      });
    } else {
      // Legacy approach (base64)
      processJob(jobId, imageBase64, images).catch((error: unknown) => {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        const errorStack = error instanceof Error ? error.stack : undefined;
        logEvent(jobId, 'error', `Unhandled error in job processing: ${errorMessage}`, { stack: errorStack });
      });
    }
    
    // Return immediate response with job ID
    return NextResponse.json({ 
      message: 'Job submitted successfully',
      jobId 
    });
    
  } catch (error: unknown) {
    console.error(`[${new Date().toISOString()}] [error] Error processing request:`, error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: `Request processing error: ${errorMessage}` },
      { status: 500 }
    );
  }
}
