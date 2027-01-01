import website from '@voyzu/layout/css-modules/website.layout.module.css';
import type { ReactNode } from 'react';
import { Header, Footer } from './Chrome';
import '../../css/code-guide.integrated.css';
import '../../css/voyzu-homepage.integrated.css';
import '../../css/applications.integrated.css';
import '../../css/getting-started.integrated.css';
import '../../css/ui-reference-application-detail.integrated.css';
import '../../css/integration.css';

export function SiteLayout({ children, section, page = 'code-guide', sidebar }: {
  children: ReactNode; section?: 'getting-started' | 'code-guide' | 'ui-reference'; page?: string; sidebar?: ReactNode;
}) {
  return <div className={`voyzu-website website-${page} ${website.websiteFrame}`}>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Manrope:wght@500;600;700&display=swap" precedence="website-fonts" />
    <a className="skip" href="#main">Skip to content</a>
    <Header active={section ? 'docs' : page === 'applications' || page === 'ui-reference-application-detail' ? 'applications' : undefined} />
    {section && <div className="subnav"><div className={`wrap ${website.websiteContainer}`}><nav className="tabs" aria-label="Documentation sections">
      <a className="tab" href="/getting-started" aria-current={section === 'getting-started' ? 'page' : undefined}>Getting Started</a>
      <a className="tab" href="/guides" aria-current={section === 'code-guide' ? 'page' : undefined}>Developer Guide</a>
      <a className="tab" href="/implementer-tools/ui-reference" aria-current={section === 'ui-reference' ? 'page' : undefined}>UI Reference</a>
    </nav></div></div>}
    {sidebar ? <div className={`${website.websiteColumns} ${website.websiteContainer}`}>{sidebar}<main id="main" className={`doc-main reference-content ${website.websiteContent}`}>{children}</main></div> : children}
    <Footer />
  </div>;
}
