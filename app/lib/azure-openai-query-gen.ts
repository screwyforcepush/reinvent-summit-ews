import { AzureOpenAI } from "openai";
import { createAzureOpenAILogger } from './azure-openai-logger';

// Flag to control logging - enabling logging for all API calls during migration testing phase
// Set to true explicitly for migration testing, will use NODE_ENV check after migration is complete
const ENABLE_LOGGING = false; // Disabled for production // Enabled for development/testing // Disabled for production // process.env.NODE_ENV !== 'production';

/**
 * Generates search queries using Azure OpenAI based on worksheet data.
 * This is a drop-in replacement for the Gemini-based implementation.
 *
 * @param searchQueryGenPrompt - The prompt template with the worksheet data.
 * @param jobId - Optional job ID for logging.
 * @returns A Promise resolving to a JSON string containing search queries.
 * @throws {Error} If the API call fails or the response is invalid.
 */
export async function generateSearchQueriesAzure(
  searchQueryGenPrompt: string,
  jobId?: string
): Promise<string> {
  const requestId = jobId || `azure-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  
  console.log('[Azure-GPT Query] Starting search query generation...');
  console.log('[Azure-GPT Query] Prompt template length:', searchQueryGenPrompt.length);

  // Check required environment variables
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const apiKey = process.env.AZURE_OPENAI_KEY;
  const apiVersion = process.env.AZURE_OPENAI_API_VER ?? "2024-04-01-preview";
  const modelName = process.env.AZURE_OPENAI_MODEL ?? "gpt-4.1";
  const deployment = process.env.AZURE_OPENAI_DEPLOYMENT ?? modelName;

  if (!endpoint || !apiKey) {
    console.error('[Azure-GPT Query] Missing required environment variables: AZURE_OPENAI_ENDPOINT and/or AZURE_OPENAI_KEY');
    throw new Error('Configuration Error: Missing Azure OpenAI environment variables');
  }

  console.log(`[Azure-GPT Query] Using endpoint: ${endpoint}, model: ${modelName}, deployment: ${deployment}, api version: ${apiVersion}`);

  // Initialize Azure OpenAI client
  const client = ENABLE_LOGGING 
    ? await createAzureOpenAILogger(apiKey, endpoint, apiVersion, deployment, requestId)
    : new AzureOpenAI({
        apiKey,
        endpoint,
        apiVersion,
        deployment
      });
  
  console.log(`[Azure-GPT Query] Azure OpenAI client initialized ${ENABLE_LOGGING ? 'with logging' : ''}`);

  try {
    console.log(`[Azure-GPT Query] Calling Azure OpenAI API...`);
    
    const queryStartTime = Date.now();
    
    // Call the Azure OpenAI API with JSON response format
    const response = await client.chat.completions.create({
      model: modelName,
      messages: [
        { role: "system", content: "You are an AI assistant that generates search queries based on worksheet data. Return valid JSON." },
        { role: "user", content: searchQueryGenPrompt }
      ],
      temperature: 0.3,
      top_p: 1,
      response_format: { type: "json_object" } // Request JSON format
    });

    const queryDuration = Date.now() - queryStartTime;
    console.log(`[Azure-GPT Query] Received response from Azure OpenAI API in ${queryDuration}ms.`);

    // Extract the response text
    const searchQueryResponseText = response.choices[0]?.message?.content?.trim();
    console.log(`[Azure-GPT Query] Raw response text:`, searchQueryResponseText?.substring(0, 200) + (searchQueryResponseText.length > 200 ? '...' : ''));

    if (!searchQueryResponseText) {
      throw new Error('No text response received from Azure OpenAI for search query generation.');
    }

    return searchQueryResponseText;
  } catch (error: any) {
    console.error(`[Azure-GPT Query] API call failed:`, error);
    
    // Better error reporting
    if (error.status) {
      console.error(`[Azure-GPT Query] Status code: ${error.status}`);
    }
    
    if (error.headers) {
      console.error(`[Azure-GPT Query] Response headers:`, error.headers);
    }
    
    if (error.response) {
      console.error(`[Azure-GPT Query] Error response:`, JSON.stringify(error.response, null, 2));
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
    
    throw new Error(`Azure OpenAI Search Query Generation Failed: ${errorMessage}`);
  }
} 