import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, CalendarDays, Clock, PenLine } from 'lucide-react'
import { articleJsonLd, formatArticleDate, getArticle, readingMinutes, type ArticleBlock } from '../data/articles'
import { brandName, contactEmail } from '../data/site'
import useDocumentTitle from '../hooks/useDocumentTitle'
import useRobots from '../hooks/useRobots'
import useStructuredData from '../hooks/useStructuredData'
import NotFound from './NotFound'

// Copy supports one inline convention: [label](/internal-path) or [label](https://…).
// Anything else — including the [bracketed] fill-in slots in a draft — renders as text.
const inlineLink = /\[([^\]]+)\]\(([^)]+)\)/g

const linkClass =
  'text-amber-300 underline decoration-amber-300/40 underline-offset-2 transition-colors hover:text-amber-200'

function RichText({ text }: { text: string }) {
  const parts: Array<string | { label: string; href: string }> = []
  let cursor = 0

  for (const match of text.matchAll(inlineLink)) {
    const start = match.index ?? 0
    if (start > cursor) parts.push(text.slice(cursor, start))
    parts.push({ label: match[1], href: match[2] })
    cursor = start + match[0].length
  }

  if (cursor < text.length) parts.push(text.slice(cursor))

  return (
    <>
      {parts.map((part, index) => {
        if (typeof part === 'string') return <span key={index}>{part}</span>

        return part.href.startsWith('/') ? (
          <Link key={index} to={part.href} className={linkClass}>
            {part.label}
          </Link>
        ) : (
          <a key={index} href={part.href} target="_blank" rel="noreferrer" className={linkClass}>
            {part.label}
          </a>
        )
      })}
    </>
  )
}

function Block({ block }: { block: ArticleBlock }) {
  if (block.type === 'heading') {
    return <h2 className="pt-4 text-lg font-medium text-white sm:text-xl">{block.text}</h2>
  }

  if (block.type === 'list') {
    return (
      <ul className="list-disc space-y-2 pl-5 marker:text-emerald-300/60">
        {block.items.map((item) => (
          <li key={item}>
            <RichText text={item} />
          </li>
        ))}
      </ul>
    )
  }

  if (block.type === 'quote') {
    return (
      <blockquote className="border-l-2 border-amber-300/50 pl-5 text-base leading-8 text-emerald-50/90">
        <RichText text={block.text} />
        {block.attribution && (
          <footer className="mt-2 text-[11px] not-italic text-gray-500">— {block.attribution}</footer>
        )}
      </blockquote>
    )
  }

  return (
    <p>
      <RichText text={block.text} />
    </p>
  )
}

export default function Article() {
  const { slug } = useParams()
  const article = slug ? getArticle(slug) : undefined
  const isDraft = article?.draft === true

  useDocumentTitle(article?.title ?? 'Article')
  useRobots(isDraft)

  const jsonLd = useMemo(() => (article ? articleJsonLd(article) : null), [article])

  useStructuredData('article-jsonld', jsonLd)

  if (!article) return <NotFound />

  return (
    <main className="mx-auto min-h-[calc(100vh-150px)] max-w-6xl px-5 pb-16 pt-12 sm:px-[5vw] sm:pt-16 lg:px-0">
      <nav aria-label="Breadcrumb" className="mb-8">
        <Link to="/news" className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[.14em] text-gray-400 transition-colors hover:text-amber-300">
          <ArrowLeft size={13} /> THE LATEST
        </Link>
      </nav>

      <article className="mx-auto max-w-3xl">
        {isDraft && (
          <div role="status" className="mb-6 border border-amber-300/40 bg-amber-300/5 px-4 py-3 text-xs leading-6 text-amber-200">
            <strong className="font-semibold">Draft — not published.</strong> This page is hidden from the news list, left
            out of the sitemap and carries a noindex tag. Replace the [bracketed] facts, then remove{' '}
            <code className="text-amber-100">draft: true</code> in{' '}
            <code className="text-amber-100">src/data/articles.ts</code>.
          </div>
        )}

        <p className="text-[10px] font-extrabold tracking-[.2em] text-emerald-300">
          {article.kind.toUpperCase()}
          {article.competition && <span className="text-emerald-300/60"> · {article.competition.label}</span>}
        </p>

        <h1 className="mt-3 text-3xl font-medium leading-tight tracking-tight sm:text-5xl">{article.title}</h1>
        <p className="mt-4 text-sm leading-7 text-gray-400 sm:text-base sm:leading-8">{article.dek}</p>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-white/5 py-4 text-[10px] text-gray-500">
          <span className="inline-flex items-center gap-1.5">
            <PenLine size={12} className="text-emerald-300/70" />{article.author}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays size={12} className="text-emerald-300/70" />
            <time dateTime={article.publishedAt}>{formatArticleDate(article.publishedAt)}</time>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock size={12} className="text-emerald-300/70" />{readingMinutes(article)} min read
          </span>
          {article.updatedAt && <span>Updated {formatArticleDate(article.updatedAt)}</span>}
        </div>

        <div className="mt-8 space-y-5 text-sm leading-8 text-gray-300 sm:text-base sm:leading-9">
          {article.body.map((block, index) => (
            <Block key={index} block={block} />
          ))}
        </div>

        <footer className="mt-12 space-y-4 border-t border-white/5 pt-6 text-xs leading-6 text-gray-500">
          {article.competition?.slug && (
            <Link
              to={`/competitions/${article.competition.slug}`}
              className="inline-flex items-center gap-1.5 font-semibold text-amber-300 transition-colors hover:text-amber-200"
            >
              {article.competition.label} scores, fixtures and TV listings <ArrowUpRight size={13} />
            </Link>
          )}
          <p>
            Spotted something wrong? Email{' '}
            <a href={`mailto:${contactEmail}?subject=Correction%20request`} className={linkClass}>
              {contactEmail}
            </a>{' '}
            with the detail and we will correct it. {brandName} is independent and unofficial — not affiliated with any
            league, club or broadcaster.
          </p>
        </footer>
      </article>
    </main>
  )
}
