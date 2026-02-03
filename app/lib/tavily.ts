import type { TavilyClient } from '@tavily/core';
// Import the function itself to use typeof for its signature
import { getDomainWhitelist } from './steep-domains';
import type { STEEP_DOMAIN_FILTERS, SteepDomainKey } from '../domainFilters'; // Import SteepDomainKey type

// Note: API Key check and client instantiation are removed.
// This responsibility is moved to the caller, promoting better testability and configuration management.

export type TavilyHit = {
  url: string;
  content: string;
  title: string;
};

/**
 * Performs a search using the Tavily API, filtered by a specific STEEP domain, using injected dependencies.
 * (:ComponentRole: Utility/API Client) (:ArchitecturalPattern: Dependency Injection)
 * @param query The search query string.
 * @param steepDomain The STEEP category to filter domains by.
 * @param client An instance of TavilyClient.
 * @param getDomainWhitelistFn A function matching the signature of getDomainWhitelist.
 * @param n The maximum number of results to return (default: 8).
 * @returns A promise that resolves to an array of Tavily search hits.
 * @throws Error if the API call fails.
 */
export async function tavilySearch(
  query: string,
  steepDomain: SteepDomainKey, // Use the explicit SteepDomainKey type
  client: TavilyClient,
  getDomainWhitelistFn: typeof getDomainWhitelist, // Use typeof to get the function signature type
  n = 5
): Promise<TavilyHit[]> {
  try {
    // Use the injected client object
    const res = await client.search(query, {
      max_results: n,
      search_depth: 'advanced',
      chunksPerSource: 3,          // up to 1 500 chars/hit
      include_domains: getDomainWhitelistFn(steepDomain), // Use the injected function
    });

    // Basic check for response structure before mapping (Mitigating potential :CompatibilityIssue)
    if (!res || !Array.isArray(res.results)) {
        console.error("Invalid response structure received from Tavily API:", res);
        throw new Error('Invalid response structure received from Tavily API.');
    }

    // Map results to TavilyHit type
    return res.results.map((r) => ({
      url: r.url,
      title: r.title,
      content: r.content
    }));
  } catch (error) {
    // Basic error handling for potential :NetworkError or API issues
    console.error("Error during Tavily search:", error);
    // Re-throw to allow upstream handling
    throw new Error(`Tavily search failed for query "${query}": ${error instanceof Error ? error.message : String(error)}`);
  }
}