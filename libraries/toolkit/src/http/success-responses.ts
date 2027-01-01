
export function ok<T>(data: T): Response {
  return Response.json(data, { status: 200 });
}

export function created<T>(data: T): Response {
  return Response.json(data, { status: 201 });
}

export function noContent(): Response {
  return new Response(null, { status: 204 });
}
