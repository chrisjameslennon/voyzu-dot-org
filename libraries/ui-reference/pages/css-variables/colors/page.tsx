import typography from "@voyzu/style/typography.module.css";
import pageStyles from "../../page.module.css";
import styles from "./page.module.css";

const SAMPLE_TEXT = "Lorem ipsum dolor sit amet";

const TOKEN_DEFAULTS: Record<string, string> = {
  "--voyzu-color-brand": "#eb3f17",
  "--voyzu-color-brand-hover": "#d4360f",
  "--voyzu-color-brand-soft": "rgba(235, 63, 23, 0.1)",
  "--voyzu-color-brand-subtle": "rgba(235, 63, 23, 0.05)",
  "--voyzu-color-background": "#f8f6f6",
  "--voyzu-color-surface": "#fff",
  "--voyzu-color-surface-secondary": "oklch(96.7% 0.003 264.542)",
  "--voyzu-color-surface-muted": "oklch(98.5% 0.002 247.839)",
  "--voyzu-color-surface-border": "oklch(92.8% 0.006 264.531)",
  "--voyzu-color-overlay": "color-mix(in oklab, #101219 50%, transparent)",
  "--voyzu-color-text": "oklch(27.8% 0.033 256.848)",
  "--voyzu-color-text-heading": "oklch(21% 0.034 264.665)",
  "--voyzu-color-text-label": "oklch(37.3% 0.034 259.733)",
  "--voyzu-color-text-caption": "oklch(44.6% 0.03 256.802)",
  "--voyzu-color-text-secondary": "oklch(55.1% 0.027 264.364)",
  "--voyzu-color-text-tertiary": "oklch(70.7% 0.022 261.325)",
  "--voyzu-color-text-help": "oklch(70.7% 0.022 261.325)",
  "--voyzu-color-text-placeholder": "oklch(70.7% 0.022 261.325)",
  "--voyzu-color-text-disabled": "oklch(87.2% 0.01 258.338)",
  "--voyzu-color-text-inverse": "#fff",
  "--voyzu-color-link": "oklch(54.6% 0.245 262.881)",
  "--voyzu-color-link-hover": "oklch(48.8% 0.243 264.376)",
  "--voyzu-color-border": "oklch(92.8% 0.006 264.531)",
  "--voyzu-color-border-strong": "oklch(87.2% 0.01 258.338)",
  "--voyzu-color-primary-surface": "oklch(97% 0.014 254.604)",
  "--voyzu-color-primary-surface-strong": "oklch(93.2% 0.032 255.585)",
  "--voyzu-color-primary-border": "oklch(88.2% 0.059 254.128)",
  "--voyzu-color-primary-border-strong": "oklch(80.9% 0.105 251.813)",
  "--voyzu-color-primary-focus-ring": "oklch(70.7% 0.165 254.624)",
  "--voyzu-color-primary-base": "oklch(62.3% 0.214 259.815)",
  "--voyzu-color-primary-text-strong": "oklch(42.4% 0.199 265.638)",
  "--voyzu-color-primary-text-emphasis": "oklch(37.9% 0.146 265.522)",
  "--voyzu-color-brand-base": "var(--voyzu-color-brand)",
  "--voyzu-color-brand-bg": "var(--voyzu-color-brand-subtle)",
  "--voyzu-color-brand-text": "var(--voyzu-color-brand)",
  "--voyzu-color-brand-border": "var(--voyzu-color-brand-soft)",
  "--voyzu-color-info": "var(--voyzu-color-primary-base)",
  "--voyzu-color-info-base": "var(--voyzu-color-primary-base)",
  "--voyzu-color-info-bg": "var(--voyzu-color-primary-surface)",
  "--voyzu-color-info-text": "var(--voyzu-color-primary-text-strong)",
  "--voyzu-color-info-hover": "var(--voyzu-color-primary-text-emphasis)",
  "--voyzu-color-info-border": "var(--voyzu-color-primary-border-strong)",
  "--voyzu-color-success": "oklch(62.7% 0.194 149.214)",
  "--voyzu-color-success-base": "oklch(72.3% 0.219 149.579)",
  "--voyzu-color-success-bg": "oklch(98.2% 0.018 155.826)",
  "--voyzu-color-success-text": "oklch(52.7% 0.154 150.069)",
  "--voyzu-color-success-hover": "oklch(52.7% 0.154 150.069)",
  "--voyzu-color-success-border": "oklch(87.1% 0.15 154.449)",
  "--voyzu-color-warning": "oklch(64.6% 0.222 41.116)",
  "--voyzu-color-warning-base": "oklch(70.5% 0.213 47.604)",
  "--voyzu-color-warning-bg": "oklch(98% 0.016 73.684)",
  "--voyzu-color-warning-text": "oklch(55.3% 0.195 38.402)",
  "--voyzu-color-warning-hover": "oklch(55.3% 0.195 38.402)",
  "--voyzu-color-warning-border": "oklch(95.4% 0.038 75.164)",
  "--voyzu-color-danger": "oklch(57.7% 0.245 27.325)",
  "--voyzu-color-danger-base": "oklch(63.7% 0.237 25.331)",
  "--voyzu-color-danger-bg": "oklch(97.1% 0.013 17.38)",
  "--voyzu-color-danger-text": "oklch(50.5% 0.213 27.518)",
  "--voyzu-color-danger-hover": "oklch(50.5% 0.213 27.518)",
  "--voyzu-color-danger-border": "oklch(93.6% 0.032 17.717)",
  "--voyzu-color-neutral": "oklch(92.8% 0.006 264.531)",
  "--voyzu-color-neutral-base": "oklch(92.8% 0.006 264.531)",
  "--voyzu-color-neutral-bg": "oklch(96.7% 0.003 264.542)",
  "--voyzu-color-neutral-text": "oklch(37.3% 0.034 259.733)",
  "--voyzu-color-neutral-hover": "oklch(37.3% 0.034 259.733)",
  "--voyzu-color-neutral-border": "oklch(87.2% 0.01 258.338)",
  "--voyzu-color-plain": "#fff",
  "--voyzu-color-plain-base": "#fff",
  "--voyzu-color-plain-bg": "#fff",
  "--voyzu-color-plain-text": "oklch(55.1% 0.027 264.364)",
  "--voyzu-color-plain-hover": "oklch(27.8% 0.033 256.848)",
  "--voyzu-color-plain-border": "oklch(92.8% 0.006 264.531)",
  "--voyzu-avatar-color": "#4945cb",
  "--voyzu-avatar-color-hover": "#3933a7",
  "--voyzu-avatar-color-focus": "#6163f2",
  "--voyzu-shadow-surface": "0 1px 2px rgba(0, 0, 0, 0.05)",
  "--voyzu-shadow-sticky-bar": "0 0.125rem 0.125rem -0.0625rem color-mix(in oklab, #101219 12%, transparent)",
  "--voyzu-shadow-floating": "0 0.5rem 0.5rem -0.25rem color-mix(in oklab, #101219 12%, transparent)",
  "--voyzu-shadow-overlay": "0 0.5rem 0.5rem -0.25rem color-mix(in oklab, #101219 12%, transparent)",
  "--voyzu-shadow-elevated": "0 10px 40px rgba(0, 0, 0, 0.15)",
  "--voyzu-shadow-deep": "0 20px 60px -15px rgba(0, 0, 0, 0.3)",
  "--voyzu-radius-compact": "0.375rem",
  "--voyzu-radius-control": "0.75rem",
  "--voyzu-radius-surface": "0.75rem",
  "--voyzu-radius-popover": "0.75rem",
  "--voyzu-radius-pill": "9999px",
  "--voyzu-font-family": "\"Inter\", sans-serif",
  "--voyzu-font-family-heading": "\"Manrope\", sans-serif",
  "--voyzu-font-size-page-title": "round(calc(round(calc(round(calc(round(calc(1rem * 1.125 * 1.125), 1px) * 1.125 * 1.125), 1px) * 1.125 * 1.125), 1px) * 1.125 * 1.125), 1px)",
  "--voyzu-font-size-page-title-tablet": "1.75rem",
  "--voyzu-font-size-page-title-mobile": "round(calc(1rem * 1.125 * 1.125), 1px)",
  "--voyzu-font-size-content-title": "round(calc(round(calc(round(calc(1rem * 1.125 * 1.125), 1px) * 1.125 * 1.125), 1px) * 1.125 * 1.125), 1px)",
  "--voyzu-font-size-section-heading": "round(calc(1rem / 1.125), 1px)",
  "--voyzu-font-size-body": "round(calc(1rem / 1.125), 1px)",
  "--voyzu-font-size-body-small": "round(calc(round(calc(1rem / 1.125), 1px) / 1.125), 1px)",
  "--voyzu-font-size-caption": "round(calc(round(calc(1rem / 1.125), 1px) / 1.125), 1px)",
  "--voyzu-font-size-field-label": "round(calc(round(calc(round(calc(1rem / 1.125), 1px) / 1.125), 1px) / 1.125), 1px)",
  "--voyzu-font-size-subheading": "round(calc(1rem * 1.125 * 1.125), 1px)",
  "--voyzu-font-weight-page-title": "700",
  "--voyzu-font-weight-heading": "600",
  "--voyzu-font-weight-section-heading": "600",
  "--voyzu-font-weight-field-label": "600",
  "--voyzu-font-weight-action": "500",
  "--voyzu-font-weight-body": "400",
  "--voyzu-font-weight-body-light": "300",
  "--voyzu-font-weight-link": "400",
  "--voyzu-line-height-heading": "1.2",
  "--voyzu-line-height-body": "1.6",
  "--voyzu-space-inline": "0.5rem",
  "--voyzu-space-section": "1.5rem",
  "--voyzu-space-control-y": "0.5rem",
  "--voyzu-space-control-x": "1.25rem",
  "--voyzu-space-field-x": "1rem",
  "--voyzu-control-height": "2.25rem",
  "--voyzu-control-size": "1rem",
  "--voyzu-border-width": "0.0625rem",
  "--voyzu-border-width-strong": "0.125rem",
  "--voyzu-color-scrollbar-track": "oklch(96.7% 0.003 264.542)",
  "--voyzu-color-scrollbar-thumb": "var(--voyzu-color-border-strong)",
  "--voyzu-color-scrollbar-thumb-hover": "var(--voyzu-color-text-tertiary)",
  "--voyzu-transition-fast": "150ms ease",
  "--voyzu-transition-normal": "200ms ease",
  "--voyzu-transition-slow": "300ms ease",
  "--voyzu-transition-enter": "600ms ease-out"
};

const COLOR_GROUPS = [
  {
    title: "Brand / Primary Actions",
    tokens: [
      "--voyzu-color-brand",
      "--voyzu-color-brand-hover",
      "--voyzu-color-brand-soft",
      "--voyzu-color-brand-subtle",
    ],
  },
  {
    title: "App Surfaces",
    tokens: [
      "--voyzu-color-background",
      "--voyzu-color-surface",
      "--voyzu-color-surface-secondary",
      "--voyzu-color-surface-muted",
      "--voyzu-color-surface-border",
      "--voyzu-color-overlay",
    ],
  },
  {
    title: "Text",
    tokens: [
      "--voyzu-color-text",
      "--voyzu-color-text-heading",
      "--voyzu-color-text-label",
      "--voyzu-color-text-caption",
      "--voyzu-color-text-secondary",
      "--voyzu-color-text-tertiary",
      "--voyzu-color-text-help",
      "--voyzu-color-text-placeholder",
      "--voyzu-color-text-disabled",
      "--voyzu-color-text-inverse",
    ],
  },
  {
    title: "Links",
    tokens: [
      "--voyzu-color-link",
      "--voyzu-color-link-hover",
    ],
  },
  {
    title: "Borders",
    tokens: [
      "--voyzu-color-border",
      "--voyzu-color-border-strong",
    ],
  },
  {
    title: "Primary Interactive Scale",
    tokens: [
      "--voyzu-color-primary-surface",
      "--voyzu-color-primary-surface-strong",
      "--voyzu-color-primary-border",
      "--voyzu-color-primary-border-strong",
      "--voyzu-color-primary-focus-ring",
      "--voyzu-color-primary-base",
      "--voyzu-color-primary-text-strong",
      "--voyzu-color-primary-text-emphasis",
    ],
  },
  {
    title: "Generic Semantic Feedback",
    tokens: [
      "--voyzu-color-brand-base",
      "--voyzu-color-brand-bg",
      "--voyzu-color-brand-text",
      "--voyzu-color-brand-hover",
      "--voyzu-color-brand-border",
      "--voyzu-color-info",
      "--voyzu-color-info-bg",
      "--voyzu-color-info-text",
      "--voyzu-color-info-hover",
      "--voyzu-color-info-border",
      "--voyzu-color-info-base",
      "--voyzu-color-success",
      "--voyzu-color-success-bg",
      "--voyzu-color-success-text",
      "--voyzu-color-success-hover",
      "--voyzu-color-success-border",
      "--voyzu-color-success-base",
      "--voyzu-color-warning",
      "--voyzu-color-warning-bg",
      "--voyzu-color-warning-text",
      "--voyzu-color-warning-hover",
      "--voyzu-color-warning-border",
      "--voyzu-color-warning-base",
      "--voyzu-color-danger",
      "--voyzu-color-danger-bg",
      "--voyzu-color-danger-text",
      "--voyzu-color-danger-hover",
      "--voyzu-color-danger-border",
      "--voyzu-color-danger-base",
      "--voyzu-color-neutral",
      "--voyzu-color-neutral-bg",
      "--voyzu-color-neutral-text",
      "--voyzu-color-neutral-hover",
      "--voyzu-color-neutral-border",
      "--voyzu-color-neutral-base",
      "--voyzu-color-plain",
      "--voyzu-color-plain-bg",
      "--voyzu-color-plain-text",
      "--voyzu-color-plain-hover",
      "--voyzu-color-plain-border",
      "--voyzu-color-plain-base",
    ],
  },
  {
    title: "User Avatar",
    tokens: [
      "--voyzu-avatar-color",
      "--voyzu-avatar-color-hover",
      "--voyzu-avatar-color-focus",
    ],
  },
  {
    title: "Scrollbars",
    tokens: [
      "--voyzu-color-scrollbar-track",
      "--voyzu-color-scrollbar-thumb",
      "--voyzu-color-scrollbar-thumb-hover",
    ],
  },
] satisfies { title: string; tokens: string[] }[];

const DARK_SAMPLE_TOKENS = new Set([
  "--voyzu-color-surface",
  "--voyzu-color-text-inverse",
]);

export default function Page() {
  return (
    <article className={pageStyles.page}>
      <div className={pageStyles.header}>
        <p className={pageStyles.eyebrow}>CSS Variables</p>
        <h1 className={pageStyles.title}>Colors</h1>
        <p className={pageStyles.description}>
          Public colour tokens from <code>@voyzu/style/tokens.css</code>, grouped by the same sections as the source file.
        </p>
        <p className={typography.fieldHelp}>
          Use these variable names directly in CSS as <code>var(--voyzu-color-...)</code>.
        </p>
      </div>

      <div className={styles.groupList}>
        {COLOR_GROUPS.map((group) => (
          <section key={group.title} className={pageStyles.section}>
            <h2 className={pageStyles.sectionTitle}>{group.title}</h2>
            <div className={styles.tokenGrid}>
              {group.tokens.map((token) => {
                const isDarkSample = DARK_SAMPLE_TOKENS.has(token);
                return (
                  <div className={styles.tokenRow} key={token}>
                    <code className={styles.tokenName}>{token}</code>
                    <div
                      className={`${styles.sample} ${isDarkSample ? styles.darkSample : ""}`}
                      style={{ color: `var(${token})` }}
                    >
                      {SAMPLE_TEXT}
                    </div>
                    <div className={styles.swatch} style={{ background: `var(${token})` }} />
                    <code className={styles.primitiveName}>{TOKEN_DEFAULTS[token] ?? "—"}</code>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
