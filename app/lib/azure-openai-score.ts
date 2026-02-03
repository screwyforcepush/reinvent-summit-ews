import { AzureOpenAI } from "openai";
import type { TavilyHit } from './tavily';
import { createAzureOpenAILogger } from './azure-openai-logger';

// Flag to control logging - enabling logging for all API calls during migration testing phase
// Set to true explicitly for migration testing, will use NODE_ENV check after migration is complete
const ENABLE_LOGGING = false; // Disabled for production // Enabled for development/testing // Disabled for production // process.env.NODE_ENV !== 'production';

// Type for individual scored signal based on prompt
type SignalScored = {
  id: string;
  title?: string;
  scenario_targets: number[];
  strength: number;
  directional_indicator: number;
  momentum: number;
  corroboration: number;
  time_horizon_weight: number;
  weighted_score: number;
  url?: string;
};

// Type for scenario likelihood
type ScenarioLikelihood = {
  scenario: number;
  sum_weighted_score?: number;
  likelihood_pct: number;
  rationale: string;
};

// Type for scored hit (extends TavilyHit with scoring data)
export type ScoredHit = TavilyHit & {
  id: string;
  weighted_score?: number;
};

// Response type with flat array of scored hits
export type AzureOpenAIScoreResponse = {
  hits: ScoredHit[];
  scenario_likelihoods?: ScenarioLikelihood[];
};

/**
 * Scores Tavily search evidence using Azure OpenAI based on relevance to a scenario.
 * This is a drop-in replacement for the Gemini-based implementation.
 *
 * @param tavilyHitsByBucket - A record where keys are STEEP bucket names and values are arrays of Tavily search hits.
 * @param scenarioText - The user-provided scenario text.
 * @param scorePromptTemplate - The template string (content of prompts/gemini-score.txt).
 * @param jobId - Optional job ID for logging.
 * @returns A Promise resolving to a scored hit response with flat array of hits.
 * @throws {Error} If the API call fails or the response cannot be parsed.
 */
export async function scoreEvidenceAzure(
  tavilyHitsByBucket: Record<string, TavilyHit[]>,
  scenarioText: string,
  scorePromptTemplate: string,
  jobId?: string
): Promise<AzureOpenAIScoreResponse> {
  const requestId = jobId || `azure-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  
  console.log('[Azure-GPT Score] Starting evidence scoring...');
  console.log('[Azure-GPT Score] Input details:', {
    bucketCount: Object.keys(tavilyHitsByBucket).length,
    scenarioTextLength: scenarioText.length,
    promptTemplateLength: scorePromptTemplate.length,
  });

  // Check required environment variables
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const apiKey = process.env.AZURE_OPENAI_KEY;
  const apiVersion = "2024-12-01-preview";
  const modelName = "o4-mini";
  const deployment = "o4-mini";


  if (!endpoint || !apiKey) {
    console.error('[Azure-GPT Score] Missing required environment variables: AZURE_OPENAI_ENDPOINT and/or AZURE_OPENAI_KEY');
    throw new Error('Configuration Error: Missing Azure OpenAI environment variables');
  }

  console.log(`[Azure-GPT Score] Using endpoint: ${endpoint}, model: ${modelName}, deployment: ${deployment}, api version: ${apiVersion}`);

  // Initialize Azure OpenAI client
  const client = ENABLE_LOGGING 
    ? await createAzureOpenAILogger(apiKey, endpoint, apiVersion, deployment, requestId)
    : new AzureOpenAI({
        apiKey,
        endpoint,
        apiVersion,
        deployment
      });
  
  console.log(`[Azure-GPT Score] Azure OpenAI client initialized ${ENABLE_LOGGING ? 'with logging' : ''}`);

  // Flatten all Tavily hits into a single array, assigning IDs
  const allHits: ScoredHit[] = [];
  let signalCounter = 1;
  
  for (const [_, hits] of Object.entries(tavilyHitsByBucket)) {
    if (hits && hits.length > 0) {
      // Assign ID to each hit
      const hitsWithIds = hits.map(hit => {
        const id = `sig${signalCounter++}`;
        return {
          id,
          ...hit
        } as ScoredHit;
      });
      allHits.push(...hitsWithIds);
    }
  }
  
  console.log(`[Azure-GPT Score] Flattened ${allHits.length} hits from ${Object.keys(tavilyHitsByBucket).length} buckets.`);

  // If no hits to process, return empty result
  if (allHits.length === 0) {
    console.log('[Azure-GPT Score] No hits to process, returning empty result.');
    return { hits: [] };
  }

  const tavilyResultsJsonString = JSON.stringify(allHits, null, 2);
  const userPrompt = "# SCENARIOS_JSON\n"+scenarioText+"\n\n\n\n# SIGNALS_JSON\n"+tavilyResultsJsonString

  try {
    console.log(`[Azure-GPT Score] Calling Azure OpenAI with all hits in a single request...`);
    
    // Call the Azure OpenAI API with JSON response format
    const response = await client.chat.completions.create({
      model: modelName,
      messages: [
        { role: "system", content: scorePromptTemplate },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" } // Request JSON format
    });

    // Extract the response text
    const rawResponseText = response.choices[0]?.message?.content?.trim();
    console.log(`[Azure-GPT Score] Received raw response text:`, 
      rawResponseText ? `${rawResponseText.substring(0, 100)}...` : 'No response');

    if (!rawResponseText) {
      throw new Error(`No text response received from Azure OpenAI.`);
    }

    try {
      // Parse the JSON response
      const parsedResponse = JSON.parse(rawResponseText);
      
      if (!parsedResponse || typeof parsedResponse !== 'object') {
        throw new Error(`Parsed response is not a valid object.`);
      }

      // Validate response has signals_scored array
      if (!Array.isArray(parsedResponse.signals_scored)) {
        console.error('[Azure-GPT Score] Missing or invalid signals_scored array in response:', parsedResponse);
        throw new Error(`Invalid response format: signals_scored is not an array or is missing`);
      }

      // Validate scenario_likelihoods if present
      if (parsedResponse.scenario_likelihoods && !Array.isArray(parsedResponse.scenario_likelihoods)) {
        console.error('[Azure-GPT Score] Invalid scenario_likelihoods format in response:', parsedResponse.scenario_likelihoods);
        throw new Error(`Invalid response format: scenario_likelihoods is not an array`);
      }

      console.log(`[Azure-GPT Score] Successfully parsed response. Total signals scored: ${parsedResponse.signals_scored?.length || 0}`);
      
      // Update allHits with the scoring information 
      for (const scoreInfo of parsedResponse.signals_scored) {
        const hitIndex = allHits.findIndex(hit => hit.id === scoreInfo.id);
        if (hitIndex >= 0) {
          // Merge only the weighted_score into the hit
          allHits[hitIndex] = {
            ...allHits[hitIndex],
            weighted_score: scoreInfo.weighted_score
          };
        }
      }

      console.log(`[Azure-GPT Score] Updated ${allHits.length} hits with scoring information`);
      
      // Filter to get the top 20 hits with most extreme weighted_score values (positive or negative)
      const sortedHits = [...allHits]
        // First ensure the hit has a weighted_score
        .filter(hit => hit.weighted_score !== undefined)
        // Sort by absolute value of weighted_score (descending)
        .sort((a, b) => {
          const absA = Math.abs(a.weighted_score || 0);
          const absB = Math.abs(b.weighted_score || 0);
          return absB - absA;
        })
        // Take only the top 30
        .slice(0, 30);
      
      console.log(`[Azure-GPT Score] Filtered to top ${sortedHits.length} hits with most extreme weighted scores`);
      
      // Return filtered hits with top extreme scores
      return {
        hits: sortedHits,
        scenario_likelihoods: parsedResponse.scenario_likelihoods
      };

    } catch (parseError) {
      // Handle JSON parsing errors
      console.error(`[Azure-GPT Score] Error parsing JSON response:`, parseError);
      console.error(`[Azure-GPT Score] Raw response that failed parsing (first 500 chars): ${rawResponseText.substring(0, 500)}`);
      throw new Error(`Failed to parse JSON response: ${parseError instanceof Error ? parseError.message : String(parseError)}`);
    }

  } catch (apiError) {
    // Handle API call errors
    console.error(`[Azure-GPT Score] API call failed:`, apiError);
    const message = apiError instanceof Error ? apiError.message : String(apiError);
    throw new Error(`Azure OpenAI API call failed: ${message}`);
  }
} 