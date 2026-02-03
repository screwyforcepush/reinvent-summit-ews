# Early Warning System (EWS) Implementation Plan - Lean MVP

## 1. Current Implementation Analysis

Based on our detailed code review, the Early Warning System (EWS) has several key components partially implemented but not yet fully integrated or production-ready. Here's our current state assessment:

### 1.1 What's Working

- **Server-Side OCR**: The Gemini 2.5 API integration for worksheet image processing is implemented
- **Multiple Image Processing**: Gemini 2.5 Pro implementation now handles multiple images in a single API call
- **STEEP Domain Filtering**: Domain whitelist configuration exists for each STEEP category
- **UI Components**: Basic UI components exist, including form submission and status display
- **Event Streaming**: Server-Sent Events (SSE) architecture for real-time updates
- **PDF Generation**: Basic PDF generation capability using pdf-lib
- **Multiple Image Support**: Form component accepts and processes multiple images as an array
- **Test Images**: Two worksheet images (testimg1.JPG, testimg2.JPG) are available in the `test-images` directory

### 1.2 Critical Gaps

- **Pipeline Disconnect**: Two separate API endpoints exist: `/api/process-worksheet` (accepts multiple images) and `/api/process` (SSE endpoint, accepts only single image)
- **Incomplete Pipeline**: The full pipeline (OCR → Research → Scoring → Report → PDF) exists in code but isn't fully operational
- **UI Visualization**: The `PipelineTimeline` component is implemented but not used in the main UI
- **Testing**: No automated testing for pipeline functionality

## 2. Lean MVP Implementation Plan

### Phase 1: Core Pipeline Functionality

#### 1.1 API Endpoint Unification

1. **Unify Form Submission with Pipeline**:
   - Refactor `EWSampleSubmitForm` to send images to `/api/process` instead of `/api/process-worksheet`
   - Update the `/api/process` endpoint to leverage the existing multiple image processing functionality
   - Modify `processJob()` function to use the `processMultipleWorksheetImages` function instead of single image processing

2. **Complete the Pipeline Implementation**:
   - Ensure all stages (OCR, research, scoring, report generation, PDF) work end-to-end
   - Implement the minimum error handling required for production
   - Use the existing in-memory `jobCache` for job state tracking (simpler than adding Redis)

#### 1.2 Testing Script Integration

1. **Update Testing Script**:
   - Update the `scripts/test-pipeline.js` script to utilize the multiple image processing capability
   - Modify the script to use the test images from the `test-images` directory
   - Add clear logging of each pipeline stage for debugging

2. **Run Tests and Debug**:
   - Test the full pipeline with both test images (testimg1.JPG and testimg2.JPG) individually
   - Test the full pipeline with both images together as a multi-page worksheet
   - Fix any issues in the pipeline implementation
   - Ensure processing completes within the target time frame (< 5 minutes)

### Phase 2: UI Enhancement

1. **Integrate Timeline UI**:
   - Replace raw JSON logs with the existing `PipelineTimeline` component
   - Add proper styling and visual indicators for pipeline stages
   - Implement auto-scrolling to keep latest events visible

2. **Add Error Recovery**:
   - Implement basic error handling in the UI
   - Add retry capability for failed jobs
   - Ensure proper error messaging to users

3. **Add Timeout Protection**:
   - Implement timeout guards to prevent Vercel 14-minute function timeout
   - Add appropriate error messages for timeout scenarios

### Phase 3: Testing & Finalization

1. **Final Testing**:
   - Test complete flow with the sample worksheet images in `test-images`
   - Test multiple image processing scenarios with varying numbers of images
   - Verify processing times meet requirements
   - Test error handling and edge cases

2. **Documentation**:
   - Document testing script usage
   - Add implementation notes for future development
   - Create basic user guide for the system


## 4. Test Script Usage

The test script (`scripts/test-pipeline.js`) allows rapid testing of the pipeline without using the UI:

```bash

# Run the test script with the test images
NODE_ENV=development node scripts/test-pipeline.js ./test-images/testimg1.JPG ./test-images/testimg2.JPG

# Test against a specific API URL
API_URL=https://your-deployment-url.vercel.app/api/process node scripts/test-pipeline.js ./test-images/testimg1.JPG ./test-images/testimg2.JPG
```

### Multiple Image Testing

Now that the multiple image processing capability has been implemented, the script can be used to:
1. Process both pages of the worksheet (testimg1.JPG and testimg2.JPG) in a single request
2. Test sending multiple images in a single request to verify multiple image handling
3. Compare results between single-image and multi-image processing

This enables rapid iteration and debugging of the pipeline without relying on the full UI.

## 5. Test Images

The repository includes a `test-images` directory with two images that make up a single worksheet:

- **testimg1.JPG** (2.9MB): First page of the sample worksheet
- **testimg2.JPG** (2.6MB): Second page of the sample worksheet

These images should be used for testing the Gemini 2.5 Pro multiple image processing capability to ensure the system can correctly process multi-page worksheets.



