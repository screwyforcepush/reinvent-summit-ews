#!/usr/bin/env node

/**
 * This script re-enables logging for development/testing:
 * 1. Setting ENABLE_LOGGING flags to true in Azure OpenAI implementation files
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const AZURE_OPENAI_FILE = path.join(ROOT_DIR, 'app/lib/azure-openai.ts');
const AZURE_OPENAI_SCORE_FILE = path.join(ROOT_DIR, 'app/lib/azure-openai-score.ts');
const AZURE_OPENAI_QUERY_GEN_FILE = path.join(ROOT_DIR, 'app/lib/azure-openai-query-gen.ts');
const AZURE_OPENAI_REPORT_FILE = path.join(ROOT_DIR, 'app/lib/azure-openai-report.ts');

console.log('Re-enabling logging for development/testing...');

// Update logging flags in all source files
const updateLoggingFlag = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      // Replace the logging flag
      content = content.replace(
        /const ENABLE_LOGGING = .*?;/g,
        `const ENABLE_LOGGING = true; // Enabled for development/testing`
      );
      
      fs.writeFileSync(filePath, content);
      console.log(`Logging enabled in ${path.basename(filePath)}.`);
      return true;
    }
    return false;
  } catch (error) {
    console.error(`Error updating ${path.basename(filePath)}:`, error);
    return false;
  }
};

console.log('Setting ENABLE_LOGGING flags to true in Azure OpenAI implementation files...');
const filesToUpdate = [
  AZURE_OPENAI_FILE,
  AZURE_OPENAI_SCORE_FILE, 
  AZURE_OPENAI_QUERY_GEN_FILE,
  AZURE_OPENAI_REPORT_FILE
];

let updatedCount = 0;
for (const file of filesToUpdate) {
  if (updateLoggingFlag(file)) {
    updatedCount++;
  }
}

console.log(`Updated ENABLE_LOGGING in ${updatedCount} files.`);
console.log('\nDone! Logging is now enabled in all Azure OpenAI implementation files.'); 