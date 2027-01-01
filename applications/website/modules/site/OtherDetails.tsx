import website from '@voyzu/layout/css-modules/website.layout.module.css';
import { CodeViewer } from '@voyzu/components/code-viewer';
import typography from '@voyzu/style/typography.module.css';
import { installCommand } from '../website/developer-applications';

function Details({ name, id, children }: { name: string; id: string; children: React.ReactNode }) {
  return <main id="main" className={`wrap ${website.websiteContainer}`}><h1 className={typography.pageTitle}>{name}</h1><p className={typography.bodyText}>{children}</p>
    <CodeViewer code={installCommand(id)} language="bash" />
    <a href="/applications">All applications</a>
  </main>;
}
export function HelloWorld() { return <Details name="Hello World" id="hello-world">A small example demonstrating a Voyzu application, page routing and an external API.</Details>; }
