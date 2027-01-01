import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { generatedFilesRoot } from './generated-docs';
export async function getOpenApi() {
  return new NextResponse(await readFile(path.join(generatedFilesRoot(), 'openapi.json'), 'utf8'), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' } });
}
