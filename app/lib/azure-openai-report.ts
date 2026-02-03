import { AzureOpenAI } from "openai";
import { promises as fs } from 'fs';
import path from 'path';
import type { AzureOpenAIScoreResponse, ScoredHit } from './azure-openai-score'; // Import ScoredHit type
import { createAzureOpenAILogger } from './azure-openai-logger';

// Flag to control logging - enabling logging for all API calls during migration testing phase
// Set to true explicitly for migration testing, will use NODE_ENV check after migration is complete
const ENABLE_LOGGING = false; // Disabled for production // Enabled for development/testing // Disabled for production // process.env.NODE_ENV !== 'production';

// Construct path relative to the project root where the process runs
const PROMPT_FILE_PATH = path.join(process.cwd(), 'prompts/gemini-report.txt');

/**
 * Builds the final report narrative using Azure OpenAI based on scored evidence and OCR text.
 * This is a drop-in replacement for the Gemini-based implementation.
 *
 * @param scoredResults - Flat array of scored hits with id and weighted_score.
 * @param ocrText - The original text extracted via OCR, used as {SCENARIO_TEXT}.
 * @param jobId - Optional job ID for logging.
 * @returns A promise that resolves to the generated report narrative string (Markdown).
 * @throws {Error} If reading the prompt file fails, the API call fails, or the response format is unexpected.
 */
export async function buildReportAzure(
  scoredResults: AzureOpenAIScoreResponse, // Updated to use flat structure
  ocrText: string,
  jobId?: string
): Promise<string> {
  const requestId = jobId || `azure-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  
  console.log('[Azure-GPT Report] Starting report generation...');
  console.log(`[Azure-GPT Report] Using prompt file: ${PROMPT_FILE_PATH}`);

  // Check required environment variables
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const apiKey = process.env.AZURE_OPENAI_KEY;
  const apiVersion = process.env.AZURE_OPENAI_API_VER ?? "2024-04-01-preview";
  const modelName = process.env.AZURE_OPENAI_MODEL ?? "gpt-4.1";
  const deployment = process.env.AZURE_OPENAI_DEPLOYMENT ?? modelName;

  if (!endpoint || !apiKey) {
    console.error('[Azure-GPT Report] Missing required environment variables: AZURE_OPENAI_ENDPOINT and/or AZURE_OPENAI_KEY');
    throw new Error('Configuration Error: Missing Azure OpenAI environment variables');
  }

  let promptTemplate: string;
  try {
    // Read the prompt template file
    promptTemplate = await fs.readFile(PROMPT_FILE_PATH, 'utf-8');
    console.log('[Azure-GPT Report] Successfully read prompt template.');
  } catch (error: any) {
    console.error(`[Azure-GPT Report] Failed to read prompt file at ${PROMPT_FILE_PATH}:`, error);
    throw new Error(`Failed to read report prompt template: ${error.message}`);
  }

  // Initialize Azure OpenAI client
  const client = ENABLE_LOGGING 
    ? await createAzureOpenAILogger(apiKey, endpoint, apiVersion, deployment, requestId)
    : new AzureOpenAI({
        apiKey,
        endpoint,
        apiVersion,
        deployment
      });
  
  console.log(`[Azure-GPT Report] Azure OpenAI client initialized ${ENABLE_LOGGING ? 'with logging' : ''}`);

  // Prepare the input payload by replacing placeholders in the template
  const userPrompt = "# Workshop Worksheet\n"+ocrText+"\n\n\n# Scenario Likelihoods\n"+JSON.stringify(scoredResults.scenario_likelihoods, null, 2)+"\n\n\n# Filtered Signals\n"+JSON.stringify(scoredResults.hits, null, 2)


  console.log('[Azure-GPT Report] Sending request to Azure OpenAI API...');

  try {
    // Call the Azure OpenAI API
    const response = await client.chat.completions.create({
      model: modelName,
      messages: [
        { role: "system", content: promptTemplate },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.7,  // Slightly higher temperature for creative report writing
      top_p: 1
    });

    console.log('[Azure-GPT Report] Received response from Azure OpenAI API.');

    // Extract the narrative text from the response
    const narrative = response.choices[0]?.message?.content?.trim();

    if (typeof narrative === 'string' && narrative.trim().length > 0) {
      console.log('[Azure-GPT Report] Successfully extracted narrative.');
      // Log the extracted narrative snippet for debugging
      console.log('[Azure-GPT Report] Narrative excerpt:', narrative.substring(0, 200) + (narrative.length > 200 ? '...' : ''));
      return narrative;
    } else {
      console.error(`[Azure-GPT Report] API response structure unexpected or missing text. Raw response:`, JSON.stringify(response, null, 2));
      throw new Error('Azure OpenAI Error: Failed to extract valid text narrative from report generation response.');
    }
  } catch (error: any) {
    console.error(`[Azure-GPT Report] API call failed:`, error);
    
    // Better error reporting
    if (error.status) {
      console.error(`[Azure-GPT Report] Status code: ${error.status}`);
    }
    
    if (error.headers) {
      console.error(`[Azure-GPT Report] Response headers:`, error.headers);
    }
    
    if (error.response) {
      console.error(`[Azure-GPT Report] Error response:`, JSON.stringify(error.response, null, 2));
    }

    // Improve error message clarity
    let errorMessage = 'Unknown error during Azure OpenAI API call.';
    
    if (error.message) {
      errorMessage = error.message;
    } else if (error.response?.error?.message) {
      errorMessage = error.response.error.message;
    } else if (typeof error === 'string') {
      errorMessage = error;
    }
    
    throw new Error(`Azure OpenAI Report Generation Failed: ${errorMessage}`);
  }
} 