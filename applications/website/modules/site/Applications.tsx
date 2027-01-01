import website from '@voyzu/layout/css-modules/website.layout.module.css';
import typography from '@voyzu/style/typography.module.css';
import { CodeViewer } from '@voyzu/components/code-viewer';
import { PrototypeState, ApplicationCard, FilterButton } from './interactions';
import { applicationCatalogue, applicationSource } from '../website/application-catalogue';
import { installCommand } from '../website/developer-applications';

const categories = [
  { value: 'dev', label: 'Developer Tools', singular: 'Developer Tool' },
  { value: 'example', label: 'Examples', singular: 'Example Application' },
  { value: 'application', label: 'Applications', singular: 'Application' },
] as const;

export default function Applications() {
  return <PrototypeState>
    <main id="main">
      <div className={`wrap ${website.websiteContainer}`}>
        <div className="page-head">
          <div className="page-head-copy">
            <span className={`fieldLabel ${typography.fieldLabel}`}>Applications</span>
            <h1 className={`pageTitle ${typography.pageTitle}`}>Voyzu Applications</h1>
            <p className={`headingByline ${typography.headingByline}`}>Installable developer tools, example applications and business applications built on the Voyzu platform.</p>
          </div>
          <div className="filters" role="group" aria-label="Filter applications">
            <FilterButton value="all">All ({applicationCatalogue.length})</FilterButton>
            {categories.map(category => <FilterButton key={category.value} value={category.value}>
              {category.label} ({applicationCatalogue.filter(app => app.kind === category.value).length})
            </FilterButton>)}
          </div>
        </div>
        <section className="apps-grid" aria-label="Application directory">
          {applicationCatalogue.map(app => <ApplicationCard key={app.id} className="app-card" kind={app.kind}>
            <div>
              <div className="card-top">
                <span className={`kind-pill ${app.kind === 'dev' ? 'kind-dev' : 'kind-example'}`}>{categories.find(category => category.value === app.kind)?.singular}</span>
                <span className="card-thumb" aria-hidden="true"><span className="material-symbols-outlined" style={{ fontSize: 32 }}>{app.icon}</span></span>
              </div>
              <h2 className={`subsectionHeading ${typography.subsectionHeading}`}>{app.name}</h2>
              <p className={`bodyText ${typography.bodyText}`}>{app.description}</p>
            </div>
            <div>
              <div className="command"><CodeViewer code={installCommand(app.id)} language="bash" theme="github-light" label="Install" /></div>
              <div className="card-foot">
                <code className="slug">{app.packageName}</code>
                <a className="details-button" href={app.details ?? applicationSource(app.id)}>{app.details ? 'View details' : 'View source'}</a>
              </div>
            </div>
          </ApplicationCard>)}
        </section>
      </div>
    </main>
  </PrototypeState>;
}
