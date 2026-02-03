// domainFilters.ts

/* ---------- SOCIAL ---------- */
export const SOCIAL_DOMAINS: string[] = [
  "pewresearch.org",
  "gallup.com",
  "nielseniq.com",
  "gwi.com",                 // GlobalWebIndex
  "reddit.com",              // Reddit Trends
  "tiktok.com",              // TikTok Creative Center
  "un.org",                  // UN Population Division
  "statista.com",
  "meta.com",                // Meta Insights
  "edelman.com"              // Edelman Trust Barometer
];

/* ---------- TECHNOLOGICAL ---------- */
export const TECH_DOMAINS: string[] = [
  "arxiv.org",
  "wipo.int",                // WIPO PatentScope
  "technologyreview.com",    // MIT Tech Review
  "gartner.com",
  "cbinsights.com",
  "spectrum.ieee.org",       // IEEE Spectrum
  "crunchbase.com",
  "github.com",              // GitHub Trending
  "techcrunch.com",
  "ces.tech"                 // CES lists
];

/* ---------- ECONOMIC ---------- */
export const ECON_DOMAINS: string[] = [
  "fred.stlouisfed.org",     // Federal Reserve (FRED)
  "bls.gov",                 // Bureau of Labor Statistics
  "imf.org",
  "oecd.org",
  "worldbank.org",
  "deloitte.com",            // Deloitte CFO Signals
  "spglobal.com",            // S&P Global
  "mckinsey.com",            // McKinsey Global Institute
  "bloomberg.com",
  "sec.gov"                  // SEC (EDGAR filings)
];

/* ---------- ENVIRONMENTAL ---------- */
export const ENV_DOMAINS: string[] = [
  "ourworldindata.org",
  "cdp.net",
  "climateactiontracker.org",
  "reuters.com",             // Reuters Climate Watch
  "epa.gov",
  "bloomberg.com",           // Bloomberg Green
  "ipcc.ch",
  "iea.org",
  "noaa.gov",
  "nature.com"
];

/* ---------- POLITICAL ---------- */
export const POL_DOMAINS: string[] = [
  "govtrack.us",
  "reginfo.gov",
  "whitehouse.gov",
  "europa.eu",               // EU policy sources
  "brookings.edu",
  "politicopro.com",
  "cbo.gov",                 // Congressional Budget Office
  "policyarchive.org",
  "un.org",                  // UN General Assembly
  "crsreports.congress.gov"  // Congressional Research Service
];

/* ---------- ALL-UP MAP ---------- */
// Define the type for the keys explicitly
export type SteepDomainKey = 'social' | 'technological' | 'economic' | 'environmental' | 'political';

// Define the type for the map using Record utility type
export const STEEP_DOMAIN_FILTERS: Record<SteepDomainKey, string[]> = {
  social:        SOCIAL_DOMAINS,
  technological: TECH_DOMAINS,
  economic:      ECON_DOMAINS,
  environmental: ENV_DOMAINS,
  political:     POL_DOMAINS
};