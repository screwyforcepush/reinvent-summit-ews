#!/usr/bin/env node

/**
 * This script helps prepare the application for production deployment by:
 * 1. Removing all log files from the logs directory
 * 2. Setting ENABLE_LOGGING flags to false in Azure OpenAI and Gemini implementation files
 */

import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { fileURLToPath } from 'url';

// Paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const LOGS_DIR = path.join(ROOT_DIR, 'logs');
const AZURE_OPENAI_FILE = path.join(ROOT_DIR, 'app/lib/azure-openai.ts');
const AZURE_OPENAI_SCORE_FILE = path.join(ROOT_DIR, 'app/lib/azure-openai-score.ts');
const AZURE_OPENAI_QUERY_GEN_FILE = path.join(ROOT_DIR, 'app/lib/azure-openai-query-gen.ts');
const AZURE_OPENAI_REPORT_FILE = path.join(ROOT_DIR, 'app/lib/azure-openai-report.ts');

console.log('Preparing application for production deployment...');

// 1. Remove log files
try {
  if (fs.existsSync(LOGS_DIR)) {
    console.log(`Removing log files from ${LOGS_DIR}...`);
    const files = fs.readdirSync(LOGS_DIR);
    
    let removedCount = 0;
    for (const file of files) {
      if (file.endsWith('.jsonl') || file.endsWith('.log') || file.endsWith('.json')) {
        fs.unlinkSync(path.join(LOGS_DIR, file));
        removedCount++;
      }
    }
    
    console.log(`Removed ${removedCount} log files.`);
  } else {
    console.log('No logs directory found, skipping cleanup.');
  }
} catch (error) {
  console.error('Error removing log files:', error);
}

// 2. Update logging flags in all source files
const updateLoggingFlag = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      // Replace the logging flag
      content = content.replace(
        /const ENABLE_LOGGING = .*?;/g,
        `const ENABLE_LOGGING = false; // Disabled for production`
      );
      
      fs.writeFileSync(filePath, content);
      console.log(`Logging disabled in ${path.basename(filePath)}.`);
      return true;
    }
    return false;
  } catch (error) {
    console.error(`Error updating ${path.basename(filePath)}:`, error);
    return false;
  }
};

console.log('Setting ENABLE_LOGGING flags to false in Azure OpenAI implementation files...');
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

// 3. Find all remaining logger imports and suggest manual removal
try {
  console.log('\nChecking for remaining logger imports...');
  
  exec(`grep -r "import.*Logger" --include="*.ts" ${ROOT_DIR}/app`, (error, stdout, stderr) => {
    if (error && error.code !== 1) {
      console.error('Error searching for logger imports:', error);
      return;
    }
    
    if (stdout) {
      console.log('\nThe following files still contain logger imports:');
      console.log(stdout);
      console.log('Consider removing these imports before production deployment.');
    } else {
      console.log('No remaining logger imports found.');
    }
    
    console.log('\nDone! Application is ready for production deployment.');
  });
} catch (error) {
  console.error('Error checking for logger imports:', error);
} 