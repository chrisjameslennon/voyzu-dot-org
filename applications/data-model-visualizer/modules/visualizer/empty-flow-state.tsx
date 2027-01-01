import styles from './visualizer.module.css';

export default function EmptyFlowState() {
  return <section className={styles.emptyState} role="status">
    <div className={styles.emptyIcon} aria-hidden="true">
      <span className="material-symbols-outlined">account_tree</span>
    </div>
    <p>No compiled flow diagram here.</p>
  </section>;
}
