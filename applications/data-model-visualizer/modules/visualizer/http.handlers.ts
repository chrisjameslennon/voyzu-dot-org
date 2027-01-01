import { connectFolder } from './connection.service';

export async function connect(request: Request) {
  try {
    const { folder } = await request.json();
    return Response.json(await connectFolder(folder));
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'Unable to change the connection.' }, { status: 422 });
  }
}
