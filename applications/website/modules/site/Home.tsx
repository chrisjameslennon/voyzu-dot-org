import website from '@voyzu/layout/css-modules/website.layout.module.css';
import typography from '@voyzu/style/typography.module.css';
import { CodeViewer } from '@voyzu/components/code-viewer';
import { PrototypeState } from './interactions';
export default function Home() {
    return <PrototypeState>
    <main className={`wrap ${website.websiteContainer}`} id="main">
    <section className="hero">
    <h1 className={["pageTitle", typography.pageTitle].join(' ')}>{"The web development framework for developers who don't like frameworks"}</h1>
    <p className={["headingByline", typography.headingByline].join(' ')}>{"Voyzu provides a solid and flexible foundation for building AI-coded web applications."}</p>
    <div className="actions">
    <a className="btn primary" href="/getting-started">{"Get started →"}</a>
    <a className="btn" href="/guides">{"Documentation"}</a>
    </div>
    <div className="command terminal">
    <CodeViewer code={"npm install -g @voyzu/cli\n\nvoyzu create-project get-started --name my-project\n\ncd my-project\nnpm run dev"} language="bash" theme="github-dark" label="Create a project"/>
    </div>
    </section>
    <div className="band band-platform">
    <section className="architecture platform-overview" aria-labelledby="arch-heading">
    <h2 id="arch-heading" className={["contentTitle", typography.contentTitle].join(' ')}>{"Voyzu Web Development Platform"}</h2>
    <p className={["bodyText", typography.bodyText].join(' ')}>{"A modular platform that takes care of the foundations, so you can focus on building your application."}</p>
    <img src="/@voyzu/website/temp-static/images/voyzu-3d-modular-architecture-cube-showing-all-19-platform-capabilitie-ba45e002.webp" alt="Isometric cube of 19 Voyzu platform modules with narrow gaps" width="800" height="833"/>
    </section>
    <section className="features" aria-label="Platform capabilities">
    <article className="feature">
    <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="3" width="8" height="8" rx="1">
    </rect>
    <rect x="13" y="13" width="8" height="8" rx="1">
    </rect>
    <path d="M13 7h8m-4-4v8M3 17h8m-4-4v8">
    </path>
    </svg>
    <h3 className={["subsectionHeading", typography.subsectionHeading].join(' ')}>{"Modular applications"}</h3>
    <p className={["bodyText", typography.bodyText].join(' ')}>{"Develop, install and compose independent applications within a shared host."}</p>
    </article>
    <article className="feature">
    <svg viewBox="0 0 24 24" aria-hidden="true">
    <ellipse cx="12" cy="5" rx="8" ry="3">
    </ellipse>
    <path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0">
    </path>
    </svg>
    <h3 className={["subsectionHeading", typography.subsectionHeading].join(' ')}>{"Model-driven development"}</h3>
    <p className={["bodyText", typography.bodyText].join(' ')}>{"Generate SQL, TypeScript and validation schemas from declarative data models."}</p>
    </article>
    <article className="feature">
    <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="2">
    </rect>
    <path d="M3 8h18M9 8v13">
    </path>
    </svg>
    <h3 className={["subsectionHeading", typography.subsectionHeading].join(' ')}>{"Shared UI"}</h3>
    <p className={["bodyText", typography.bodyText].join(' ')}>{"Consistent layouts, navigation, styling and reusable components."}</p>
    </article>
    <article className="feature">
    <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2 2 7l10 5 10-5-10-5Z">
    </path>
    <path d="m2 17 10 5 10-5">
    </path>
    <path d="m2 12 10 5 10-5">
    </path>
    </svg>
    <h3 className={["subsectionHeading", typography.subsectionHeading].join(' ')}>{"Modular Platform"}</h3>
    <p className={["bodyText", typography.bodyText].join(' ')}>{"Even the framework itself is modular – choose the foundations that are right for your project."}</p>
    </article>
    </section>
    </div>
    <section id="applications" className="band band-apps" aria-labelledby="apps-heading">
    <h2 id="apps-heading" className={["contentTitle", typography.contentTitle].join(' ')}>{"Developer Applications"}</h2>
    <article className="app developer-showcase image-right" id="data-model-visualizer">
    <img src="/@voyzu/website/images/showcase/data-models.webp" alt="Three hand-drawn 3D data entities connected by relationship lines" width="680" height="453" loading="lazy"/>
    <div>
    <h3 className={["subsectionHeading", typography.subsectionHeading].join(' ')}>{"Data Model Visualizer"}</h3>
    <p className={["bodyText", typography.bodyText].join(' ')}>{"Define your data in Simple CDL and generate PostgreSQL SQL, TypeScript types and TypeBox validation schemas from a single source. Data Model Visualizer brings your entities, relationships and generated definitions to life."}</p>
    <div className="command install">
    <CodeViewer code={"entity Widgets {\n  @simplecdl.persistence.identity\n  key id : Integer not null;\n  name : LargeString not null;\n  price : Double not null;\n}"} language="cds" theme="github-dark" label="Simple CDL"/>
    </div>
    <a className="learn" href="/applications/data-model-visualizer">{"Learn more →"}</a>
    </div>
    </article>
    <article className="app developer-showcase" id="api-explorer">
    <img src="/@voyzu/website/images/showcase/api-contracts.webp" alt="Hand-drawn API documentation panel with an expanded GET endpoint and JSON response" width="680" height="453" loading="lazy"/>
    <div>
    <h3 className={["subsectionHeading", typography.subsectionHeading].join(' ')}>{"API Explorer"}</h3>
    <p className={["bodyText", typography.bodyText].join(' ')}>{"Define internal and external APIs with a shared routing contract. Voyzu handles authorization and request validation, and API Explorer turns your external contracts into browsable API documentation and OpenAPI definitions."}</p>
    <div className="command install">
    <CodeViewer code={"'widgets.get': {\n  method: 'GET',\n  path: '/widgets/[code]',\n  access: ['widgets.read'],\n  request: {\n    path: { code: { type: 'string' } }\n  },\n  responses: {\n    '200': {\n      description: 'Widget', body: WidgetSchema\n    }\n  },\n  loadHandler: () =>\n    import('./handlers').then(m => m.get),\n}"} language="ts" theme="github-dark" label="External API route"/>
    </div>
    <a className="learn" href="/applications/api-explorer">{"Learn more →"}</a>
    </div>
    </article>
    <article className="app developer-showcase image-right" id="ui-reference">
    <img src="/@voyzu/website/images/showcase/ui-components.webp" alt="Hand-drawn browser window with reusable form controls and theme color swatches" width="680" height="453" loading="lazy"/>
    <div>
    <h3 className={["subsectionHeading", typography.subsectionHeading].join(' ')}>{"UI Reference"}</h3>
    <p className={["bodyText", typography.bodyText].join(' ')}>{"Build consistent interfaces with Voyzu's themeable React components, layouts and design tokens. UI Reference gives you interactive examples and the code behind them, ready to use in your own applications."}</p>
    <div className="command install">
    <CodeViewer code={"import { Button } from '@voyzu/components';\n\nexport default function Page() {\n  return <Button variant=\"primary\">\n    Save changes\n  </Button>;\n}"} language="tsx" theme="github-dark" label="React components"/>
    </div>
    <a className="learn" href="/applications/ui-reference">{"Learn more →"}</a>
    </div>
    </article>
    <article className="app developer-showcase" id="system-info">
    <img src="/@voyzu/website/images/showcase/system-insight.webp" alt="Hand-drawn magnifying glass over a server rack with status lights beside a database and diagnostic display" width="680" height="453" loading="lazy"/>
    <div>
    <h3 className={["subsectionHeading", typography.subsectionHeading].join(' ')}>{"System Information"}</h3>
    <p className={["bodyText", typography.bodyText].join(' ')}>{"System Information gives you visibility into the project's active configuration, runtime environment and database connectivity."}</p>
    <div className="command install">
    <CodeViewer code={"{\n  \"voyzu\": {\n    \"frameworkLibraries\": [\n      \"runtime\", \"ui-surface\", \"toolkit\",\n      \"style\", \"layout\", \"components\"\n    ]\n  }\n}"} language="json" theme="github-dark" label="voyzu.project.json (excerpt)"/>
    </div>
    <a className="learn" href="/applications/system-info">{"Learn more →"}</a>
    </div>
    </article>
    <article className="app developer-showcase image-right" id="developer-guide">
    <img src="/@voyzu/website/images/showcase/developer-guide.webp" alt="Hand-drawn open developer handbook with code, an architecture sketch and a pencil" width="680" height="453" loading="lazy"/>
    <div>
    <h3 className={["subsectionHeading", typography.subsectionHeading].join(' ')}>{"Developer Guide"}</h3>
    <p className={["bodyText", typography.bodyText].join(' ')}>{"From your first project to deploying an application, the Voyzu Developer Guide takes you through the framework with practical examples and step-by-step guides. Read it online or access it directly from your Voyzu project."}</p>
    <a className="learn" href="/guides">{"Read the Developer Guide →"}</a>
    <p><a className="learn" href="/applications/developer-guide">{"Learn more about the application →"}</a></p>
    </div>
    </article>
    </section>
    <section className="architecture band band-build" aria-labelledby="build-heading" style={{ "borderTop": "0" }}>
    <h2 id="build-heading" className={["contentTitle", typography.contentTitle].join(' ')}>{"Build your own application"}</h2>
    <div className="arch-grid">
    <div>
    <a className="btn primary" href="/guides/getting-started/create-an-application">{"Start developing!"}</a>
    </div>
    <img src="/@voyzu/website/temp-static/images/your-app-modules-running-on-voyzu-platform-ab4ab40d.webp" alt="Your App modules running on Voyzu Platform" width="800" height="843"/>
    </div>
    </section>
    </main>
    <section className="stack-strip" aria-label="Core technology stack">
      <div className={`wrap ${website.websiteContainer}`}>
        {[
          ['nodejs', 'Node.js'],
          ['typescript', 'TypeScript'],
          ['nextjs', 'Next.js'],
          ['react', 'React'],
          ['postgresql', 'PostgreSQL'],
        ].map(([file, label]) => (
          <div className="stack-item" key={file}>
            <img src={`/@voyzu/website/images/stack/${file}.svg`} alt="" height={24} />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </section>
    </PrototypeState>;
}
