import { Fragment, type ReactNode } from 'react';
import { marked } from 'marked';
import { notFound } from 'next/navigation';
import { resolveProjectRoot } from '@voyzu/runtime/project/root';
import { CodeViewer } from '@voyzu/components/code-viewer';
import { TabGroup } from '@voyzu/components';
import markdownStyles from '@voyzu/style/markdown.module.css';
import typography from '@voyzu/style/typography.module.css';
import type { PageComponent } from '@voyzu/runtime/contracts/page-routing';
import { guideIndex, documentGroup } from '@libraries/docs/index';
import { readDocument } from '@libraries/docs/read';
import { documentSections } from '@libraries/docs/sections';
import { guideGroups } from '../../contracts/guide-navigation';
import { Navigation } from './ComponentNavigation';
import { SiteLayout } from './SiteLayout';

const paths = Object.fromEntries(Object.entries(guideIndex.pages).map(([name, page]) => ['website.guides.page.' + name, '/guides' + page.path]));

// Only trusted, source-controlled Markdown is rendered here, including inline HTML.
function renderMarkdown(source: string): ReactNode[] {
  const tokens = marked.lexer(source);
  const parts: ReactNode[] = [];
  let prose = '';
  const flush = () => {
    if (prose) {
      const markdown = prose.replace(/(!\[[^\]\r\n]*\]\()\.\/public-assets\//g, '$1/@voyzu/website/');
      parts.push(<div key={parts.length} dangerouslySetInnerHTML={{ __html: marked.parse(markdown, { async: false, gfm: true }) }} />);
    }
    prose = '';
  };
  for (const token of tokens) {
    if (token.type === 'code') {
      flush();
      parts.push(<CodeViewer key={parts.length} code={token.text} language={token.lang || 'text'} />);
    } else prose += token.raw;
  }
  flush();
  return parts;
}

export async function GuideArticle({ name }: { name: string }) {
  const source = await readDocument(resolveProjectRoot(), name);
  if (source === null) notFound();
  const parts = documentSections(source).map((section, index) => section.type === 'markdown'
    ? <Fragment key={index}>{renderMarkdown(section.source)}</Fragment>
    : <TabGroup key={index} variant="compact" tabs={section.tabs.map((tab, tabIndex) => ({
      key: String(tabIndex), label: tab.label, content: <>{renderMarkdown(tab.source)}</>,
    }))} />);
  const navigationGroup = documentGroup(name);
  return <article data-doc={name} className={markdownStyles.markdown}>
    {navigationGroup && <p className={typography.fieldLabel}>{navigationGroup}</p>}
    {parts}
  </article>;
}

export async function GuidePage({ name, pageProps }: { name: string; pageProps: Parameters<PageComponent>[0] }) {
  const article = await GuideArticle({ name });
  if (!pageProps.context.routeDefinition.unframed) return article;
  return <SiteLayout page="code-guide" section="code-guide" sidebar={<Navigation groups={guideGroups} paths={paths} currentPath={'/guides' + guideIndex.pages[name].path} />}>
    {article}
  </SiteLayout>;
}
