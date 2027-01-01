# Data validation

Validation is often used broadly, but an application has several distinct validation and operation-policy layers. Each layer answers a different question and is implemented in a different place.

The overall flow from an HTTP request is:

1. API surface
2. Request DTO
3. Request validation
4. Service prerequisites
5. Operation policy
6. Database integrity
7. Response DTO

A rule should be enforced at the earliest appropriate layer. Do not add an operation-policy blocker for an operation that should not exist in the API at all.

The request and response DTOs define the data exchanged across the API boundary. Authentication and authorization are enforced by the Runtime before request validation; they are separate from business operation policy.

## 1. API surface

### Question

**Is this operation available at all?**

### Implementation

The `internalApi` and `externalApi` contracts declare the available routes and HTTP methods. Each route specifies its path, access requirements and handler.

For example, a module providing fixed system data may expose only:

```text
GET   /api/lookup-records
GET   /api/lookup-records/{code}
PATCH /api/lookup-records/{code}
```

If creation and deletion are never supported, do not declare POST or DELETE routes. These are not operations that need to be rejected by business logic.

The Runtime matches the request to its route, authenticates the caller and enforces the route's access requirements before invoking the handler.

See [API](/guides/developing-an-application/api) and [Authentication and Authorization](/guides/authentication).

### Principle

> If an operation must never be performed, do not expose it through the API.

## 2. Request DTO

### Question

**Which properties may be supplied or changed through the operation?**

### Implementation

The API route's `request.body` TypeBox schema defines the request DTO (data transfer object). Generate schemas from the application's Simple CDL models where appropriate, or define application-specific TypeBox schemas.

In Widgets, the generated update schema allows the name, description, colour and price to be changed. The PATCH schema makes these properties optional:

```ts
export const updateSchema = UpdateSchema;
export const patchSchema = Type.Partial(updateSchema);

export type WidgetPatchRequestDto = Type.Static<typeof patchSchema>;
```

The identifier, business code and lifecycle status are not writable through this DTO. Activation and deactivation are separate operations.

Use `additionalProperties: false` where only declared properties may be supplied. TypeScript types alone do not enforce the writable surface of an HTTP request.

See [Data models](/guides/data-models) for generated read, create and update schemas.

### Principle

> The API method defines the broad operation. The request DTO defines which data changes are possible within that operation.

## 3. Request validation

### Question

**Is the supplied request correctly formed?**

### Implementation

Declare the expected path parameters, query parameters, body, content type and required cookies in the API route's `request` property.

For example, a widget patch route declares:

```ts
method: 'PATCH',
path: '/widgets/[code]',
request: {
  path: {
    code: { schema: codeSchema },
  },
  body: patchSchema,
},
```

The Runtime validates the path and query parameters, parses them into their declared types, and validates JSON request bodies against their TypeBox schemas. It also checks required cookies and the expected content type when a body schema is declared.

Malformed requests return HTTP `400` with the error code `INPUT_VALIDATION_ERROR` before the handler is invoked.

A request schema can enforce structural and value constraints, such as:

- Required properties and their types.
- String length, patterns and formats.
- Numeric ranges.
- Permitted enum values.
- Whether additional properties are allowed.

The handler receives the original HTTP request and the parsed path and query parameters in its context. It does not need to repeat this HTTP-level validation.

Services may also validate inputs against the same TypeBox schemas when they are callable independently of the API. Where additional input checks are necessary, they can throw `InputValidationError`. The Widgets application uses `widget.validator.ts` to reuse the request and response schemas.

This layer does not determine whether a record exists, whether its current state permits a change or whether a related record is compatible. Those checks require application data.

### Principle

> Validate the request object against its declared contract, not the business circumstances surrounding the request.

## 4. Service prerequisites

### Question

**Can the service assemble the minimum complete information required to assess and perform the operation?**

### Implementation

Typically implemented in the module's `server/lib/<entity>.service.ts`.

The service orchestrates the operation. Its responsibilities include:

- Resolving the relevant data scope and enforcing any additional record-level access requirements.
- Opening a transaction when required.
- Loading the current record and any related records or applicable definitions.
- Assembling the operation-policy input.
- Calling the operation policy.
- Performing the mutation, mapping the result and handling persistence errors.

For example, before deleting a widget, the service must establish that the widget exists and load its current lifecycle status. If the widget does not exist, the service rejects the request with `NotFoundError`.

A missing record is not an operation-policy blocker: the service cannot assemble the information needed for the policy to make a valid decision.

### Principle

> The service gathers and verifies the information required by the policy. The policy should not query for missing information itself.

## 5. Operation policy

### Question

**Given complete information, is this supported operation permitted under the current business circumstances?**

### Implementation

Typically implemented as pure functions in the module's `domain/operation-policy.ts`.

Each meaningful operation should have its own policy function, even if two operations currently have identical rules. Their rules may diverge later.

Policy functions:

- Receive the complete information required to make a decision.
- Perform no database access or mutation.
- Return the applicable business-rule blockers.

An empty blocker array means that the operation is permitted.

For example, Widgets allows deletion only when the widget is inactive:

```ts
export function Delete(current: WidgetOperationState): OperationBlocker[] {
  return current.status === 'INACTIVE'
    ? []
    : [{
        code: 'WIDGET_ACTIVE',
        message: `Widget ${current.code} must be inactive before deletion`,
      }];
}
```

The same pattern supports validating the resulting state of a widget when it is created or edited: an active widget must have a positive price.

Clients can use policy blockers to disable controls or explain why an operation is unavailable. The server must enforce the policy regardless of client behaviour. Widgets translates blockers into `BusinessRuleError`, producing HTTP `422` through its API error handling.

### Principle

> The policy evaluates business validity using complete inputs. It does not validate malformed requests, authorize callers or resolve missing records.

## 6. Database integrity

### Question

**Are structural invariants protected even if application logic fails or concurrent changes occur?**

### Implementation

Implemented in the application's database model and repository operations:

- NOT NULL, primary-key, unique, foreign-key and check constraints.
- Transactions, appropriate locking and isolation.
- Conditional updates and deletes.

Simple CDL describes many of these structural constraints and generates SQL. The application remains responsible for applying its database schema and migrations.

For example, Widgets loads and locks the affected records inside a transaction before checking deletion or lifecycle-transition policies and performing the mutation. Its database also protects uniqueness of the widget code.

Not every business rule belongs in the database, but structural integrity must not depend solely on client or service behaviour.

### Principle

> Application policy expresses business rules; the database protects fundamental data integrity.

## 7. Response DTO

### Question

**Does the data returned by the application conform to its declared response contract?**

### Implementation

The repository returns database rows; a mapper converts them into response DTOs. Declare the expected responses, keyed by HTTP status code, in the API contract.

For example:

```ts
responses: {
  '200': {
    description: 'Success',
    body: widgetSchema,
  },
  '404': {
    description: 'Widget not found',
  },
},
```

The Runtime validates responses returned by the HTTP handler, checking the declared status code, content type, required response cookies and JSON body schema where applicable.

An invalid response indicates an application defect or data-integrity problem, rather than invalid caller input. Possible causes include:

- Unexpected database data.
- An incomplete repository query or incorrect row-to-DTO mapping.
- A response schema that has drifted from the handler's result.

If an HTTP response fails Runtime validation:

- In development, the Runtime throws an error.
- In production, the Runtime logs the error and returns the original response.

Services may also validate mapped DTOs before returning them to their callers, particularly if used independently of HTTP. Such checks are application-owned: Widgets, for example, throws a `DatabaseError` when its mapped DTO is invalid. The Runtime's production logging behaviour applies to its own outgoing HTTP response validation, not to errors thrown earlier by application code.

### Principle

> Validate returned data against its response contract. A response mismatch is an application defect, not a caller validation error.

## Widgets example

Consider a request to delete a widget. The layers work together rather than duplicating one another.

| Layer | Deleting a widget |
| --- | --- |
| API surface | `DELETE /api/widgets/{code}` is available to authorized callers. |
| Request DTO | No request body is needed; the route identifies the widget by its code. |
| Request validation | The Runtime validates the code against the declared path schema. |
| Service prerequisites | Load and lock the widget; reject a missing record. |
| Operation policy | The widget must be inactive before deletion. |
| Database integrity | Delete within a transaction, respecting database constraints. |
| Response DTO | The handler returns the declared HTTP `204` response. |

Changing a widget's price illustrates a different distinction. The request schema determines whether the supplied price is a number or null. The service loads the current record; the operation policy determines whether the resulting widget can be active at that price. The database persists the change, the mapper returns the widget DTO, and the Runtime checks the declared HTTP response.

## More information

- [Data operations](/guides/data-operations)
- [Widgets API contract (GitHub)](https://github.com/chrisjameslennon/voyzu-applications/blob/main/applications/widgets/contracts/external-api.ts)
- [Widgets data contracts (GitHub)](https://github.com/chrisjameslennon/voyzu-applications/blob/main/applications/widgets/modules/widgets/widget.data-contracts.ts)
- [Widgets service (GitHub)](https://github.com/chrisjameslennon/voyzu-applications/blob/main/applications/widgets/modules/widgets/server/lib/widget.service.ts)
- [Widgets operation policy (GitHub)](https://github.com/chrisjameslennon/voyzu-applications/blob/main/applications/widgets/modules/widgets/domain/operation-policy.ts)
- [Runtime request and response validation (GitHub)](https://github.com/chrisjameslennon/voyzu-applications/blob/main/libraries/runtime/src/http/validation.ts)
