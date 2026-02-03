import { readFile } from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

// Constants
const API_ENDPOINT = 'http://localhost:3000/api/process-worksheet';
// Using the specified hardcoded prompt
const PROMPT = "Extract the key scenarios, signals, and uncertainties described in this handwritten worksheet. Format the output clearly.";

/**
 * Determines the MIME type based on the file extension.
 * @param {string} filePath - The path to the file.
 * @returns {string|null} The MIME type string or null if unsupported.
 */
function getMimeType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    switch (ext) {
        case '.png':
            return 'image/png';
        case '.jpg':
        case '.jpeg':
            return 'image/jpeg';
        // Add other supported types here if needed
        default:
            console.warn(`Warning: Unsupported file extension "${ext}" for file ${filePath}. Attempting without specific MIME type.`);
            return null; // API might handle it, or fail.
    }
}

/**
 * Processes a single image file path.
 * Reads the file, determines MIME type, and converts to Base64.
 * @param {string} imagePathArg - The relative or absolute path argument for the image.
 * @returns {Promise<{base64Data: string, mimeType: string|null}>}
 */
async function processImageFile(imagePathArg) {
    const imagePath = path.resolve(imagePathArg);
    console.log(`Processing image file: ${imagePath}`);

    // Optional: Check if the path seems to be within the expected directory
    const relativePath = path.relative(process.cwd(), imagePath);
    if (!relativePath.startsWith('test-images')) {
        console.warn(`Warning: Image path "${relativePath}" does not appear to be inside the ./test-images/ directory. Proceeding anyway.`);
    }

    // 2. File Reading (:IOOperation) & 4. Base64 Conversion (:DataTransformation)
    const imageBuffer = await readFile(imagePath);
    const base64Data = imageBuffer.toString('base64');

    // 3. MIME Type (:CompatibilityIssue check)
    const mimeType = getMimeType(imagePath);
     if (mimeType) {
         console.log(`  Determined MIME type: ${mimeType}`);
     } else {
         console.log(`  Could not determine specific MIME type for ${path.basename(imagePath)}. Sending null.`);
     }

    return { base64Data, mimeType };
}


/**
 * Main function to run the test pipeline.
 */
async function runTest() {
    // 1. Argument Parsing (:InputProcessing & :InputValidation) - Handle multiple paths
    const imagePathArgs = process.argv.slice(2); // Get all arguments after script name
    if (imagePathArgs.length === 0) {
        console.error('Error: Missing image file path argument(s).');
        console.error('Usage: node test-pipeline.mjs <path/to/image1> [path/to/image2] ...');
        process.exit(1); // :InputValidationError
    }
    console.log(`Received ${imagePathArgs.length} image path(s) to process.`);

    try {
        // Process all image files concurrently (:Concurrency)
        console.log('\nProcessing images...');
        const processedImages = await Promise.all(imagePathArgs.map(processImageFile));
        console.log('Finished processing images.');

        // 5. Payload Construction (:DataStructure) - Use the new 'images' array format
        const submissionId = crypto.randomUUID(); // :IdentifierGeneration
        const payload = {
            submissionId,
            prompt: PROMPT,
            images: processedImages // Array of { base64Data, mimeType }
        };

        // 6. API Call (:NetworkOperation, :IntegrationTesting)
        console.log(`\nCalling API endpoint: ${API_ENDPOINT}`);
        console.log(`Using submissionId: ${submissionId}`);
        // console.log(`Payload sample: `, JSON.stringify({...payload, images: payload.images.map(img => ({...img, base64Data: img.base64Data.substring(0, 50) + '...'}))}, null, 2)); // Log sample payload

        const response = await fetch(API_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        // 7. Output
        console.log(`\nAPI Response Status: ${response.status} ${response.statusText}`);
        let responseBody;
        try {
            responseBody = await response.json(); // Assume JSON response
            console.log('API Response Body:');
            console.log(JSON.stringify(responseBody, null, 2)); // Pretty print JSON
        } catch (jsonError) {
            console.error('Error parsing JSON response body:', jsonError);
            // Try to read as text if JSON parsing fails
            try {
                const textBody = await response.text();
                console.log('API Response Body (Text):');
                console.log(textBody);
            } catch (textError) {
                console.error('Error reading response body as text:', textError);
            }
        }

        if (!response.ok) {
            console.error(`\nAPI call failed with status ${response.status}.`);
            // process.exit(1); // Optionally exit if API call fails
        }

    } catch (error) {
        console.error('\nError during test execution:'); // :ErrorHandling
        if (error.code === 'ENOENT') {
            // Note: Promise.all might only report the first error.
            // A more robust solution might use Promise.allSettled to report all file errors.
            console.error(`  File not found error occurred during processing. Check paths: ${imagePathArgs.join(', ')}`); // Specific :IOError
            console.error(`  Original error message: ${error.message}`);
        } else if (error instanceof TypeError && error.message.includes('fetch failed')) {
             console.error(`  Network error calling API: ${error.message}. Is the server running at ${API_ENDPOINT}?`); // Specific :NetworkError
        } else {
            console.error(`  ${error.name}: ${error.message}`); // General error
            // console.error(error.stack); // Uncomment for more details if needed
        }
        process.exit(1);
    }
}

// Execute the main function
runTest();