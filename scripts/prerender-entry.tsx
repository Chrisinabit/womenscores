/**
 * Build-time only. Bundled by `vite build --ssr` and executed by
 * scripts/prerender.mjs, which writes one real HTML file per published article.
 *
 * Only article routes are prerendered. Scores, fixtures and the news list are
 * live API data — snapshotting those at build time would ship a frozen table and
 * a loading skeleton, which is worse than rendering them on the client.
 */
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App'
import { articleJsonLd, articleUrl, publishedArticles } from '../src/data/articles'
import { brandName } from '../src/data/site'

export type PrerenderedPage = {
  slug: string
  html: string
  title: string
  description: string
  canonical: string
  author: string
  publishedAt: string
  jsonLd: string
}

export function prerenderArticles(): PrerenderedPage[] {
  return publishedArticles.map((article) => {
    // Render the real app shell, not the article alone. main.tsx mounts
    // BrowserRouter > App at this same route, so the static markup hydrates
    // instead of being thrown away for a mismatch.
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={[`/news/${article.slug}`]}>
        <App />
      </MemoryRouter>,
    )

    return {
      slug: article.slug,
      html,
      title: `${article.title} · ${brandName}`,
      description: article.dek,
      canonical: articleUrl(article.slug),
      author: article.author,
      publishedAt: article.publishedAt,
      jsonLd: JSON.stringify(articleJsonLd(article)),
    }
  })
}
