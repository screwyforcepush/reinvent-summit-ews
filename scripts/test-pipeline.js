#!/usr/bin/env node

/**
 * Test script for the Early Warning System pipeline
 * This script sends test images to the pipeline API and logs the events
 * 
 * Usage: 
 *   NODE_ENV=development node scripts/test-pipeline.js [image1] [image2] ...
 *   
 * Examples:
 *   NODE_ENV=development node scripts/test-pipeline.js ./test-images/testimg1.JPG ./test-images/testimg2.JPG
 *   API_URL=https://your-deployment.vercel.app/api/process node scripts/test-pipeline.js ./test-images/testimg1.JPG
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import fetch from 'node-fetch';
import { v4 as uuidv4 } from 'uuid';
import EventSource from 'eventsource';

// Get current file directory with ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const TEST_IMAGES_DIR = path.join(__dirname, '../test-images');
const API_URL = process.env.API_URL || 'http://localhost:3000/api/process';
const TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes timeout

// Parse command line arguments for image files
const imageArgs = process.argv.slice(2);

// Load test images from arguments or use defaults
let imageFiles = [];
if (imageArgs.length > 0) {
  imageFiles = imageArgs;
  console.log(`Using specified images: ${imageArgs.join(', ')}`);
} else {
  // Use default test images
  imageFiles = [
    path.join(TEST_IMAGES_DIR, 'testimg1.JPG'),
    path.join(TEST_IMAGES_DIR, 'testimg2.JPG')
  ];
  console.log(`No images specified, using default test images: ${imageFiles.join(', ')}`);
}

// Process all images in a single request
async function processImages(imagePaths) {
  console.log(`\n=== Processing ${imagePaths.length} images ===\n`);
  
  // Generate a unique job ID
  const jobId = uuidv4();
  console.log(`Job ID: ${jobId}`);
  
  // Read and convert all images to base64
  const images = [];
  let totalSize = 0;
  
  for (const imagePath of imagePaths) {
    try {
      const imageBuffer = fs.readFileSync(imagePath);
      const imageBase64 = imageBuffer.toString('base64');
      const size = (imageBuffer.length / 1024).toFixed(2);
      totalSize += parseFloat(size);
      
      console.log(`Image ${path.basename(imagePath)}: ${size} KB`);
      
      images.push({
        base64Data: `data:image/jpeg;base64,${imageBase64}`,
        mimeType: 'image/jpeg' // Assume JPEG, could be improved to determine from file
      });
    } catch (err) {
      console.error(`Error reading image file ${imagePath}:`, err.message);
      process.exit(1);
    }
  }
  
  console.log(`Total image size: ${totalSize.toFixed(2)} KB`);
  
  // Send the images to the pipeline API
  try {
    console.log(`Sending request to ${API_URL}...`);
    
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jobId,
        images
      })
    });
    
    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API request failed: ${response.status} - ${error}`);
    }
    
    const data = await response.json();
    console.log('API Response:', data);
    
    // Connect to SSE endpoint to stream events
    console.log('\nConnecting to event stream...');
    
    const eventSource = new EventSource(`${API_URL}?jobId=${jobId}`);
    let eventCount = 0;
    
    // Set timeout
    const timeout = setTimeout(() => {
      console.error('Processing timed out after 15 minutes');
      eventSource.close();
      process.exit(1);
    }, TIMEOUT_MS);
    
    // Handle events
    eventSource.onmessage = (event) => {
      eventCount++;
      try {
        const eventData = JSON.parse(event.data);
        console.log(`\nEvent #${eventCount}: ${eventData.stage}`);
        console.log(JSON.stringify(eventData, null, 2));
        
        // Check for completion
        if (eventData.stage === 'done' || eventData.stage === 'error') {
          console.log(`\n=== Job ${jobId} ${eventData.stage === 'done' ? 'completed successfully' : 'failed'} ===`);
          
          if (eventData.pdfUrl) {
            console.log(`PDF URL: ${eventData.pdfUrl}`);
          }
          
          clearTimeout(timeout);
          eventSource.close();
        }
      } catch (err) {
        console.error('Error parsing event:', err);
      }
    };
    
    // Handle errors
    eventSource.onerror = (err) => {
      console.error('EventSource error:', err);
      clearTimeout(timeout);
      eventSource.close();
    };
    
    // Log that we're waiting
    console.log('Waiting for events (press Ctrl+C to abort)...');
    
  } catch (err) {
    console.error('Error:', err.message);
  }
}

// Start processing with all images
processImages(imageFiles).catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
}); 