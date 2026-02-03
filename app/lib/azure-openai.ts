import * as fs from 'fs/promises';
import { join } from 'path';
import { cwd } from 'node:process';
import { AzureOpenAI } from "openai";
import { createAzureOpenAILogger } from './azure-openai-logger';

// Define the path to the prompt file relative to the current working directory
// Using process.cwd() for path resolution in Next.js environment
const PROMPT_PATH = join(cwd(), 'prompts/worksheet-extract.txt');

// Flag to control logging - enabling logging for all API calls during migration testing phase
// Set to true explicitly for migration testing, will use NODE_ENV check after migration is complete
const ENABLE_LOGGING = false; // Disabled for production // Enabled for development/testing // Disabled for production // process.env.NODE_ENV !== 'production';

// Add a helper function to handle URL access issues
async function ensureAccessibleUrl(url: string): Promise<string> {
  // For signed Supabase URLs that may have special access requirements
  if (url.includes('supabase') && url.includes('token=')) {
    try {
      // Fetch the image to confirm it's accessible
      console.log(`[${new Date().toISOString()}] [Azure-GPT] Testing signed URL accessibility: ${url.substring(0, 50)}...`);
      
      const response = await fetch(url, {
        method: 'HEAD',
        headers: {
          'Accept': 'image/*',
        },
      });
      
      if (response.ok) {
        console.log(`[${new Date().toISOString()}] [Azure-GPT] Signed URL is accessible: ${response.status}`);
        return url;
      }
      
      console.warn(`[${new Date().toISOString()}] [Azure-GPT] Signed URL access test failed: ${response.status}, will use proxy`);
    } catch (error) {
      console.error(`[${new Date().toISOString()}] [Azure-GPT] Error testing signed URL:`, error);
      console.log(`[${new Date().toISOString()}] [Azure-GPT] Will use proxy for image access`);
    }
    
    // If the signed URL isn't directly accessible, use our proxy
    const baseUrl = process.env.VERCEL_URL || process.env.NEXT_PUBLIC_VERCEL_URL || 'http://localhost:3000';
    const protocol = baseUrl.startsWith('localhost') ? 'http' : 'https';
    const proxyUrl = `${protocol}://${baseUrl}/api/image-proxy?url=${encodeURIComponent(url)}`;
    
    console.log(`[${new Date().toISOString()}] [Azure-GPT] Using proxy URL: ${proxyUrl}`);
    return proxyUrl;
  }
  
  // If it's not a signed Supabase URL, return it as is
  return url;
}

/**
 * Processes a single worksheet image using the Azure OpenAI API.
 * This is a drop-in replacement for the Gemini-based implementation.
 * 
 * @param imageBase64 The base64 encoded string of the image data
 * @param jobId Optional job ID for logging
 * @returns A promise that resolves with the extracted text content
 * @throws {Error} If the image string is empty, the prompt file cannot be read, environment variables are missing, or the API call fails
 */
export async function processWorksheetImageAzure(
  imageBase64: string,
  jobId?: string
): Promise<string> {
  const startTime = Date.now();
  const requestId = jobId || `azure-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  
  console.log(`[${new Date().toISOString()}] [Azure-GPT] Starting single worksheet image processing...`);
  console.log(`[${new Date().toISOString()}] [Azure-GPT] Image data length: ${imageBase64.length} characters`);

  // Input Validation: Ensure image string is not empty
  if (!imageBase64 || imageBase64.trim().length === 0) {
    console.error(`[${new Date().toISOString()}] [Azure-GPT] No image data provided for processing.`);
    throw new Error('Input Error: No image data provided for processing.');
  }

  // Check required environment variables
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const apiKey = process.env.AZURE_OPENAI_KEY;
  const apiVersion = process.env.AZURE_OPENAI_API_VER ?? "2024-04-01-preview";
  const modelName = process.env.AZURE_OPENAI_MODEL ?? "gpt-4.1";
  const deployment = process.env.AZURE_OPENAI_DEPLOYMENT ?? modelName; // Default to the model name if deployment name not specified

  if (!endpoint || !apiKey) {
    console.error(`[${new Date().toISOString()}] [Azure-GPT] Missing required environment variables: AZURE_OPENAI_ENDPOINT and/or AZURE_OPENAI_KEY`);
    throw new Error('Configuration Error: Missing Azure OpenAI environment variables');
  }

  console.log(`[${new Date().toISOString()}] [Azure-GPT] Using endpoint: ${endpoint}, model: ${modelName}, deployment: ${deployment}, api version: ${apiVersion}`);

  let prompt: string;
  try {
    // Load Prompt from file
    console.log(`[${new Date().toISOString()}] [Azure-GPT] Attempting to load prompt from ${PROMPT_PATH}`);
    prompt = await fs.readFile(PROMPT_PATH, 'utf-8');
    console.log(`[${new Date().toISOString()}] [Azure-GPT] Successfully loaded prompt (${prompt.length} characters) from ${PROMPT_PATH}`);
  } catch (error: any) {
    console.error(`[${new Date().toISOString()}] [Azure-GPT] Failed to read prompt file at ${PROMPT_PATH}:`, error);
    console.error(`[${new Date().toISOString()}] [Azure-GPT] File system error code: ${error.code}, message: ${error.message}`);
    throw new Error(`Configuration Error: Failed to read worksheet extraction prompt. ${error.message}`);
  }

  try {
    // Initialize Azure OpenAI client with the new SDK
    console.log(`[${new Date().toISOString()}] [Azure-GPT] Initializing Azure OpenAI client...`);
    
    // Create either a logged client or a regular client depending on the flag
    const client = ENABLE_LOGGING 
      ? await createAzureOpenAILogger(apiKey, endpoint, apiVersion, deployment, requestId)
      : new AzureOpenAI({
          apiKey,
          endpoint,
          apiVersion,
          deployment
        });
    
    console.log(`[${new Date().toISOString()}] [Azure-GPT] Azure OpenAI client initialized ${ENABLE_LOGGING ? 'with logging' : ''}`);
    
    // Prepare content for the API call
    console.log(`[${new Date().toISOString()}] [Azure-GPT] Preparing content for single image...`);
    
    // Format content for the multi-modal API
    const content = [];
    
    // Add the text prompt
    content.push({
      type: "text",
      text: prompt
    });
    
    // Process image data
    // Strip data URL prefix if present
    let cleanBase64Data;
    if (imageBase64.includes(',')) {
      console.log(`[${new Date().toISOString()}] [Azure-GPT] Detected data URL prefix, stripping...`);
      cleanBase64Data = imageBase64.split(',')[1];
    } else {
      console.log(`[${new Date().toISOString()}] [Azure-GPT] No data URL prefix detected, using raw base64 data`);
      cleanBase64Data = imageBase64;
    }
    
    // Add the image to content array (assume JPEG if not specified)
    const mimeType = "image/jpeg";
    content.push({
      type: "image_url",
      image_url: {
        url: `data:${mimeType};base64,${cleanBase64Data}`,
        detail: "auto"
      }
    });
    
    console.log(`[${new Date().toISOString()}] [Azure-GPT] Added image to request, size: ${cleanBase64Data.length} chars, mime type: ${mimeType}`);
    console.log(`[${new Date().toISOString()}] [Azure-GPT] Content array prepared with ${content.length} items`);
    
    // Call Azure OpenAI API with the updated SDK
    console.log(`[${new Date().toISOString()}] [Azure-GPT] Sending request to Azure OpenAI API...`);
    const apiStartTime = Date.now();
    
    const response = await client.chat.completions.create({
      model: modelName,
      messages: [
        { role: "system", content: "You are a helpful assistant that accurately extracts text from worksheet images." },
        { role: "user", content }
      ],
      temperature: 0.2,
      top_p: 1,
    });
    
    const apiDuration = Date.now() - apiStartTime;
    console.log(`[${new Date().toISOString()}] [Azure-GPT] Received response from Azure OpenAI API in ${apiDuration}ms.`);
    
    // Extract text from response
    const text = response.choices[0]?.message?.content?.trim();
    
    if (typeof text === 'string') {
      console.log(`[${new Date().toISOString()}] [Azure-GPT] Successfully extracted text (${text.length} characters).`);
      // Log text preview
      if (text.length > 200) {
        console.log(`[${new Date().toISOString()}] [Azure-GPT] Text preview: "${text.substring(0, 100)}... [${text.length - 200} chars]... ${text.substring(text.length - 100)}"`);
      } else {
        console.log(`[${new Date().toISOString()}] [Azure-GPT] Full extracted text: "${text}"`);
      }

      const totalDuration = Date.now() - startTime;
      console.log(`[${new Date().toISOString()}] [Azure-GPT] Total processing time: ${totalDuration}ms`);

      return text;
    } else {
      console.error(`[${new Date().toISOString()}] [Azure-GPT] Response structure unexpected or missing text:`, JSON.stringify(response, null, 2));
      throw new Error('Azure OpenAI Error: No text returned.');
    }
    
  } catch (error: any) {
    console.error(`[${new Date().toISOString()}] [Azure-GPT] API call failed:`, error);
    
    // Better error reporting
    if (error.status) {
      console.error(`[${new Date().toISOString()}] [Azure-GPT] Status code: ${error.status}`);
    }
    
    if (error.headers) {
      console.error(`[${new Date().toISOString()}] [Azure-GPT] Response headers:`, error.headers);
    }
    
    if (error.response) {
      console.error(`[${new Date().toISOString()}] [Azure-GPT] Error response:`, JSON.stringify(error.response, null, 2));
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
    
    throw new Error(`Azure OpenAI Processing Failed: ${errorMessage}`);
  }
}

/**
 * Processes multiple worksheet images using the Azure OpenAI API.
 * This is a drop-in replacement for the Gemini-based implementation.
 * 
 * @param images Array of objects containing base64 image data or URLs, and MIME type
 * @param jobId Optional job ID for logging
 * @returns A promise that resolves with the extracted text content
 * @throws {Error} If the images array is empty, the prompt file cannot be read, environment variables are missing, or the API call fails
 */
export async function processMultipleWorksheetImagesAzure(
  images: Array<{ base64Data: string; mimeType?: string; isUrl?: boolean }>,
  jobId?: string
): Promise<string> {
  const startTime = Date.now();
  const requestId = jobId || `azure-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  
  console.log(`[${new Date().toISOString()}] [Azure-GPT] Starting multiple worksheet image processing...`);
  console.log(`[${new Date().toISOString()}] [Azure-GPT] Number of images: ${images.length}`);

  // Input Validation: Ensure images array is not empty
  if (!images || images.length === 0) {
    console.error(`[${new Date().toISOString()}] [Azure-GPT] No images provided for processing.`);
    throw new Error('Input Error: No images provided for processing.');
  }

  // Check required environment variables
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const apiKey = process.env.AZURE_OPENAI_KEY;
  const apiVersion = process.env.AZURE_OPENAI_API_VER ?? "2024-04-01-preview";
  const modelName = process.env.AZURE_OPENAI_MODEL ?? "gpt-4.1";
  const deployment = process.env.AZURE_OPENAI_DEPLOYMENT ?? modelName; // Default to the model name if deployment name not specified

  if (!endpoint || !apiKey) {
    console.error(`[${new Date().toISOString()}] [Azure-GPT] Missing required environment variables: AZURE_OPENAI_ENDPOINT and/or AZURE_OPENAI_KEY`);
    throw new Error('Configuration Error: Missing Azure OpenAI environment variables');
  }

  console.log(`[${new Date().toISOString()}] [Azure-GPT] Using endpoint: ${endpoint}, model: ${modelName}, deployment: ${deployment}, api version: ${apiVersion}`);

  let prompt: string;
  try {
    // Load Prompt from file
    console.log(`[${new Date().toISOString()}] [Azure-GPT] Attempting to load prompt from ${PROMPT_PATH}`);
    prompt = await fs.readFile(PROMPT_PATH, 'utf-8');
    console.log(`[${new Date().toISOString()}] [Azure-GPT] Successfully loaded prompt (${prompt.length} characters) from ${PROMPT_PATH}`);
  } catch (error: any) {
    console.error(`[${new Date().toISOString()}] [Azure-GPT] Failed to read prompt file at ${PROMPT_PATH}:`, error);
    console.error(`[${new Date().toISOString()}] [Azure-GPT] File system error code: ${error.code}, message: ${error.message}`);
    throw new Error(`Configuration Error: Failed to read worksheet extraction prompt. ${error.message}`);
  }

  try {
    // Initialize Azure OpenAI client with the new SDK
    console.log(`[${new Date().toISOString()}] [Azure-GPT] Initializing Azure OpenAI client...`);
    
    // Create either a logged client or a regular client depending on the flag
    const client = ENABLE_LOGGING 
      ? await createAzureOpenAILogger(apiKey, endpoint, apiVersion, deployment, requestId)
      : new AzureOpenAI({
          apiKey,
          endpoint,
          apiVersion,
          deployment
        });
    
    console.log(`[${new Date().toISOString()}] [Azure-GPT] Azure OpenAI client initialized ${ENABLE_LOGGING ? 'with logging' : ''}`);
    
    // Prepare content for the API call
    console.log(`[${new Date().toISOString()}] [Azure-GPT] Preparing content array with ${images.length} images...`);
    
    // Format content for the multi-modal API
    const content = [];
    
    // Add the text prompt
    content.push({
      type: "text",
      text: prompt
    });
    
    // Add each image to the content array
    for (let i = 0; i < images.length; i++) {
      const { base64Data, mimeType = "image/jpeg", isUrl = false } = images[i];
      
      if (isUrl) {
        // Handle URL-based image
        console.log(`[${new Date().toISOString()}] [Azure-GPT] Processing image ${i+1} as URL`);
        
        // Ensure the URL is accessible to Azure OpenAI
        const accessibleUrl = await ensureAccessibleUrl(base64Data);
        
        content.push({
          type: "image_url",
          image_url: {
            url: accessibleUrl, // Use the accessible URL
            detail: "auto"
          }
        });
        console.log(`[${new Date().toISOString()}] [Azure-GPT] Added image ${i+1} as URL to request: ${accessibleUrl.substring(0, 50)}${accessibleUrl.length > 50 ? '...' : ''}`);
      } else {
        // Handle base64 image data
        // Strip data URL prefix if present
        let cleanBase64Data;
        if (base64Data.includes(',')) {
          console.log(`[${new Date().toISOString()}] [Azure-GPT] Detected data URL prefix in image ${i+1}, stripping...`);
          cleanBase64Data = base64Data.split(',')[1];
        } else {
          console.log(`[${new Date().toISOString()}] [Azure-GPT] No data URL prefix detected in image ${i+1}, using raw base64 data`);
          cleanBase64Data = base64Data;
        }
        
        content.push({
          type: "image_url",
          image_url: {
            url: `data:${mimeType};base64,${cleanBase64Data}`,
            detail: "auto"
          }
        });
        
        console.log(`[${new Date().toISOString()}] [Azure-GPT] Added image ${i+1} to request, size: ${cleanBase64Data.length} chars, mime type: ${mimeType}`);
      }
    }
    
    console.log(`[${new Date().toISOString()}] [Azure-GPT] Content array prepared with ${content.length} items`);
    
    // Call Azure OpenAI API with the updated SDK
    console.log(`[${new Date().toISOString()}] [Azure-GPT] Sending request to Azure OpenAI API...`);
    const apiStartTime = Date.now();
    
    const response = await client.chat.completions.create({
      model: modelName,
      messages: [
        { role: "system", content: "You are a helpful assistant that accurately extracts text from worksheet images." },
        { role: "user", content }
      ],
      temperature: 0.2,
      top_p: 1,
    });
    
    const apiDuration = Date.now() - apiStartTime;
    console.log(`[${new Date().toISOString()}] [Azure-GPT] Received response from Azure OpenAI API in ${apiDuration}ms.`);
    
    // Extract text from response
    const text = response.choices[0]?.message?.content?.trim();
    
    if (typeof text === 'string') {
      console.log(`[${new Date().toISOString()}] [Azure-GPT] Successfully extracted text (${text.length} characters).`);
      // Log text preview
      if (text.length > 200) {
        console.log(`[${new Date().toISOString()}] [Azure-GPT] Text preview: "${text.substring(0, 100)}... [${text.length - 200} chars]... ${text.substring(text.length - 100)}"`);
      } else {
        console.log(`[${new Date().toISOString()}] [Azure-GPT] Full extracted text: "${text}"`);
      }

      const totalDuration = Date.now() - startTime;
      console.log(`[${new Date().toISOString()}] [Azure-GPT] Total processing time: ${totalDuration}ms`);

      return text;
    } else {
      console.error(`[${new Date().toISOString()}] [Azure-GPT] Response structure unexpected or missing text:`, JSON.stringify(response, null, 2));
      throw new Error('Azure OpenAI Error: No text returned.');
    }
    
  } catch (error: any) {
    console.error(`[${new Date().toISOString()}] [Azure-GPT] API call failed:`, error);
    
    // Better error reporting
    if (error.status) {
      console.error(`[${new Date().toISOString()}] [Azure-GPT] Status code: ${error.status}`);
    }
    
    if (error.headers) {
      console.error(`[${new Date().toISOString()}] [Azure-GPT] Response headers:`, error.headers);
    }
    
    if (error.response) {
      console.error(`[${new Date().toISOString()}] [Azure-GPT] Error response:`, JSON.stringify(error.response, null, 2));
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
    
    throw new Error(`Azure OpenAI Processing Failed: ${errorMessage}`);
  }
} 