# UI Reference library

Shared TSX reference pages, live component demos and their CSS modules. The index provides relative paths, titles and navigation groups; `pages.ts` lazily loads the pages by name.

Website and UI Reference are independent consumers. They each own route registration, access, navigation and surrounding layout. Shared pages receive the consumer's reference root for internal reference links. This library has no Voyzu application contract, npm package or lifecycle hooks.
