import Type from 'typebox';
import type { HttpApiRouting, ExternalApiContract } from '@voyzu/runtime/contracts/http-api';
const message = Type.Object({ message: Type.String() }, { additionalProperties: false });
const error = Type.Object({ code: Type.String(), message: Type.String() });
const responses = {
  '200': { description: 'Welcome message.', body: message },
  '400': { description: 'Invalid request.', body: error },
  '500': { description: 'Server error.', body: error },
};
const httpApiRouting = {
  access: 'authenticated',
  description: 'Welcome application HTTP API.',
  roots: { '/get-started': { description: 'Welcome endpoint.', routes: {
    'get-started.api.welcome': {
      method: 'GET', path: '/get-started/welcome/[name]',
      caption: 'Welcome a visitor',
      description: 'Returns a welcome message for the name in the URL.',
      request: { path: { name: { schema: Type.String({ minLength: 1, maxLength: 80 }) } } },
      responses, loadHandler: () => import('../modules/welcome/http.handlers.ts').then(module => module.welcome),
    },
  } } },
} satisfies HttpApiRouting;
export const externalApi = { httpApiRouting } satisfies ExternalApiContract;
