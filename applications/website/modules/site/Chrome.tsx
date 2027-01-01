import website from '@voyzu/layout/css-modules/website.layout.module.css';
export function Header({ active }: {
    active?: 'applications' | 'docs';
}) {
    return <header className="header">
    <div className={`wrap ${website.websiteContainer}`}>
    <a className="logo" href="/" aria-label="Voyzu home">
    <img src="/@voyzu/website/temp-static/images/voyzu-3b3299e7.svg" alt="Voyzu" width="116" height="30"/>
    </a>
    <nav aria-label="Main navigation">
    <a href="/applications" className={active === 'applications' ? 'active' : undefined} aria-current={active === 'applications' ? 'page' : undefined}>{"Applications"}</a>
    <a href="/getting-started" className={active === 'docs' ? 'active' : undefined} aria-current={active === 'docs' ? 'page' : undefined}>{"Docs"}</a>
    <a className="github" href="https://github.com/chrisjameslennon/voyzu-applications" aria-label="Voyzu Applications on GitHub">
    <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 1.72 2.64 1.22 3.28.93.1-.73.39-1.22.71-1.5-2.5-.28-5.12-1.25-5.12-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.15a10.8 10.8 0 0 1 5.65 0c2.15-1.45 3.1-1.15 3.1-1.15.61 1.55.23 2.7.11 2.98.72.79 1.16 1.79 1.16 3.02 0 4.32-2.63 5.27-5.14 5.55.4.35.76 1.04.76 2.09v3.1c0 .3.2.65.77.54A11.25 11.25 0 0 0 12 .75Z">
    </path>
    </svg>
    </a>
    </nav>
    </div>
    </header>;
}
export function Footer() {
    return <footer className="footer">
    <div className={`wrap ${website.websiteContainer}`}>
    <a className="logo" href="/" aria-label="Voyzu home">
    <img src="/@voyzu/website/temp-static/images/voyzu-3b3299e7.svg" alt="Voyzu" width="93" height="24"/>
    </a>
    <div className="footer-links">
    <small>
    <a href="/applications">{"Applications"}</a>{" · "}<a href="/getting-started">{"Documentation"}</a>
    </small>
    <a className="github" href="https://github.com/chrisjameslennon/voyzu-applications" aria-label="Voyzu Applications on GitHub">
    <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 1.72 2.64 1.22 3.28.93.1-.73.39-1.22.71-1.5-2.5-.28-5.12-1.25-5.12-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.15a10.8 10.8 0 0 1 5.65 0c2.15-1.45 3.1-1.15 3.1-1.15.61 1.55.23 2.7.11 2.98.72.79 1.16 1.79 1.16 3.02 0 4.32-2.63 5.27-5.14 5.55.4.35.76 1.04.76 2.09v3.1c0 .3.2.65.77.54A11.25 11.25 0 0 0 12 .75Z">
    </path>
    </svg>
    </a>
    </div>
    </div>
    </footer>;
}
