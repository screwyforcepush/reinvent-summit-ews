import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// This middleware helps with CORS and other headers
export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // Add CORS headers for API routes
  if (request.nextUrl.pathname.startsWith('/api/')) {
    response.headers.set('Access-Control-Allow-Credentials', 'true');
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    response.headers.set('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');
    
    // Log content length for /api/process requests
    if (request.nextUrl.pathname === '/api/process' && request.method === 'POST') {
      const contentLength = request.headers.get('content-length');
      console.log(`[${new Date().toISOString()}] [middleware] /api/process request content length: ${contentLength} bytes`);
    }
  }
  
  return response;
}

// Config matcher for applying middleware
export const config = {
  matcher: ['/api/:path*']
}; 