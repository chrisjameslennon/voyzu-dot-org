# Styling

## Logo

To use your own logo in the standard Voyzu application frame:

1. Place your logo in `host/public`, for example `host/public/branding/logo.svg`. Your logo will be served at `/branding/logo.svg`.
2. Set the logo path in your existing `voyzu.project.json`:

```json
{
  "logo": "/branding/logo.svg"
}
```

Run `voyzu compose` after changing the project configuration.

## Primary Brand Color

Voyzu uses design tokens, defined as CSS variables in the `libraries/style` library. This allows you to change the styling palette across your entire project without modifying individual React components.

The `theme.css` file in your project root imports the default Voyzu design tokens. Add your own CSS variable overrides below the import to customize your project without modifying the framework.

For example, to change the primary brand color:

```css
@import "./libraries/style/src/tokens.css";

:root {
  --voyzu-color-brand: #2563eb;
  --voyzu-color-brand-hover: #1d4ed8;
  --voyzu-color-brand-soft: rgba(37, 99, 235, 0.1);
  --voyzu-color-brand-subtle: rgba(37, 99, 235, 0.05);
}
```

The full list of default design tokens is defined in [libraries/style/src/tokens.css](https://github.com/chrisjameslennon/voyzu-applications/blob/main/libraries/style/src/tokens.css).

## UI Reference

The [UI Reference application](/implementer-tools/ui-reference) provides a detailed reference for Voyzu styling, including typography, colors and layout, as well as examples of all Voyzu's built-in React components.
