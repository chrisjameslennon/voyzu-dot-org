import typography from "@voyzu/style/typography.module.css";
import styles from "./placeholder.module.css";

const OPENAPI_DOCUMENT_URL = "/api/app/implementer-tools/http-api-reference/openapi.json";

export function OpenApiDefinitionPage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>OpenAPI Definition</p>
        <h1 className={styles.title}>OpenAPI Definition</h1>
        <p className={styles.description}>
          The OpenAPI document is the machine-readable HTTP API contract used by external tools, clients, and HTTP API
          documentation renderers.
        </p>
      </header>

      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>OpenAPI JSON</h2>
        <p className={styles.panelText}>
          <a className={typography.link} href={OPENAPI_DOCUMENT_URL} target="_blank" rel="noreferrer">
            {OPENAPI_DOCUMENT_URL}
          </a>
        </p>
      </section>
    </main>
  );
}
