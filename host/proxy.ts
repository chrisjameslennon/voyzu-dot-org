import { guardTransport } from '@voyzu/runtime/http/transport';

export const proxy = guardTransport;
export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
