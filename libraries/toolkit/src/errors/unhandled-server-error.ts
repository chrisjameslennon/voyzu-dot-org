/** Retains the complete server error report without depending on a web framework. */
export class UnhandledServerError<Request extends object = object, Context extends object = object> extends Error {
  constructor(
    error: unknown,
    public readonly request: Request,
    public readonly context: Context,
  ) {
    super(error instanceof Error ? error.message : String(error), { cause: error });
    this.name = 'UnhandledServerError';
  }
}
