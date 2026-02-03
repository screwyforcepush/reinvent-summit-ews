import { processWorksheetImageAzure, processMultipleWorksheetImagesAzure } from './azure-openai';
import { tavilySearch } from './tavily';
import { tavily as createTavilyClient } from '@tavily/core';
import { scoreEvidenceAzure } from './azure-openai-score';
import { buildReportAzure } from './azure-openai-report';
import { generateSearchQueriesAzure } from './azure-openai-query-gen';
import { generateReport } from './pdf-generator';
import { supabase } from '../integrations/supabase/client';
import { parseWorksheetData } from './worksheet-parser';
import { logEvent, closeEventStreams } from './sse-manager';
import { getDomainWhitelist } from './steep-domains';
import fs from 'fs/promises';
import path from 'path';

// Define the STEEP buckets
export const steepBuckets = ['social', 'technological', 'economic', 'environmental', 'political'];

/**
 * Process a job asynchronously
 * 
 * @param jobId The unique job identifier
 * @param imageBase64 Optional base64-encoded image
 * @param images Optional array of base64-encoded images with MIME types
 * @param imageUrls Optional array of image URLs (alternative to base64 data)
 * @param imageMimeTypes Optional record mapping image URLs to their MIME types
 */
export async function processJob(
  jobId: string,
  imageBase64?: string,
  images?: Array<{ base64Data: string; mimeType: string }>,
  imageUrls?: string[],
  imageMimeTypes?: Record<string, string>
) {
  try {
    // 1. OCR Stage
    logEvent(jobId, 'ocr', 'Starting OCR processing with Azure OpenAI');
    
    let ocrResult: string;
    const ocrStartTime = Date.now();
    
    // Check if we have both URL and direct base64 data available
    const hasImageUrls = imageUrls && imageUrls.length > 0;
    const hasImages = images && images.length > 0;
    
    if (hasImages && hasImageUrls) {
      // We have both options, prefer using base64 for small images since this is more reliable
      logEvent(jobId, 'ocr-details', 'Found both URL and base64 data for images. Using base64 for reliability.');
      logEvent(jobId, 'ocr-details', `Processing ${images.length} images with Azure OpenAI GPT-4 Vision (base64 approach)`);
      ocrResult = await processMultipleWorksheetImagesAzure(images, jobId);
    } else if (imageUrls && imageUrls.length > 0) {
      // Process URLs instead of base64 data
      logEvent(jobId, 'ocr-details', `Processing ${imageUrls.length} image URLs with Azure OpenAI GPT-4 Vision`);
      
      // Convert URLs to the format expected by processMultipleWorksheetImagesAzure
      // We'll create pseudo-images with URLs instead of base64 data
      const urlImages = imageUrls.map(url => ({
        base64Data: url, // Pass URL instead of base64
        mimeType: imageMimeTypes?.[url] || 'image/jpeg', // Use provided MIME or default
        isUrl: true // Flag to indicate this is a URL, not base64
      }));
      
      ocrResult = await processMultipleWorksheetImagesAzure(urlImages, jobId);
    } else if (images && images.length > 0) {
      // Use Azure OpenAI for processing multiple images
      logEvent(jobId, 'ocr-details', `Processing ${images.length} images with Azure OpenAI GPT-4 Vision`);
      ocrResult = await processMultipleWorksheetImagesAzure(images, jobId);
    } else if (imageBase64) {
      // Use Azure OpenAI for single image processing
      logEvent(jobId, 'ocr-details', 'Processing single image with Azure OpenAI GPT-4 Vision');
      ocrResult = await processWorksheetImageAzure(imageBase64, jobId);
    } else {
      // This shouldn't happen due to validation in the POST handler, but just in case
      throw new Error('No images provided for processing');
    }
    
    const ocrDuration = Date.now() - ocrStartTime;
    
    logEvent(jobId, 'ocr', 'Successfully extracted text', { 
      textLength: ocrResult.length,
      duration: `${ocrDuration}ms` 
    });
    
    console.log(jobId, 'ocr', 'OCR result', { ocrResult });
    
    // Parse OCR result into structured data
    logEvent(jobId, 'parse', 'Parsing worksheet data from OCR result');
    const parseStartTime = Date.now();
    const worksheetData = await parseWorksheetData(ocrResult);
    const parseDuration = Date.now() - parseStartTime;
    
    logEvent(jobId, 'parse', 'Successfully parsed worksheet data', {
      duration: `${parseDuration}ms`
    });
    
    // Store the parsed data in an event for client access
    logEvent(jobId, 'data', 'Structured worksheet data available', {
      worksheetData: JSON.stringify(worksheetData)
    });
    
    // Generate search queries
    logEvent(jobId, 'search-query-gen', 'Generating search queries from worksheet data using Azure OpenAI');
    
    const searchQueryGenPromptPath = path.join(process.cwd(), 'prompts', 'search-query-gen.txt');
    const searchQueryGenTemplate = await fs.readFile(searchQueryGenPromptPath, 'utf-8');
    
    // Append the worksheet data to the prompt template
    const searchQueryGenPrompt = searchQueryGenTemplate + JSON.stringify(worksheetData, null, 2);
    
    let searchQueryResponseText: string;
    const searchQueryStartTime = Date.now();
    
    // Use Azure OpenAI for search query generation
    searchQueryResponseText = await generateSearchQueriesAzure(searchQueryGenPrompt, jobId);
    
    const searchQueryDuration = Date.now() - searchQueryStartTime;
    
    // Clean the response text in case it's wrapped in markdown code blocks
    let cleanedResponseText = searchQueryResponseText.trim();
    
    // Check if the response is wrapped in markdown code blocks
    const jsonCodeBlockPattern = /^```json\s*([\s\S]*?)\s*```$/;
    const codeBlockPattern = /^```\s*([\s\S]*?)\s*```$/;
    
    const jsonCodeBlockMatch = cleanedResponseText.match(jsonCodeBlockPattern);
    const codeBlockMatch = cleanedResponseText.match(codeBlockPattern);
    
    if (jsonCodeBlockMatch && jsonCodeBlockMatch[1]) {
      // Extract content from ```json ... ``` block
      cleanedResponseText = jsonCodeBlockMatch[1].trim();
      logEvent(jobId, 'search-query-gen-details', 'Extracted JSON from markdown ```json code block');
    } else if (codeBlockMatch && codeBlockMatch[1]) {
      // Extract content from generic ``` ... ``` block
      cleanedResponseText = codeBlockMatch[1].trim();
      logEvent(jobId, 'search-query-gen-details', 'Extracted JSON from generic markdown code block');
    }
    
    // Parse the JSON response
    let searchQueries: Record<string, string[]>;
    try {
      searchQueries = JSON.parse(cleanedResponseText);
      logEvent(jobId, 'search-query-gen', 'Successfully generated search queries', {
        duration: `${searchQueryDuration}ms`
      });
    } catch (error) {
      logEvent(jobId, 'error', `Failed to parse search query response as JSON: ${error instanceof Error ? error.message : String(error)}`);
      throw new Error('Search query generation failed: Invalid JSON response');
    }
    
    // 2. Tavily Research Stage
    logEvent(jobId, 'research', 'Starting Tavily research for all STEEP buckets');
    const tavilyApiKey = process.env.TAVILY_API_KEY;
    if (!tavilyApiKey) {
      logEvent(jobId, 'error', 'Missing TAVILY_API_KEY environment variable');
      throw new Error('Missing TAVILY_API_KEY environment variable');
    }
    
    // Create Tavily client using the factory function
    const tavilyClient = createTavilyClient({ apiKey: tavilyApiKey });
    const allTavilyResults: { [key: string]: Array<any> } = {};
    
    // Run all buckets in parallel
    const researchStartTime = Date.now();
    logEvent(jobId, 'research', `Running Tavily searches for ${steepBuckets.length} buckets in parallel`);
    
    try {
      // Create an array of promises for each bucket
      const bucketPromises = steepBuckets.map(async (bucket) => {
        logEvent(jobId, 'research', `Starting search process for bucket: ${bucket}`);
        
        // Get queries for this bucket
        const queries = searchQueries[bucket.toLowerCase()] || [];
        if (queries.length === 0) {
          logEvent(jobId, 'research-warning', `No queries generated for bucket: ${bucket}, skipping this bucket`);
          return { bucket, results: [] };
        }
        
        // Process all queries for this bucket in parallel
        const bucketStartTime = Date.now();
        logEvent(jobId, 'research-details', `Running ${queries.length} Tavily queries in parallel for ${bucket}`);
        
        try {
          // Create an array of promises for all the queries in this bucket
          const queryPromises = queries.map(async (query) => {
            try {
              logEvent(jobId, 'research-details', `Starting query for ${bucket}`, { 
                queryPreview: query.substring(0, 100) + (query.length > 100 ? '...' : '')
              });
              
              // Perform search
              const results = await tavilySearch(
                query,
                bucket as any,
                tavilyClient,
                getDomainWhitelist
              );
              
              logEvent(jobId, 'research-details', `Completed query for ${bucket}`, { 
                resultCount: results.length,
                query
              });
              
              return results;
            } catch (error: unknown) {
              const errorMessage = error instanceof Error ? error.message : 'Unknown error';
              logEvent(jobId, 'error', `Error in Tavily search for query in ${bucket}: ${errorMessage}`);
              return []; // Return empty array on error for this query
            }
          });
          
          // Wait for all queries for this bucket to complete in parallel
          const allResults = await Promise.all(queryPromises);
          
          // Flatten the results
          const bucketResults = allResults.flat();
          const bucketDuration = Date.now() - bucketStartTime;
          
          logEvent(jobId, 'research', `Completed all Tavily searches for ${bucket}`, { 
            resultCount: bucketResults.length,
            duration: `${bucketDuration}ms`,
            queriesRun: queries.length
          });
          
          return { bucket, results: bucketResults };
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          logEvent(jobId, 'error', `Error processing parallel queries for ${bucket}: ${errorMessage}`);
          return { bucket, results: [] }; // Return empty results on bucket-level error
        }
      });
      
      // Wait for all buckets to complete
      const allBucketResults = await Promise.all(bucketPromises);
      
      // Combine results into the allTavilyResults object
      for (const { bucket, results } of allBucketResults) {
        allTavilyResults[bucket] = results;
      }
      
      const researchDuration = Date.now() - researchStartTime;
      logEvent(jobId, 'research', `Completed all Tavily searches across all buckets`, {
        duration: `${researchDuration}ms`,
        bucketCount: steepBuckets.length
      });
      
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logEvent(jobId, 'error', `Error in overall research process: ${errorMessage}`);
      // Continue with whatever results we have
    }
    
    // 3. Scoring Stage
    logEvent(jobId, 'score', 'Starting Azure OpenAI scoring of search results');
    
    const scorePromptPath = path.join(process.cwd(), 'prompts', 'gemini-score.txt');
    const scorePromptTemplate = await fs.readFile(scorePromptPath, 'utf-8');
    
    const scoreStartTime = Date.now();
    
    // Use Azure OpenAI for scoring based on feature flag
    const scoredResults = await scoreEvidenceAzure(allTavilyResults, JSON.stringify(worksheetData.scenario_planning), scorePromptTemplate, jobId)
      
    const scoreDuration = Date.now() - scoreStartTime;
    
    logEvent(jobId, 'score', 'Completed scoring', { 
      hitCount: scoredResults.hits.length,
      duration: `${scoreDuration}ms` 
    });
    
    // 4. Report Generation Stage
    logEvent(jobId, 'report', 'Starting report generation with Azure OpenAI');
    
    const reportStartTime = Date.now();
    
    // Use Azure OpenAI 
    const reportNarrative = await buildReportAzure(scoredResults, ocrResult, jobId)
      
    const reportDuration = Date.now() - reportStartTime;
    
    logEvent(jobId, 'report', 'Generated report narrative', { 
      length: reportNarrative.length,
      duration: `${reportDuration}ms` 
    });
    
    // 5. PDF Generation
    logEvent(jobId, 'pdf', 'Generating PDF from report');
    const pdfStartTime = Date.now();
    const pdfBytes = await generateReport(reportNarrative);
    const pdfDuration = Date.now() - pdfStartTime;
    
    logEvent(jobId, 'pdf', 'PDF generated successfully', { 
      size: pdfBytes.length,
      duration: `${pdfDuration}ms` 
    });
    
    // 6. Upload to Supabase Storage
    logEvent(jobId, 'upload', 'Uploading PDF to Supabase Storage');
    const fileName = `report-${jobId}.pdf`;
    const filePath = `reports/${fileName}`;
    const buffer = Buffer.from(pdfBytes);
    
    const uploadStartTime = Date.now();
    let pdfUrl: string;
    
    try {
      // Upload the file to Supabase Storage
      const { data, error: uploadError } = await supabase.storage
        .from('reports')
        .upload(filePath, buffer, {
          contentType: 'application/pdf',
          cacheControl: '3600',
          upsert: true // Allow overwriting if file exists (for retries)
        });
      
      if (uploadError) {
        logEvent(jobId, 'error', `PDF upload error: ${uploadError.message}`);
        throw uploadError;
      }
      
      // Get a public URL for the file
      const { data: urlData } = supabase.storage
        .from('reports')
        .getPublicUrl(filePath, {
          download: true, // Add Content-Disposition header
        });
      
      if (!urlData || !urlData.publicUrl) {
        throw new Error('Failed to get public URL for uploaded PDF');
      }
      
      const uploadDuration = Date.now() - uploadStartTime;
      
      // Store the URL for later use
      pdfUrl = urlData.publicUrl;
      
      logEvent(jobId, 'upload', 'PDF uploaded successfully to Supabase', {
        url: pdfUrl,
        duration: `${uploadDuration}ms`
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logEvent(jobId, 'error', `PDF upload to Supabase failed: ${errorMessage}`);
      throw new Error(`Failed to upload PDF to Supabase: ${errorMessage}`);
    }
    
    // 7. Complete
    const totalDuration = Date.now() - ocrStartTime;
    logEvent(jobId, 'complete', 'Processing pipeline completed successfully', { 
      totalDuration: `${totalDuration}ms`,
      pdfUrl: pdfUrl
    });
    
    // Process completed successfully
    logEvent(jobId, 'done', 'Processing completed successfully', { 
      totalDuration: `${totalDuration}ms`,
      pdfUrl // Make sure pdfUrl is included in the final event
    });
    
    // Give clients time to receive the final events before closing the event streams
    // Increased delay to ensure clients have enough time to receive and process the final events
    console.log(`[${new Date().toISOString()}] [${jobId}] Scheduling event stream closure in 10 seconds`);
    setTimeout(() => {
      console.log(`[${new Date().toISOString()}] [${jobId}] Closing event streams now`);
      closeEventStreams(jobId);
    }, 10000); // Increased to 10 seconds to ensure delivery of final events
    
    return { success: true, pdfUrl };
  } catch (error: unknown) {
    // Handle any unhandled errors
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[${new Date().toISOString()}] [error] [${jobId}] Unhandled error in processJob:`, error);
    
    // Log the error event
    logEvent(jobId, 'error', `Processing failed: ${errorMessage}`);
    
    // Give clients time to receive the error event before closing the event streams
    // Increased delay for error state as well
    console.log(`[${new Date().toISOString()}] [${jobId}] Scheduling event stream closure after error in 10 seconds`);
    setTimeout(() => {
      console.log(`[${new Date().toISOString()}] [${jobId}] Closing event streams after error`);
      closeEventStreams(jobId);
    }, 10000); // Increased to 10 seconds
    
    // Rethrow to propagate the error
    throw error;
  }
} 