import styles from './guide-pages.module.css';
export function AuthenticationPage() {
  return <main className={styles.page}>
    <header className={styles.header}><p className={styles.eyebrow}>Getting Started</p><h1 className={styles.title}>Authentication</h1></header>
    <section className={styles.section}><h2 className={styles.sectionTitle}>Application APIs</h2>
      <p className={styles.sectionText}>Browser calls use /api/app and require a valid voyzu_project_session cookie. Sign in with POST /api/app/auth/session. Basic credentials cannot authenticate these calls.</p>
    </section>
    <section className={styles.section}><h2 className={styles.sectionTitle}>External APIs</h2>
      <p className={styles.sectionText}>External calls use HTTP Basic authentication: base64-encode USER_CODE:PASSWORD and send it as Authorization: Basic followed by the encoded value. The user must be active and enabled for API access. Browser cookies are never used as a fallback.</p>
      <p className={styles.sectionText}>Invalid credentials return 401 UNAUTHORIZED; insufficient permissions return 403 FORBIDDEN. Settings may require the admin permission; API Explorer requires the implementer permission.</p>
    </section>
  </main>;
}
