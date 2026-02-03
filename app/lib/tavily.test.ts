// Use bun:test imports
import { describe, it, expect, jest, beforeEach } from 'bun:test';
import type { TavilyClient, TavilySearchResponse } from '@tavily/core';
import { tavilySearch, type TavilyHit } from './tavily'; // Import module under test
import type { STEEP_DOMAIN_FILTERS } from '../domainFilters';
import { getDomainWhitelist } from './steep-domains'; // Import the original function for typeof

// Define Jest mocks
const mockSearch = jest.fn();
const mockGetDomainWhitelist = jest.fn<typeof getDomainWhitelist>(); // Type the mock

// Create a mock client implementing the necessary parts of TavilyClient
// Create a mock client implementing the full TavilyClient interface
const mockClient: TavilyClient = {
  search: mockSearch,
  // Add dummy implementations for other methods required by TavilyClient
  searchQNA: jest.fn().mockResolvedValue({ answer: 'Mock QNA answer', results: [] }),
  searchContext: jest.fn().mockResolvedValue({ context: 'Mock context', results: [] }),
  extract: jest.fn().mockResolvedValue({}), // Adjust return type if needed
  crawl: jest.fn().mockResolvedValue({}),   // Adjust return type if needed
  map: jest.fn().mockResolvedValue({}),     // Adjust return type if needed
};

// Reset mocks before each test
beforeEach(() => {
  jest.clearAllMocks(); // Use jest.clearAllMocks
  // Set default return value for the whitelist mock
  mockGetDomainWhitelist.mockReturnValue(['example.com', 'sample.org']);
});

describe('tavilySearch', () => {
  const testQuery = 'test query';
  const testSteepDomain: keyof typeof STEEP_DOMAIN_FILTERS = 'Technological';
  // Define a mock response matching TavilySearchResponse structure
  // (Ensure all required fields are present based on the actual type)
  const mockApiResponse = {
    query: testQuery,
    responseTime: 0.5,
    images: [],
    results: [
      { url: 'http://example.com/1', title: 'Title 1', content: 'Content 1', score: 0.9, publishedDate: '2024-01-01T12:00:00Z' },
      { url: 'http://sample.org/2', title: 'Title 2', content: 'Content 2', score: 0.8, publishedDate: '2024-01-02T12:00:00Z' },
    ],
  } as TavilySearchResponse; // Cast to ensure type compatibility

  const expectedMappedHits: TavilyHit[] = [
    { url: 'http://example.com/1', title: 'Title 1', content: 'Content 1' },
    { url: 'http://sample.org/2', title: 'Title 2', content: 'Content 2' },
  ];
  const expectedWhitelist = ['example.com', 'sample.org'];

  it('should call getDomainWhitelist and tavily.search with correct parameters and map results', async () => {
    mockSearch.mockResolvedValue(mockApiResponse);

    // Pass mock dependencies into the function call
    const result = await tavilySearch(
      testQuery,
      testSteepDomain,
      mockClient, // Pass mock client
      mockGetDomainWhitelist // Pass mock function
    );

    // Assert: Check calls using the direct mock variables
    expect(mockGetDomainWhitelist).toHaveBeenCalledTimes(1);
    expect(mockGetDomainWhitelist).toHaveBeenCalledWith(testSteepDomain); // Assertion 1

    expect(mockSearch).toHaveBeenCalledTimes(1);
    expect(mockSearch).toHaveBeenCalledWith(testQuery, {
      max_results: 8, // Default n
      search_depth: 'advanced',
      include_domains: expectedWhitelist,
    }); // Assertion 2

    // Assert: Check result mapping
    expect(result).toEqual(expectedMappedHits); // Assertion 3
  });

  it('should respect the n parameter for max_results', async () => {
    const specificN = 5;
    mockSearch.mockResolvedValue(mockApiResponse); // Response content doesn't matter here

    // Pass mock dependencies and specific 'n'
    await tavilySearch(
      testQuery,
      testSteepDomain,
      mockClient,
      mockGetDomainWhitelist,
      specificN // Pass specific n
    );

    expect(mockSearch).toHaveBeenCalledTimes(1);
    expect(mockSearch).toHaveBeenCalledWith(testQuery, expect.objectContaining({
      max_results: specificN, // Check if n is passed correctly
    })); // Assertion 1
  });

  it('should throw an error if tavily.search fails', async () => {
    const apiError = new Error('Tavily API Error');
    mockSearch.mockRejectedValue(apiError);

    // Pass mock dependencies
    await expect(tavilySearch(
      testQuery,
      testSteepDomain,
      mockClient,
      mockGetDomainWhitelist
    )).rejects.toThrow(`Tavily search failed for query "${testQuery}": ${apiError.message}`); // Assertion 1
  });

  it('should correctly map fields from Tavily response to TavilyHit', async () => {
    mockSearch.mockResolvedValue(mockApiResponse);

    // Pass mock dependencies
    const result = await tavilySearch(
      testQuery,
      testSteepDomain,
      mockClient,
      mockGetDomainWhitelist
    );

    // Assert: Deep equality check covers mapping
    expect(result).toEqual(expectedMappedHits); // Assertion 1
    expect(result[0].url).toBe(mockApiResponse.results[0].url); // Assertion 2 (Example)
    expect(result[0].content).toBe(mockApiResponse.results[0].content); // Assertion 3 (Example)
  });
it('should throw an error if the API response structure is invalid', async () => {
    // Simulate an invalid response (missing results array)
    const invalidApiResponse = {
      query: testQuery,
      responseTime: 0.4,
      images: [],
      // results: undefined // Missing results
    } as any; // Use 'any' to bypass strict type checking for the invalid structure

    mockSearch.mockResolvedValue(invalidApiResponse);

    // Pass mock dependencies
    await expect(tavilySearch(
      testQuery,
      testSteepDomain,
      mockClient,
      mockGetDomainWhitelist
    )).rejects.toThrow('Invalid response structure received from Tavily API.'); // Assertion 1

    // Check that search was still called
    expect(mockSearch).toHaveBeenCalledTimes(1); // Assertion 2
  });

  // Note: Testing the environment variable check is now outside the scope of this function,
  // as client creation (which uses the key) is handled by the caller.
});