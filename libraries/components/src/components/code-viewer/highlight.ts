import { bundledLanguages, codeToHtml, type BundledLanguage, type BundledTheme } from "shiki";

export interface CodeViewerProps {
  code: string;
  copy?: boolean;
  language?: string;
  theme?: BundledTheme;
  className?: string;
  label?: string;
}

export function highlightCode(code: string, language: string, theme: BundledTheme) {
  const lang = Object.hasOwn(bundledLanguages, language) ? language as BundledLanguage : "text";
  return codeToHtml(code, { lang, theme });
}
