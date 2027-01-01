# Voyzu Toolkit: PDF generation

Voyzu Toolkit generates PDF documents from HTML using a Chromium-based browser.

## Generating a PDF

```typescript
import { renderHtmlToPdf } from '@voyzu/toolkit/pdf';

const pdf = await renderHtmlToPdf({
  html: '<h1>Widgets Report</h1><p>Report content</p>',
  landscape: true,
});
```

The returned `Uint8Array` can be saved to a file or returned from an HTTP API.

## Browser configuration

Outside Vercel, Toolkit uses an existing installation of Google Chrome. No browser is downloaded during project installation.

```typescript
const puppeteer = await import('puppeteer-core');
return await puppeteer.launch({ channel: 'chrome', headless: true });
```

If Google Chrome is not installed and no alternative browser is configured, PDF generation will fail. If you intend to support PDF generation and do not have Chrome installed, you have two options:

1. Install Google Chrome.
2. Use a compatible Chromium-based browser, such as Microsoft Edge, Chromium or Chrome Headless Shell, and specify the absolute path to its executable in the project root `.env` file.

For example, on Windows:

```dotenv
CHROME_EXECUTABLE_PATH="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
```

On a self-hosted Linux server, install Google Chrome or Chromium. If using Chromium, or if Chrome is installed in a non-standard location, specify the executable path:

```dotenv
CHROME_EXECUTABLE_PATH=/usr/bin/chromium
```

Alternatively, install [Chrome Headless Shell](https://developer.chrome.com/docs/automation-and-testing/headless-chrome-shell) and set `CHROME_EXECUTABLE_PATH` to the downloaded executable.

## Vercel

On Vercel, Toolkit uses `@sparticuz/chromium-min` to download and extract a compatible Chromium archive at runtime. See [Deploy a project](/guides/deployment#pdf-generation) for configuration instructions.

## More information

- [Chrome Headless Shell](https://developer.chrome.com/docs/automation-and-testing/headless-chrome-shell)
- [Running Puppeteer and headless Chromium on Vercel](https://vercel.com/docs/functions/limitations#running-puppeteer-and-headless-chromium)
- [Puppeteer documentation](https://pptr.dev/)
- [PDF generation with Puppeteer](https://pptr.dev/guides/pdf-generation)
