# Valize Early Warning System

A strategic foresight platform that transforms handwritten workshop scenario worksheets into comprehensive, research-backed intelligence reports. Built for the Reinvention Summit.

## What It Does

The Early Warning System processes photographs of strategy workshop worksheets and generates professional PDF reports containing:

- **Scenario analysis** extracted from handwritten notes
- **STEEP domain research** (Social, Technological, Economic, Environmental, Political) from curated authoritative sources
- **Evidence scoring** with credibility, momentum, and directional indicators
- **Scenario likelihood assessments** based on gathered signals
- **Strategic recommendations** for each scenario

The entire pipeline runs in under 90 seconds with real-time progress streaming to the browser.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              USER BROWSER                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│  Upload Images ──► Supabase Storage                                         │
│        │                                                                     │
│        ▼                                                                     │
│  POST /api/process ──► Returns jobId immediately                            │
│        │                                                                     │
│        ▼                                                                     │
│  usePipeline Hook ◄─── SSE Stream ◄─── Backend Pipeline                     │
│        │                                                                     │
│        ▼                                                                     │
│  Real-time Progress UI ──► Download PDF                                     │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                           BACKEND PIPELINE                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────────────────┐   │
│  │   OCR    │───►│  Parse   │───►│  Query   │───►│   STEEP Research     │   │
│  │ GPT-4V   │    │Worksheet │    │   Gen    │    │   (Tavily API)       │   │
│  └──────────┘    └──────────┘    └──────────┘    │                      │   │
│                                                   │  ┌─────┐ ┌─────┐    │   │
│                                                   │  │ S   │ │ T   │    │   │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐    │  ├─────┤ ├─────┤    │   │
│  │  Upload  │◄───│   PDF    │◄───│  Report  │◄───│  │ E   │ │ E   │    │   │
│  │ Supabase │    │   Gen    │    │Narrative │    │  ├─────┤ ├─────┤    │   │
│  └──────────┘    └──────────┘    └──────────┘    │  │ P   │ │Score│    │   │
│       │                               ▲          │  └─────┘ └─────┘    │   │
│       ▼                               │          └──────────────────────┘   │
│   Public URL ◄────────────────────────┘                                     │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Pipeline Stages

### Stage 1: OCR Processing
- **Input:** Worksheet photo(s)
- **Technology:** Azure OpenAI GPT-4 Vision
- **Output:** Extracted text containing scenarios, uncertainties, indicators

### Stage 2: Worksheet Parsing
- **Input:** Raw OCR text
- **Output:** Structured `WorksheetData` object with:
  - Uncertainty matrix (2x2)
  - Four scenarios with headlines and descriptions
  - Leading indicators with timeframes
  - Three-layer radar (competitors, adjacent players, signals)

### Stage 3: Search Query Generation
- **Input:** Parsed worksheet data
- **Technology:** Azure OpenAI
- **Output:** 2-4 targeted search queries per STEEP domain

### Stage 4: STEEP Domain Research
- **Input:** Generated queries
- **Technology:** Tavily Search API
- **Process:** All 5 STEEP buckets searched in parallel
- **Domain Filtering:** Each bucket queries only curated, authoritative sources:

| Domain | Example Sources |
|--------|-----------------|
| Social | Pew Research, Gallup, UN Population Division |
| Technological | ArXiv, Gartner, IEEE, MIT Tech Review |
| Economic | FRED, IMF, OECD, McKinsey, Bloomberg |
| Environmental | IPCC, IEA, Our World in Data, Nature |
| Political | Congress.gov, White House, Brookings, EU |

### Stage 5: Evidence Scoring
- **Input:** Research results + user scenario
- **Technology:** Azure OpenAI (o4-mini)
- **Scoring Dimensions:**
  - **Strength (1-10):** Source credibility and data quality
  - **Direction (-5 to +5):** Push toward or away from scenario
  - **Momentum (1-5):** Rate of change intensity
  - **Corroboration (1-3):** Independent source support
  - **Time Horizon (1-3):** Near/Mid/Long term weighting
- **Output:** Weighted scores + scenario likelihood percentages

### Stage 6: Report Generation
- **Input:** Scored evidence + scenario likelihoods
- **Technology:** Azure OpenAI (GPT-4.1)
- **Output:** 6-page markdown narrative with:
  - Executive summary with heat map and watch list
  - Deep dive per scenario (outlook, key signals, strategic moves)
  - Source appendix

### Stage 7: PDF Generation
- **Input:** Markdown narrative
- **Technology:** pdf-lib
- **Output:** Branded PDF with Valize logo, page numbers, professional formatting

### Stage 8: Storage & Delivery
- **Storage:** Supabase Storage (`reports` bucket)
- **Output:** Public download URL

## Real-Time Streaming

The system uses Server-Sent Events (SSE) to stream progress updates to the browser:

```typescript
// Event structure
{
  timestamp: string;    // ISO 8601
  stage: string;        // Pipeline stage name
  message: string;      // Human-readable status
  data?: {              // Optional metadata
    pdfUrl?: string;
    worksheetData?: WorksheetData;
    // ... stage-specific data
  }
}
```

**Features:**
- Automatic reconnection with exponential backoff
- Heartbeat every 25 seconds to maintain connection
- Event ID tracking for resumption after disconnect
- 800-second max runtime (Vercel optimized)

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 14 (App Router) |
| UI | React 18, Tailwind CSS, shadcn/ui, Radix UI |
| State | React Query, React Hook Form |
| AI (Vision) | Azure OpenAI GPT-4V |
| AI (Text) | Azure OpenAI GPT-4.1, o4-mini |
| Search | Tavily API |
| Database | Supabase (PostgreSQL) |
| Storage | Supabase Storage |
| PDF | pdf-lib, markdown-it |
| Streaming | Server-Sent Events |

## Project Structure

```
app/
├── api/
│   ├── process/           # Main pipeline endpoint (POST: start, GET: SSE stream)
│   └── image-proxy/       # Proxy for signed URLs
├── lib/
│   ├── job-processor.ts   # Pipeline orchestration
│   ├── azure-openai.ts    # OCR processing
│   ├── azure-openai-query-gen.ts
│   ├── azure-openai-score.ts
│   ├── azure-openai-report.ts
│   ├── tavily.ts          # Search integration
│   ├── pdf-generator.ts   # Report generation
│   ├── sse-manager.ts     # Event streaming
│   └── worksheet-parser.ts
├── hooks/
│   └── usePipeline.ts     # Frontend SSE hook
├── components/
│   ├── EWSampleSubmitForm.tsx
│   ├── WorksheetDataDisplay.tsx
│   └── LoadingProgressBar.tsx
├── pages/
│   ├── Index.tsx          # Landing page
│   └── EarlyWarningSubmit.tsx  # Dashboard
└── integrations/
    └── supabase/          # Database client
```

## Getting Started

### Prerequisites

- Node.js 18+
- Supabase account (database + storage)
- Azure OpenAI access (GPT-4V, GPT-4.1, o4-mini deployments)
- Tavily API key

### Installation

```bash
git clone <repo-url>
cd early-warning-system
npm install
cp .env.example .env
# Configure environment variables
npm run dev
```

### Environment Variables

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Azure OpenAI
USE_AZURE_OPENAI=true
AZURE_OPENAI_ENDPOINT=https://your-resource.cognitiveservices.azure.com/
AZURE_OPENAI_KEY=your-key
AZURE_OPENAI_API_VER=2024-04-01-preview
AZURE_OPENAI_MODEL=gpt-4.1
AZURE_OPENAI_DEPLOYMENT=gpt-4.1

# Tavily
TAVILY_API_KEY=your-tavily-key
```

### Testing the Pipeline

```bash
# Test with sample images
node test-pipeline.mjs ./test-images/testimg1.JPG ./test-images/testimg2.JPG
```

## Supabase Setup

### Required Storage Buckets

1. `submission-files` - User uploaded worksheet images
2. `reports` - Generated PDF reports (public access)

### Database Tables

The system uses these tables for survey responses:
- `early_warning_submissions`
- `seeing_around_corners_responses`
- `keynote_survey_responses`

## Deployment

Deploy to Vercel:

```bash
vercel
```

**Important Vercel Settings:**
- Function max duration: 800 seconds (configured in `vercel.json`)
- Environment variables must be set in project settings

## Performance

| Stage | Typical Duration |
|-------|------------------|
| OCR | 3-5s |
| Parse | <100ms |
| Query Generation | 2-3s |
| STEEP Research | 15-30s |
| Scoring | 5-10s |
| Report Generation | 5-10s |
| PDF Generation | 1-2s |
| Upload | 2-5s |
| **Total** | **40-90s** |

## License

Proprietary - Valize LLC
