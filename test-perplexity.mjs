// test-perplexity.mjs

// Import the function to test. Note the .js extension for runtime compatibility
// as the source is TypeScript (.ts) but Node.js executes JavaScript.
// :TechnologyVersion: Node.js Module System (ESM)
import { conductResearch } from './api/_lib/perplexity.ts';

// Hardcoded input data (:TestData) derived from previous Gemini output.
// This represents the text extracted from a worksheet by another AI (Gemini).
const geminiOutput = `Okay, here is an extraction of the key scenarios, signals, and uncertainties from the provided handwritten worksheet:\n\n**I. Core Uncertainties (Driving the Scenarios)**\n\n1.  Consumer Adoption Rate: Will consumers embrace autonomous vehicles (AVs) *eagerly* or *slowly/cautiously*? (Uncertainty 2 vs. Uncertainty 4)\n2.  Platform Strategy/Dominance: Will users primarily interact with AVs via *existing ride-hailing platforms* (like Uber/Lyft) integrating AV technology, OR will a dedicated AV provider (like *Waymo*) achieve platform dominance through *exclusive tech/access, acquisitions, or direct user relationships*? (Uncertainty 1 vs. Uncertainty 3)\n\n**II. Scenarios (Based on the intersection of Core Uncertainties)**\n\n1.  Scenario 1:** Eager consumer adoption + Integration with existing ride-hailing platforms.\n    *   *Characteristics:* High AV usage via familiar apps.\n2.  **Scenario 2:** Eager consumer adoption + Waymo (or similar) platform dominance.\n    *   *Characteristics:* Waymo potentially acquires competitors, has exclusive access; general acceptance of AVs; potential partnership disputes.\n3.  **Scenario 3:** Slow/cautious consumer adoption + Integration with existing ride-hailing platforms.\n    *   *Characteristics:* Incumbent ride-hailing companies potentially emerge victorious; high entry costs; unpredictable vehicle performance; AV focus shifts to delivery or premium segments.\n4.  **Scenario 4:** Slow/cautious consumer adoption + Waymo (or similar) platform dominance.\n    *   *Characteristics:* Partnership disputes; fractured ride-sharing market; high cost of autonomy; AVs used mainly for niche services or premium segments.\n\n**III. Signals & Leading Indicators**\n\n*   **Partnerships & Strategy:**\n    *   User/Waymo partnership expansions.\n    *   Waymo partnering with specific Auto OEMs (e.g., Hyundai/Jaguar).\n    *   Waymo website content (e.g., adding instructional mobility info).\n    *   Alphabet's bids / Waymo dominance getting press coverage.\n    *   Uber's strategic moves (e.g., opposing Uber Freight - *potentially indicating focus*).\n    *   Talent movements between key players (Alphabet, Waymo, Tech).\n*   **Consumer Behavior & Sentiment:**\n    *   Consumers starting to buy AVs directly.\n    *   Social sentiment regarding autonomous vehicles.\n    *   Purchasing patterns specifically for self-driving cars.\n    *   Rise/fall in overall Electric Vehicle (EV) purchases (as a related market indicator).\n*   **Market & External Factors:**\n    *   Climate narratives influencing transportation choices.\n\n**IV. Other Uncertainties / Factors on Radar (STEEP)**\n\n*   Social sentiment on autonomous vehicles.\n*   Purchasing patterns of self-driving cars.\n*   Talent moves to/from Alphabet & Waymo & tech.\n*   Climate narratives.\n*   Rise/fall in overall EV purchases.\n*   *(Implicitly from Scenarios)*: Vehicle cost, reliability/predictability, safety perception, regulatory landscape, infrastructure readiness.`;

// Async IIFE (Immediately Invoked Function Expression) to allow top-level await.
// :ArchitecturalPattern: IIFE for async execution at top level.
(async () => {
  console.log('Starting Perplexity test script (:TestClient)...');

  // Optional: Check if the required environment variable (:EnvironmentVariable) is set.
  // The conductResearch function itself will throw a specific :ConfigurationIssue error if it's missing,
  // but this provides an earlier warning to the user running the script.
  if (!process.env.PERPLEXITY_API_KEY) {
      console.warn("\nWarning: PERPLEXITY_API_KEY environment variable not set. The API call inside conductResearch will fail due to :ConfigurationIssue.");
  }

  try {
    console.log('\nCalling conductResearch (:UtilityModule) with hardcoded Gemini output...');
    // Call the function under test (:UnitTesting / :ComponentTesting) targeting the :ExternalServiceIntegration
    const result = await conductResearch(geminiOutput);

    // Log the successful result (:FeedbackLoop)
    console.log("\nPerplexity Research Results:");
    // The function is expected to return { content: string, citations: any[] }
    console.log(JSON.stringify(result, null, 2));

  } catch (error) {
    // Log any errors encountered during the API call (:ErrorHandling)
    // This could be a :ConfigurationIssue, :ExternalServiceError, or other processing error.
    console.error("\nPerplexity Research Failed:");
    // Log the full error object to capture details like the specific error message
    // thrown by conductResearch.
    console.error(error);
  } finally {
    console.log('\nPerplexity test script finished.');
  }
})();
