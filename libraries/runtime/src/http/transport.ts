import { NextResponse, type NextRequest } from 'next/server';
import { decodePath, enforceSameOrigin, within } from '../routing/router';

/** Optional early transport checks; neither identity nor route access is decided here. */
export function guardTransport(request: NextRequest): Response {
  let path: string;
  try { path = decodePath(request.nextUrl.pathname); }
  catch { return new Response('Invalid path', { status: 400 }); }
  // API dispatch independently enforces its own transport rules.
  if (!within(path, '/api')) {
    try { enforceSameOrigin(request, request.nextUrl.origin); }
    catch { return new Response('Cross-origin mutations are not allowed.', { status: 403 }); }
  }
  return NextResponse.next();
}
