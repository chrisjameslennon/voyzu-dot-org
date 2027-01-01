import { NextResponse, type NextRequest } from 'next/server';
import type { HttpApiHandlerContext } from '@voyzu/runtime/contracts/http-api';
export async function welcome(_request: NextRequest, context: HttpApiHandlerContext<{ name: string }>) {
  const { name } = context.pathParams;
  return NextResponse.json({ message: 'Welcome to Voyzu, ' + name + '!' });
}
