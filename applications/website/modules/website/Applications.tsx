import typography from '@voyzu/style/typography.module.css';
import Link from 'next/link';
import { applicationCatalogue, applicationSource } from './application-catalogue';
import styles from './website.module.css';

export default function Applications() {
  return <article className={styles.page}>
    <header className={styles.intro}>
      <h1 className={typography.pageTitle}>Applications</h1>
      <p className={typography.headingByline}>Applications built for Voyzu 0.2.</p>
      <p className={typography.bodyText}>Each application contributes its own pages, navigation and capabilities to the host. This list includes the reference and demonstration applications, whether or not they are enabled on this website.</p>
    </header>
    <div className={styles.tableContainer}>
      <table className={styles.table}>
        <thead><tr><th scope="col">Application</th><th scope="col">What it does</th></tr></thead>
        <tbody>{applicationCatalogue.map(app => <tr key={app.id}>
          <th scope="row"><Link className={typography.link} href={app.details ?? applicationSource(app.id)}>{app.name}</Link></th>
          <td>{app.description}</td>
        </tr>)}</tbody>
      </table>
    </div>
  </article>;
}
