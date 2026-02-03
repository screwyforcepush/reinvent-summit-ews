/**
 * Verify Azure OpenAI Logging
 * 
 * This script checks that all Azure OpenAI API calls are being properly logged
 * as part of the migration verification process.
 * 
 * Usage: node scripts/verify-azure-logging.js [jobId]
 */

const fs = require('fs').promises;
const path = require('path');

// Configurable parameters
const LOGS_DIR = path.join(process.cwd(), 'logs');
const JOB_ID = process.argv[2] || 'recent'; // Optional job ID argument

async function main() {
  console.log('Verifying Azure OpenAI logging for request/response pairs...');
  
  try {
    // Make sure logs directory exists
    try {
      await fs.access(LOGS_DIR);
    } catch (error) {
      console.error(`Error: Logs directory not found at ${LOGS_DIR}`);
      console.error('No Azure OpenAI logs have been generated yet.');
      process.exit(1);
    }
    
    // Get log files
    const files = await fs.readdir(LOGS_DIR);
    const azureLogs = files.filter(file => file.startsWith('azure-openai-log-') && file.endsWith('.jsonl'));
    
    if (azureLogs.length === 0) {
      console.error('No Azure OpenAI log files found.');
      console.error('Have you run the application with USE_AZURE_OPENAI=true?');
      process.exit(1);
    }
    
    // Determine which log file to check
    let logFile;
    if (JOB_ID === 'recent') {
      // Sort by modification time (most recent first)
      const fileStats = await Promise.all(
        azureLogs.map(async (file) => {
          const stats = await fs.stat(path.join(LOGS_DIR, file));
          return { file, mtime: stats.mtime };
        })
      );
      fileStats.sort((a, b) => b.mtime - a.mtime);
      logFile = fileStats[0].file;
      console.log(`Using most recent log file: ${logFile}`);
    } else {
      // Use the specified job ID
      logFile = `azure-openai-log-${JOB_ID}.jsonl`;
      if (!azureLogs.includes(logFile)) {
        console.error(`Log file for job ID ${JOB_ID} not found.`);
        console.error(`Available log files: ${azureLogs.join(', ')}`);
        process.exit(1);
      }
      console.log(`Using specified log file: ${logFile}`);
    }
    
    // Read and analyze the log file
    const logPath = path.join(LOGS_DIR, logFile);
    const content = await fs.readFile(logPath, 'utf-8');
    const lines = content.trim().split('\n').filter(Boolean);
    
    if (lines.length === 0) {
      console.error(`Log file ${logFile} is empty.`);
      process.exit(1);
    }
    
    console.log(`Found ${lines.length} log entries to analyze.`);
    
    // Parse each line as JSON
    const entries = lines.map(line => JSON.parse(line));
    
    // Count different types of entries
    const initCount = entries.filter(e => e.event === 'initialization').length;
    const requestCount = entries.filter(e => e.direction === 'request').length;
    const responseCount = entries.filter(e => e.direction === 'response').length;
    const errorCount = entries.filter(e => e.direction === 'error').length;
    
    console.log('Log entries breakdown:');
    console.log(`- Initialization: ${initCount}`);
    console.log(`- Requests: ${requestCount}`);
    console.log(`- Responses: ${responseCount}`);
    console.log(`- Errors: ${errorCount}`);
    
    // Check for request/response pairs
    if (requestCount !== responseCount + errorCount) {
      console.error('WARNING: Mismatch between requests and responses + errors');
      console.error('Some requests may not have responses or error logs.');
    } else {
      console.log('✅ All requests have corresponding responses or error logs.');
    }
    
    // Check which components are using logging
    const functionCalls = new Map();
    entries.filter(e => e.functionName).forEach(entry => {
      const fn = entry.functionName;
      functionCalls.set(fn, (functionCalls.get(fn) || 0) + 1);
    });
    
    console.log('\nComponents using Azure OpenAI:');
    functionCalls.forEach((count, functionName) => {
      console.log(`- ${functionName}: ${count} log entries`);
    });
    
    // Verify specific components we expect to be logging
    const requiredComponents = [
      'processWorksheetImageAzure',
      'scoreEvidenceAzure', 
      'buildReportAzure',
      'generateSearchQueriesAzure'
    ];
    
    const missingComponents = requiredComponents.filter(comp => 
      !Array.from(functionCalls.keys()).some(fn => fn.includes(comp))
    );
    
    if (missingComponents.length > 0) {
      console.warn('\nWARNING: Some expected components are not logging API calls:');
      missingComponents.forEach(comp => console.warn(`- ${comp}`));
      console.warn('This may indicate these components were not used in this job,');
      console.warn('or they are not properly logging their API calls.');
    } else {
      console.log('\n✅ All expected components are logging their API calls.');
    }
    
    console.log('\nVerification complete!');
  } catch (error) {
    console.error('Error during verification:', error);
    process.exit(1);
  }
}

main(); 