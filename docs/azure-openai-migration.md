# Azure OpenAI Migration Guide

This document provides information about migrating the application from Google Vertex AI Gemini to Azure OpenAI services.

## Overview

We've implemented a migration path to transition from Google Vertex AI Gemini models to Azure OpenAI's GPT-4.1 vision models. This migration allows the application to use Azure OpenAI's powerful vision capabilities for processing worksheet images.

## Implementation

The implementation includes:

1. A new file `app/lib/azure-openai.ts` with the `processMultipleWorksheetImagesAzure` function
2. Updated `processJob` in `app/lib/job-processor.ts` to conditionally use the Azure implementation
3. A logging system in `app/lib/azure-openai-logger.ts` for debugging that mirrors the Gemini logger

This separation of concerns keeps the original Gemini implementation clean while allowing for a gradual migration to Azure OpenAI.

## Environment Variables

The following environment variables need to be configured:

- `USE_AZURE_OPENAI` - Set to 'true' to enable Azure OpenAI (default: false)
- `AZURE_OPENAI_ENDPOINT` - Azure OpenAI endpoint (required when USE_AZURE_OPENAI is true)
- `AZURE_OPENAI_KEY` - Azure OpenAI API key (required when USE_AZURE_OPENAI is true)
- `AZURE_OPENAI_API_VER` - Azure OpenAI API version (default: '2024-04-01-preview')
- `AZURE_OPENAI_MODEL` - Azure OpenAI model name (default: 'gpt-4.1')
- `AZURE_OPENAI_DEPLOYMENT` - Azure OpenAI deployment name (default: same as model name)

## Deployment Checklist

1. Create/update a `gpt-4.1` deployment in your Azure OpenAI resource (vision-enabled)
2. Add the required environment variables to your deployment environment
3. Install required dependencies:
   ```bash
   npm install openai --save
   ```
4. Before deploying to production, disable logging:
   ```bash
   node scripts/remove-logs.js
   ```
5. Deploy the updated application

## Debug Logging System

During development and testing, the implementation includes a logging system that captures:

- Request payloads (with truncated image data to keep logs manageable)
- Response payloads
- Error details
- Timestamps and call stacks to help with debugging

The logs are stored in JSONL format in the `logs` directory as follows:
- `azure-openai-log-{jobId}.jsonl` - Azure OpenAI logs
- `gemini-log-{jobId}.jsonl` - Existing Gemini logs

To disable logging for production:
1. Set `ENABLE_LOGGING = false` in azure-openai.ts
2. Or run the provided `scripts/remove-logs.js` script which:
   - Removes all log files
   - Updates the ENABLE_LOGGING flag
   - Helps identify any remaining logger imports

### Technical Details

The Azure OpenAI implementation uses the official OpenAI SDK with Azure integration:

```typescript
import { AzureOpenAI } from "openai";

const client = new AzureOpenAI({
  apiKey,
  endpoint,
  apiVersion,
  deployment
});

const response = await client.chat.completions.create({
  model: modelName,
  messages: [
    { role: "system", content: "You are a helpful assistant..." },
    { role: "user", content: [{ type: "text", text: "..." }, { type: "image_url", image_url: { url: "data:..." } }] }
  ],
  max_tokens: 4096,
  temperature: 0.2,
  top_p: 1,
});
```

### Key Differences

The Azure OpenAI implementation differs from the Gemini implementation in a few key ways:

1. Authentication is handled through Azure-specific configuration in the OpenAI SDK
2. The API format for sending images is different but compatible:
   - Gemini: `inlineData` with `data` and `mimeType`
   - Azure: `image_url` with a `data:` URI format
3. Response parsing follows the OpenAI Chat Completions API structure

### Technical Advantages

- Azure OpenAI GPT-4.1 can handle up to 10 images per request
- Improved text extraction quality in certain scenarios
- More flexibility in deployment options
- Integration with Azure's security features

## Gradual Rollout Strategy

To minimize risk, we've implemented a feature-flag approach:

1. Set `USE_AZURE_OPENAI=false` to continue using Gemini (default)
2. Test with `USE_AZURE_OPENAI=true` in staging environments
3. Gradually roll out to production by increasing the percentage of requests routed to Azure

## Fallback Strategy

The code maintains the existing Gemini implementation. If any issues are encountered with Azure OpenAI, you can:

1. Set `USE_AZURE_OPENAI=false` to immediately revert to Gemini
2. Or, unset/remove the Azure-specific environment variables

## Monitoring Considerations

When monitoring the application:

1. Check logs for `[Azure-GPT]` prefix for Azure-specific log entries
2. Compare processing times between Gemini and Azure implementations
3. Monitor error rates for both implementations
4. Pay attention to endpoint configuration issues (the most common source of 404 errors)

## Future Improvements

Potential future improvements include:

1. Implement a similar migration for the single-image processing function
2. Add more robust error handling and fallback mechanisms
3. Optimize request parameters for Azure OpenAI models
4. Consider A/B testing to compare result quality

## References

- [Azure OpenAI Service models](https://learn.microsoft.com/en-us/azure/ai-services/openai/concepts/models)
- [Azure OpenAI Vision capabilities](https://learn.microsoft.com/en-us/azure/ai-services/openai/how-to/gpt-with-vision)
- [Azure OpenAI API Reference](https://learn.microsoft.com/en-us/azure/ai-services/openai/reference)
- [Official OpenAI Node.js SDK](https://github.com/openai/openai-node) 