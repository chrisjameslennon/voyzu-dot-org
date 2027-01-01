import test from 'node:test';
import assert from 'node:assert/strict';
import { errorResponse } from '../src/http/index.ts';
import { InputValidationError, UnauthorizedError, ForbiddenError, NotFoundError, ConflictError, BusinessRuleError, DatabaseError } from '../src/errors/index.ts';

for (const [ErrorClass, status, code] of [
  [InputValidationError, 400, 'INPUT_VALIDATION_ERROR'],
  [UnauthorizedError, 401, 'UNAUTHORIZED'],
  [ForbiddenError, 403, 'FORBIDDEN'],
  [NotFoundError, 404, 'ENTITY_NOT_FOUND'],
  [ConflictError, 409, 'CONFLICT'],
  [BusinessRuleError, 422, 'BUSINESS_RULE'],
]) {
  test(ErrorClass.name, async () => {
    const response = errorResponse(new ErrorClass('Example message'));
    assert.equal(response.status, status);
    assert.deepEqual(await response.json(), { code, message: 'Example message' });
  });
}
test('Unexpected errors do not disclose internal details', async () => {
  for (const error of [new DatabaseError('private database details'), new Error('private details'), 'private details']) {
    const response = errorResponse(error);
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { code: 'INTERNAL_SERVER_ERROR', message: 'An unexpected server error occurred.' });
  }
});
