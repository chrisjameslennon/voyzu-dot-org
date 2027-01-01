import website from '@voyzu/layout/css-modules/website.layout.module.css';
import { guideIndex } from '@libraries/docs/index';
import { GuideArticle } from './GuidePage';

export default async function GettingStarted() {
    const article = await GuideArticle({ name: guideIndex.home });
    return <main id="main">
        <div className={`wrap ${website.websiteContainer}`}>
            <div className="doc-shell">
                {article}
            </div>
        </div>
    </main>;
}
