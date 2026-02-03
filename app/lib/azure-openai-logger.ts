import fs from 'fs/promises';
import path from 'path';
import { AzureOpenAI } from 'openai';

// Directory for storing logs
const LOGS_DIR = path.join(process.cwd(), 'logs');

/**
 * Wrapper around Azure OpenAI client that logs requests and responses
 * This is for debugging/testing and should be removed before production deployment
 */
export async function createAzureOpenAILogger(
  apiKey: string,
  endpoint: string,
  apiVersion: string,
  deployment: string,
  jobId: string,
): Promise<AzureOpenAI> {
  // Create logs directory if it doesn't exist
  try {
    await fs.mkdir(LOGS_DIR, { recursive: true });
  } catch (error) {
    console.error(`Error creating logs directory: ${error}`);
  }

  // Create a log file for this job
  const logFilePath = path.join(LOGS_DIR, `azure-openai-log-${jobId}.jsonl`);
  
  // Log the initialization
  await fs.appendFile(
    logFilePath, 
    JSON.stringify({
      timestamp: new Date().toISOString(),
      event: 'initialization',
      message: `Starting Azure OpenAI logging for job ${jobId}`,
      config: {
        endpoint,
        apiVersion,
        deployment,
        // Don't log the full API key, just a hint of it for debugging
        apiKey: apiKey ? `${apiKey.substring(0, 3)}...${apiKey.substring(apiKey.length - 3)}` : 'undefined',
      }
    }) + '\n'
  );
  
  // Create the original Azure OpenAI client
  const originalClient = new AzureOpenAI({
    apiKey,
    endpoint,
    apiVersion,
    deployment
  });
  
  // Create a proxy to intercept and log method calls
  const loggedClient = new Proxy(originalClient, {
    get(target, prop) {
      if (prop === 'chat' && target.chat) {
        return new Proxy(target.chat, {
          get(chatTarget, chatProp) {
            if (chatProp === 'completions' && chatTarget.completions) {
              return new Proxy(chatTarget.completions, {
                get(completionsTarget, completionsProp) {
                  if (completionsProp === 'create' && typeof completionsTarget.create === 'function') {
                    // Wrap the create method to add logging
                    return async function(params: any) {
                      const timestamp = new Date().toISOString();
                      
                      // Try to determine which part of the pipeline we're in
                      const stack = new Error().stack || '';
                      const callerInfo = stack.split('\n')[2] || '';
                      const functionMatch = callerInfo.match(/at\s+([^\s]+)\s+\(/);
                      const functionName = functionMatch ? functionMatch[1] : 'unknown';
                      
                      // For image data, truncate to avoid massive log files
                      const sanitizedParams = JSON.parse(JSON.stringify(params));
                      if (sanitizedParams?.messages) {
                        sanitizedParams.messages = sanitizedParams.messages.map((message: any) => {
                          if (message.content && Array.isArray(message.content)) {
                            message.content = message.content.map((contentItem: any) => {
                              if (contentItem.type === 'image_url' && contentItem.image_url?.url) {
                                const url = contentItem.image_url.url;
                                if (url.startsWith('data:') && url.length > 100) {
                                  return {
                                    ...contentItem,
                                    image_url: {
                                      ...contentItem.image_url,
                                      url: `[base64 data truncated, length: ${url.length}]`
                                    }
                                  };
                                }
                              }
                              return contentItem;
                            });
                          }
                          return message;
                        });
                      }
                      
                      // Log the request
                      const logEntry = {
                        timestamp,
                        direction: 'request',
                        functionName,
                        config: {
                          endpoint,
                          apiVersion,
                          deployment
                        },
                        request: sanitizedParams
                      };
                      
                      await fs.appendFile(
                        logFilePath, 
                        JSON.stringify(logEntry) + '\n'
                      );
                      
                      // Call the original method
                      try {
                        const response = await completionsTarget.create.apply(completionsTarget, [params]);
                        
                        // Log the response
                        const responseLogEntry = {
                          timestamp: new Date().toISOString(),
                          direction: 'response',
                          functionName,
                          response: response
                        };
                        
                        await fs.appendFile(
                          logFilePath, 
                          JSON.stringify(responseLogEntry) + '\n'
                        );
                        
                        return response;
                      } catch (error) {
                        // Log errors too
                        const errorLogEntry = {
                          timestamp: new Date().toISOString(),
                          direction: 'error',
                          functionName,
                          error: error instanceof Error ? 
                            { message: error.message, name: error.name, stack: error.stack } : 
                            String(error)
                        };
                        
                        await fs.appendFile(
                          logFilePath, 
                          JSON.stringify(errorLogEntry) + '\n'
                        );
                        
                        throw error; // Re-throw to maintain original behavior
                      }
                    };
                  }
                  
                  // Return the original property for anything else
                  return Reflect.get(completionsTarget, completionsProp);
                }
              });
            }
            
            // Return the original property for anything else
            return Reflect.get(chatTarget, chatProp);
          }
        });
      }
      
      // Return the original property for anything else
      return Reflect.get(target, prop);
    }
  });
  
  return loggedClient as AzureOpenAI;
} 