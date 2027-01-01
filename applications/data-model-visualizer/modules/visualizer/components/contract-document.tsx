import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import styles from "./contract-document.module.css";
import CopyCode from './copy-code';

/** Render a generated contract document as a complete React page body. */
export default function ContractDocument({ markdown }: { markdown: string }) {
  return <article className={styles.document} aria-label="Contract documentation">
    <Markdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw]}
      allowedElements={["h1", "h2", "h3", "h4", "h5", "h6", "p", "a", "ul", "ol", "li", "table", "thead", "tbody", "tr", "th", "td", "code", "pre", "strong", "em", "del", "blockquote", "hr", "br"]}
      components={{
        pre: ({ children }) => <CopyCode><pre>{children}</pre></CopyCode>,
        table: ({ children }) => <div className={styles.tableScroll}><table>{children}</table></div>,
        a: ({ id, href, children }) => <a id={id} href={href}>{children}</a>,
      }}
    >{markdown}</Markdown>
  </article>;
}
