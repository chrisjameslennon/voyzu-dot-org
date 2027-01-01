/** Defaults: an installed Chrome browser locally; puppeteer-core + a downloaded Chromium pack
 * on Vercel. The pack comes from the production site's /chromium-pack.tar when set,
 * otherwise the example archive below. Rendering uses screen CSS, A4 and backgrounds;
 * page margins, orientation and header/footer visibility can be overridden per call.
 */
const EXAMPLE_CHROMIUM_PACK_URL = "https://github.com/gabenunez/puppeteer-on-vercel/raw/refs/heads/main/example/chromium-dont-use-in-prod.tar";
const CHROMIUM_PACK_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}/chromium-pack.tar`
  : EXAMPLE_CHROMIUM_PACK_URL;

const PDF_DEFAULTS = {
  format: 'A4', mediaType: 'screen', printBackground: true,
  landscape: false, displayHeaderFooter: false,
  networkIdle: { idleTime: 500, timeout: 5_000 },
  margin: { top: '32px', bottom: '32px', left: '40px', right: '40px' },
} as const;

let downloadPromise: Promise<string> | null = null;

interface PdfBrowser {
  newPage(): Promise<PdfPage>;
  close(): Promise<void>;
}

interface PdfPage {
  setContent(html: string, options: { waitUntil: "load" | "domcontentloaded" }): Promise<void>;
  waitForNetworkIdle(options?: { idleTime?: number; timeout?: number }): Promise<void>;
  emulateMediaType(type: "screen" | "print"): Promise<void>;
  pdf(options: {
    format: "A4";
    landscape: boolean;
    printBackground: boolean;
    displayHeaderFooter: boolean;
    headerTemplate: string;
    footerTemplate: string;
    margin: { top: string; bottom: string; left: string; right: string };
  }): Promise<Uint8Array>;
}

export interface RenderHtmlToPdfOptions {
  html: string;
  landscape?: boolean;
  generatedAt?: string;
  displayHeaderFooter?: boolean;
  margin?: {
    top?: string;
    bottom?: string;
    left?: string;
    right?: string;
  };
}

async function getChromiumPath(): Promise<string> {
  // Cache the whole operation, including the import, so concurrent calls share it.
  // A fulfilled promise retains the path; a failed download can be retried.
  downloadPromise ??= import("@sparticuz/chromium-min")
    .then(({ default: chromium }) => chromium.executablePath(CHROMIUM_PACK_URL))
    .catch((error: unknown) => {
      downloadPromise = null;
      throw error;
    });
  return downloadPromise;
}

export async function launchPdfBrowser(): Promise<PdfBrowser> {
  if (process.env.VERCEL_ENV) {
    const { default: chromium } = await import("@sparticuz/chromium-min");
    const puppeteer = await import("puppeteer-core");
    return puppeteer.launch({
      headless: true,
      args: chromium.args,
      executablePath: await getChromiumPath(),
    });
  }

  const puppeteer = await import("puppeteer-core");
  const executablePath = process.env.CHROME_EXECUTABLE_PATH?.trim();
  try {
    return await puppeteer.launch(executablePath
      ? { executablePath, headless: /(?:^|[\\/])chrome-headless-shell(?:\.exe)?$/i.test(executablePath) ? 'shell' : true }
      : { channel: 'chrome', headless: true });
  } catch (error) {
    throw new Error(
      'Unable to launch a browser for PDF generation. Install Google Chrome or set CHROME_EXECUTABLE_PATH to a compatible browser executable. See https://voyzu.org/guides/pdf-generation.',
      { cause: error },
    );
  }
}

export async function renderHtmlToPdf({
  html,
  landscape = PDF_DEFAULTS.landscape,
  generatedAt,
  displayHeaderFooter = PDF_DEFAULTS.displayHeaderFooter,
  margin,
}: RenderHtmlToPdfOptions): Promise<Uint8Array> {
  const browser = await launchPdfBrowser();
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    await page.waitForNetworkIdle(PDF_DEFAULTS.networkIdle);
    await page.emulateMediaType(PDF_DEFAULTS.mediaType);

    const pdf = await page.pdf({
      format: PDF_DEFAULTS.format,
      landscape,
      printBackground: PDF_DEFAULTS.printBackground,
      displayHeaderFooter,
      headerTemplate: "<span></span>",
      footerTemplate: `
        <div style="width:100%;display:flex;justify-content:space-between;font-family:sans-serif;font-size:9px;color:#888;padding:0 1cm;">
          <span>${generatedAt ? `Report generated ${generatedAt}` : ""}</span>
          <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
        </div>`,
      margin: {
        top: margin?.top ?? PDF_DEFAULTS.margin.top,
        bottom: margin?.bottom ?? PDF_DEFAULTS.margin.bottom,
        left: margin?.left ?? PDF_DEFAULTS.margin.left,
        right: margin?.right ?? PDF_DEFAULTS.margin.right,
      },
    });
    return pdf;
  } finally {
    await browser.close();
  }
}
