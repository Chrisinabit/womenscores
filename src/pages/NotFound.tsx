import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import useDocumentTitle from '../hooks/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Page not found')

  return (
    <main className="mx-auto flex min-h-[calc(100vh-150px)] max-w-6xl items-center px-5 py-16 sm:px-[5vw] lg:px-0">
      <section className="w-full border border-emerald-400/15 bg-[#08281f]/75 px-6 py-12 text-center sm:px-12 sm:py-16">
        <p className="text-[10px] font-extrabold tracking-[.2em] text-emerald-300">404 · PAGE NOT FOUND</p>
        <h1 className="mt-4 text-4xl font-medium tracking-tight sm:text-6xl">
          This page isn&apos;t in play<span className="text-amber-300">.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-gray-400">
          The link may be outdated, or the page may have moved. Head back and find the latest scores and fixtures.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-amber-300 px-4 py-3 text-xs font-semibold text-[#08281f] transition-colors hover:bg-amber-200"
          >
            <ArrowLeft size={14} /> Home
          </Link>
          <Link
            to="/competitions"
            className="inline-flex items-center gap-2 border border-emerald-300/30 px-4 py-3 text-xs font-semibold text-emerald-200 transition-colors hover:border-amber-300/50 hover:text-amber-200"
          >
            Browse competitions <ArrowUpRight size={14} />
          </Link>
        </div>
      </section>
    </main>
  )
}
