import { useMemo } from 'react'
import { ArrowUpRight, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { draftArticles, publishedArticles, readingMinutes, type Article } from '../data/articles'
import useDocumentTitle from '../hooks/useDocumentTitle'

// Every article on this page is written by the WomenLiveScores desk and lives
// in src/data/articles.ts. External/aggregated feeds were removed — the site
// publishes original editorial only.
function DeskCard({ article }: { article: Article }) {
  return (
    <article className="group flex flex-col border border-emerald-400/15 bg-[#08281f]/75 p-5 transition-colors hover:border-emerald-300/30 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[9px] font-bold tracking-[.17em] text-emerald-300">{article.kind.toUpperCase()}</span>
        {article.draft && (
          <span className="border border-amber-300/40 px-1.5 py-0.5 text-[9px] font-bold tracking-[.1em] text-amber-200">
            DRAFT
          </span>
        )}
      </div>
      <h3 className="mt-4 text-lg font-medium leading-snug tracking-tight text-white sm:text-xl">
        <Link
          to={`/news/${article.slug}`}
          className="cursor-pointer transition-colors hover:text-amber-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          {article.title}
        </Link>
      </h3>
      <p className="mt-3 text-xs leading-6 text-gray-400">{article.dek}</p>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/5 pt-4 text-[10px] text-gray-500">
        <span className="inline-flex items-center gap-1.5">
          <Clock size={12} />{readingMinutes(article)} min read
        </span>
        <Link
          to={`/news/${article.slug}`}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-semibold text-amber-300 transition-colors hover:text-amber-200"
        >
          Read <ArrowUpRight size={13} />
        </Link>
      </div>
    </article>
  )
}

export default function News() {
  useDocumentTitle('News')

  // Drafts only surface in `npm run dev`. A production build shows published
  // articles alone, so nothing unfinished reaches a reviewer's crawl.
  const deskArticles = useMemo(
    () =>
      (import.meta.env.DEV ? [...publishedArticles, ...draftArticles] : publishedArticles)
        .slice()
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    [],
  )

  return (
    <main className="mx-auto min-h-[calc(100vh-150px)] max-w-6xl px-5 pb-16 pt-12 sm:px-[5vw] sm:pt-16 lg:px-0">
      <p className="mb-3 text-[10px] font-extrabold tracking-[.2em] text-emerald-300">THE LATEST FROM THE GAME</p>
      <h1 className="text-4xl font-medium tracking-tight sm:text-6xl">News<span className="text-amber-300">.</span></h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-gray-400">
        Original stories, round-ups and talking points from across women&apos;s football — written by our own desk.
      </p>

      <section className="mt-10" aria-label="Written by the WomenLiveScores desk">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[10px] font-extrabold tracking-[.2em] text-emerald-300">FROM THE DESK</h2>
          <span className="text-[10px] text-gray-500">Written by our team</span>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {deskArticles.map((article) => (
            <DeskCard key={article.slug} article={article} />
          ))}
        </div>
      </section>
    </main>
  )
}