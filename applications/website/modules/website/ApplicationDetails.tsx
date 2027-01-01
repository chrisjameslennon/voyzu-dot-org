import Link from 'next/link';
import { CodeViewer } from '@voyzu/components/code-viewer';
import typography from '@voyzu/style/typography.module.css';
import { applicationSource } from './application-catalogue';
import { developerApplications, installCommand, type ApplicationDetailContent, type ApplicationHelpParagraph, type ApplicationHelpBlock } from './developer-applications';
import { applicationTemplate, getStartedApplication, widgetsApplication, uglyPackageApplication } from './example-applications';
import { auditApplication, websiteApplication } from './other-applications';
import styles from './website.module.css';

function HelpParagraph({ paragraph }: { paragraph: ApplicationHelpParagraph }) {
  return <p className={typography.bodyText}>
    {typeof paragraph === 'string' ? paragraph : 'parts' in paragraph
      ? paragraph.parts.map((part, partIndex) => typeof part === 'string' ? part : 'code' in part ? <code key={partIndex}>{part.code}</code> : <strong key={partIndex}>{part.bold}</strong>)
      : <>{paragraph.before}<Link className={typography.link} href={paragraph.link.href}>{paragraph.link.label}</Link>{paragraph.after}</>}
  </p>;
}

function HelpBlock({ block }: { block: ApplicationHelpBlock }) {
  if (typeof block === 'object' && 'command' in block) {
    return <CodeViewer code={block.command} language="bash" theme="github-dark" label={block.command} />;
  }
  if (typeof block === 'object' && 'code' in block) {
    return <CodeViewer code={block.code} language={block.language} theme="github-dark" />;
  }
  if (typeof block === 'object' && 'bullets' in block) {
    return <ul className={`${typography.bodyText} ${styles.detailFeatures}`}>
      {block.bullets.map(item => <li key={item}>{item}</li>)}
    </ul>;
  }
  return <HelpParagraph paragraph={block} />;
}

function ApplicationDetailTemplate({ app }: { app: ApplicationDetailContent }) {
  return <article id="main" className={styles.page}>
    <header className={styles.intro}>
      <p><Link className={typography.link} href="/applications"><span aria-hidden="true">‹</span>{' '}Applications</Link></p>
      <h1 className={typography.pageTitle}>{app.name}</h1>
      <p className={typography.bodyText}><code>{app.packageName}</code></p>
      <p className={typography.headingByline}>{app.description}</p>
    </header>
    {app.detail && <p className={typography.bodyText}>{app.detail}</p>}
    <section className={styles.detailSection}>
      <h2 className={typography.contentTitle}>{app.installHeading ?? 'Install'}</h2>
      {app.installSteps ? <ol className={styles.installSteps}>
        {app.installSteps.map((step, index) => <li key={index}>
          <HelpParagraph paragraph={step.note} />
          {step.command && <CodeViewer code={step.command} language="bash" theme="github-dark" label={step.command} />}
        </li>)}
      </ol> : <>
        {app.installNote && <p className={typography.bodyText}>{app.installNote}</p>}
        <CodeViewer code={installCommand(app.id)} language="bash" theme="github-dark" label={app.installHeading ?? `Install ${app.name}`} />
      </>}
    </section>
    <section className={styles.detailSection}>
      <h2 className={typography.contentTitle}>Navigation</h2>
      <p className={typography.bodyText}>{app.navigation}</p>
    </section>
    {app.permissions && <section className={styles.detailSection}>
      <h2 className={typography.contentTitle}>Permissions</h2>
      <HelpParagraph paragraph={app.permissions} />
    </section>}
    {app.features?.length ? <section className={styles.detailSection}>
      <h2 className={typography.contentTitle}>Features</h2>
      <ul className={`${typography.bodyText} ${styles.detailFeatures}`}>
        {app.features.map(feature => <li key={feature.label}>
          {feature.description ? <><strong>{feature.label}:</strong> {feature.description}</> : feature.label}
          {feature.items?.length ? <ul>
            {feature.items.map(item => <li key={item}>{item}</li>)}
          </ul> : null}
        </li>)}
      </ul>
    </section> : null}
    {app.usage && <section className={styles.detailSection}>
      <h2 className={typography.contentTitle}>{app.usage.heading}</h2>
      {app.usage.paragraphs?.map((paragraph, index) => <HelpParagraph key={index} paragraph={paragraph} />)}
      {app.usage.sections?.map(section => <section className={styles.detailSubsection} key={section.heading}>
        <h3 className={typography.subsectionHeading}>{section.heading}</h3>
        {section.blocks.map((block, index) => <HelpBlock key={index} block={block} />)}
      </section>)}
    </section>}
    {app.moreInformation && <section className={styles.detailSection}>
      <h2 className={typography.contentTitle}>More information</h2>
      {'href' in app.moreInformation
        ? <p className={typography.bodyText}><Link className={typography.link} href={app.moreInformation.href}>{app.moreInformation.label}</Link></p>
        : <ul className={`${typography.bodyText} ${styles.detailFeatures}`}>
            {app.moreInformation.map(link => <li key={link.href}><Link className={typography.link} href={link.href}>{link.label}</Link></li>)}
          </ul>}
    </section>}
    <section className={styles.detailSection}>
      <h2 className={typography.contentTitle}>GitHub</h2>
      <p className={typography.bodyText}><a className={typography.link} href={applicationSource(app.id)}>View application code on GitHub</a></p>
      {app.githubLinks?.map(link => <p key={link.href} className={typography.bodyText}><a className={typography.link} href={link.href}>{link.label}</a></p>)}
    </section>
  </article>;
}

function ApplicationDetail({ id }: { id: typeof developerApplications[number]['id'] }) {
  return <ApplicationDetailTemplate app={developerApplications.find(app => app.id === id)!} />;
}

export function DataModelVisualizer() { return <ApplicationDetail id="data-model-visualizer" />; }
export function ApiExplorer() { return <ApplicationDetail id="api-explorer" />; }
export function UiReference() { return <ApplicationDetail id="ui-reference" />; }
export function DeveloperGuide() { return <ApplicationDetail id="developer-guide" />; }
export function SystemInfo() { return <ApplicationDetail id="system-info" />; }
export function DevelopmentAuthentication() { return <ApplicationDetail id="auth-dev" />; }
export function GetStarted() { return <ApplicationDetailTemplate app={getStartedApplication} />; }
export function ApplicationTemplate() { return <ApplicationDetailTemplate app={applicationTemplate} />; }
export function Widgets() { return <ApplicationDetailTemplate app={widgetsApplication} />; }
export function UglyPackage() { return <ApplicationDetailTemplate app={uglyPackageApplication} />; }
export function Audit() { return <ApplicationDetailTemplate app={auditApplication} />; }
export function Website() { return <ApplicationDetailTemplate app={websiteApplication} />; }
