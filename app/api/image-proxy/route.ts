import { NextRequest, NextResponse } from 'next/server';

/**
 * Image proxy API to fetch and serve images to Azure OpenAI
 * This allows us to proxy images that might be behind access controls
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const imageUrl = url.searchParams.get('url');
  
  if (!imageUrl) {
    return NextResponse.json(
      { error: 'Missing required parameter: url' },
      { status: 400 }
    );
  }
  
  try {
    console.log(`[${new Date().toISOString()}] [Image-Proxy] Fetching image from: ${imageUrl}`);
    const imageResponse = await fetch(imageUrl);
    
    if (!imageResponse.ok) {
      console.error(`[${new Date().toISOString()}] [Image-Proxy] Failed to fetch image: ${imageResponse.status}`);
      return NextResponse.json(
        { error: `Failed to fetch image: ${imageResponse.status}` },
        { status: imageResponse.status }
      );
    }
    
    // Get the content type and the image data
    const contentType = imageResponse.headers.get('content-type') || 'image/jpeg';
    const imageArrayBuffer = await imageResponse.arrayBuffer();
    
    // Return the image with the original content type
    console.log(`[${new Date().toISOString()}] [Image-Proxy] Successfully proxied image, size: ${imageArrayBuffer.byteLength} bytes`);
    return new Response(imageArrayBuffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600',
      }
    });
    
  } catch (error) {
    console.error(`[${new Date().toISOString()}] [Image-Proxy] Error proxying image:`, error);
    return NextResponse.json(
      { error: `Error proxying image: ${error instanceof Error ? error.message : String(error)}` },
      { status: 500 }
    );
  }
} 