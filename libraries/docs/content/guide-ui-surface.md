# UI Surface

## Voyzu UI Slots

![Voyzu UI Slots: logo, top navigation, developer menu, help, settings, user menu, left navigation header and menu items, and application page](./public-assets/docs/voyzu-ui-slots.webp)

## Example

```ts
import type { VoyzuApplicationDefinition } from '@voyzu/runtime/contracts/application';

export default {
  uiSurface: {
    navigation: {
      topNav: [
        {
          label: 'Products',
          routeId: 'gadgets.products',
          order: 10,
          roots: ['/products'],

          leftNavHeader: loadWorkspaceSwitcher,

          leftNavMenuItems: [
            {
              label: 'All products',
              icon: 'inventory_2',
              routeId: 'gadgets.products',
            },
            {
              label: 'Categories',
              routeId: 'gadgets.categories',
            },
            {
              label: 'Reports',
              items: [
                {
                  label: 'Stock report',
                  routeId: 'gadgets.stockReport',
                },
              ],
            },
          ],
        },
      ],

      developerNav: [
        {
          label: 'Gadgets Tools',
          routeId: 'gadgets.tools',
        },
      ],

      settings: [
        {
          label: 'Gadgets Settings',
          leftNavMenuItems: [
            {
              label: 'Currencies',
              routeId: 'gadgets.currencies',
            },
          ],
        },
      ],
    },
  },
} satisfies VoyzuApplicationDefinition;
```

The UI Surface contract allows Voyzu applications to contribute to a shared user interface. Applications declare their navigation requirements, and UI Surface brings these together to provide a consistent user experience across the project.

## Contributing to slots

### `topNav`

Contributes one or more entries to the top navigation bar. Each entry can have an associated left navigation menu.

#### `label` <span data-doc-scope="required">Required</span>

The text displayed in the top navigation bar.

#### `routeId` <span data-doc-scope="required">Required</span>

The identifier of the page to navigate to when the user selects the top navigation entry.

#### `order`

Determines the position of the entry relative to other top navigation entries, including those contributed by other applications. Lower values appear first. Entries without an order appear after entries with a specified order.

#### `roots`

The page roots associated with this navigation entry.

By default, UI Surface uses the page root of the specified `routeId`. Specify additional roots if pages under multiple roots belong to the same navigation entry.

```ts
roots: ['/products', '/inventory/reports'],
```

This ensures that the appropriate top and left navigation is displayed when a user navigates directly to a page within these roots.

#### `leftNavHeader`

A function that returns a React component to display above the left navigation menu, for example a workspace or organisation switcher.

```ts
leftNavHeader: loadWorkspaceSwitcher,
```

Alternatively, provide the function inline:

```ts
leftNavHeader: () =>
  import('./components/WorkspaceSwitcher')
    .then(m => m.WorkspaceSwitcher),
```

The component receives a `presentation` property indicating whether the left navigation is `expanded`, `collapsed` or `mobile`.

#### `leftNavMenuItems`

The menu items displayed in the left navigation when this top navigation entry is active.

```ts
leftNavMenuItems: [
  {
    label: 'All products',
    icon: 'inventory_2',
    routeId: 'gadgets.products',
  },
  {
    label: 'Categories',
    routeId: 'gadgets.categories',
  },
],
```

**Menu item properties**

| Property | Description |
| --- | --- |
| `label` | The menu item's display text. Required. |
| `routeId` | The identifier of the destination page. |
| `icon` | A Material Symbols icon name. |
| `path` | A URL within an application-owned page root, as an alternative to `routeId`. |
| `exactMatch` | Only highlight the item when its destination matches the current URL exactly. |
| `children` | An array of nested menu items displayed beneath a collapsible parent item. |

**Grouping menu items**

Menu items can be organised under group headings.

```ts
leftNavMenuItems: [
  {
    label: 'Products',
    routeId: 'gadgets.products',
  },
  {
    label: 'Reports',
    items: [
      {
        label: 'Stock report',
        routeId: 'gadgets.stockReport',
      },
      {
        label: 'Sales report',
        routeId: 'gadgets.salesReport',
      },
    ],
  },
],
```

**Nested menu items**

```ts
{
  label: 'Administration',
  children: [
    {
      label: 'Categories',
      routeId: 'gadgets.categories',
    },
    {
      label: 'Suppliers',
      routeId: 'gadgets.suppliers',
    },
  ],
},
```

### `developerNav`

Contributes entries to the developer menu, represented by the code icon (`<>`) in the top navigation bar.

```ts
developerNav: [
  {
    label: 'Gadgets Tools',
    routeId: 'gadgets.tools',
  },
],
```

Supports the same properties as `topNav`, including `leftNavMenuItems` and `leftNavHeader`.

### `settings`

Contributes entries to the project's shared Settings area.

```ts
settings: [
  {
    label: 'Gadgets Settings',
    leftNavMenuItems: [
      {
        label: 'Currencies',
        routeId: 'gadgets.currencies',
      },
    ],
  },
],
```

Unlike `topNav` and `developerNav`, settings contributions are merged into a single left navigation menu rather than creating separate primary navigation entries.

Supports `label`, `order`, `routeId` and `leftNavMenuItems`. A `routeId` is optional.

The Settings control is only displayed when the user has access to at least one settings menu item.

### Help

The Help control is populated through the **page routing contract**, rather than the UI Surface contract.

An application can specify application-wide help settings and override them for individual pages.

```ts
pageRouting: {
  help: {
    baseUrl: 'https://docs.example.com',
    defaultCaption: 'Gadgets help',
    defaultPath: '/gadgets',
  },
  // ...
},
```

See [Page routing](/guides/developing-an-application/page-routing).

### User

The user menu displays the identity of the authenticated user and provides standard user-related actions.

The project's authenticating application supplies the user's identity through the authentication contract.

See [Authentication and Authorization](/guides/authentication).

### Brand

The brand is the logo displayed in the top-left corner of the application.

The logo is configured at project level, not contributed by individual applications. See [Styling](/guides/developing-an-application/styling).

### Navigation visibility

UI Surface uses the access rules defined in the page routing contract to determine which navigation entries are visible to the current user.

Contributing a menu item does not grant access to its destination page.

See [Authentication and Authorization](/guides/authentication).

## Overriding slots

A Voyzu project can designate an application as its UI Surface provider in `voyzu.project.json`.

```json
{
  "uiSurfaceProvider": "@voyzu/ui-surface-voyzu"
}
```

Only the designated provider can override shared UI Surface slots.

When a navigation slot is overridden, applications cannot contribute navigation entries to that slot. Attempting to do so results in a composition error. An override replaces the entire slot, not an individual navigation entry. The replacement is responsible for its own navigation experience, including any associated left navigation.

All overrides are optional. Slots that are not overridden retain their standard Voyzu behaviour.

### `topNav`

Replace the entire top navigation menu with a React component.

```ts
uiSurface: {
  overrides: {
    topNav: loadTopNavigation,
  },
},
```

The replacement component is responsible for rendering navigation and determining its destinations.

### `developerNav`

Replace the entire developer menu.

```ts
uiSurface: {
  overrides: {
    developerNav: loadDeveloperMenu,
  },
},
```

### `settings`

Replace the entire Settings control.

```ts
uiSurface: {
  overrides: {
    settings: loadSettingsControl,
  },
},
```

The replacement component is responsible for its presentation, visibility and navigation.

### `help`

Replace the standard Help control.

```ts
uiSurface: {
  overrides: {
    help: loadHelpMenu,
  },
},
```

The component receives the current application's help information resolved from the page routing contract, including the help caption and destination URL.

### `user`

Replace the standard user menu.

```ts
uiSurface: {
  overrides: {
    user: loadUserMenu,
  },
},
```

The component receives the authenticated user's details and is responsible for displaying the user menu and implementing its actions.

## More information

- [Page routing](/guides/developing-an-application/page-routing)
- [Authentication and Authorization](/guides/authentication)
