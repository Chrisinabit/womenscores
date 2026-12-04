/**
 * Turns each published article into a real HTML file under dist/news/<slug>/,
 * built from the shell index.html plus the server-rendered article markup and
 * per-article head tags.
 *
 * Run order:
 *   vite build                                        → dist/
 *   vite build --ssr scripts/prerender-entry.tsx      → .prerender/
 *   node scripts/prerender.mjs                        → this file
 *
 * `npm run build:prerender` does all three.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const dist = path.resolve('dist')
const entry = path.resolve('.prerender/prerender-entry.js')

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

// Every replacement is asserted: if the shell's head ever changes shape, this
// fails the build instead of silently shipping a page with a stale canonical.
function replaceOnce(html, pattern, replacement, label) {
  if (!pattern.test(html)) {
    throw new Error(`prerender: could not find ${label} in dist/index.html`)
  }

  return html.replace(pattern, replacement)
}

const shell = await readFile(path.join(dist, 'index.html'), 'utf8')
const { prerenderArticles } = await import(pathToFileURL(entry).href)
const pages = prerenderArticles()

if (pages.length === 0) {
  console.log('prerender: no published articles — nothing to do')
  process.exit(0)
}

for (const page of pages) {
  const title = escapeHtml(page.title)
  const description = escapeHtml(page.description)

  let html = shell

  html = replaceOnce(html, /<title>[\s\S]*?<\/title>/, `<title>${title}</title>`, 'title')
  html = replaceOnce(html, /(<meta\s+name="description"\s+content=")[\s\S]*?(")/, `$1${description}$2`, 'meta description')
  html = replaceOnce(html, /(<link rel="canonical" href=")[\s\S]*?(")/, `$1${page.canonical}$2`, 'canonical')

  html = replaceOnce(html, /(<meta property="og:type" content=")[\s\S]*?(")/, '$1article$2', 'og:type')
  html = replaceOnce(html, /(<meta property="og:title" content=")[\s\S]*?(")/, `$1${title}$2`, 'og:title')
  html = replaceOnce(html, /(<meta\s+property="og:description"\s+content=")[\s\S]*?(")/, `$1${description}$2`, 'og:description')
  html = replaceOnce(html, /(<meta property="og:url" content=")[\s\S]*?(")/, `$1${page.canonical}$2`, 'og:url')

  html = replaceOnce(html, /(<meta name="twitter:title" content=")[\s\S]*?(")/, `$1${title}$2`, 'twitter:title')
  html = replaceOnce(html, /(<meta\s+name="twitter:description"\s+content=")[\s\S]*?(")/, `$1${description}$2`, 'twitter:description')

  html = replaceOnce(html, /<div id="root"><\/div>/, `<div id="root">${page.html}</div>`, '#root')

  const head = [
    `<meta property="article:published_time" content="${page.publishedAt}" />`,
    `<meta property="article:author" content="${escapeHtml(page.author)}" />`,
    `<script type="application/ld+json" id="article-jsonld">${page.jsonLd}</script>`,
  ].join('\n    ')

  html = replaceOnce(html, /<\/head>/, `    ${head}\n  </head>`, '</head>')

  const outDir = path.join(dist, 'news', page.slug)
  await mkdir(outDir, { recursive: true })
  await writeFile(path.join(outDir, 'index.html'), html)
  console.log(`prerender: wrote /news/${page.slug}`)
}

// Only add the rewrite when there are real files to serve. Without this guard a
// plain `vite build` would 200 an empty page for every article URL.
const redirectsPath = path.join(dist, '_redirects')
const existing = await readFile(redirectsPath, 'utf8').catch(() => '')
const rule = '/news/:slug  /news/:slug/index.html  200'

if (!existing.includes('/news/:slug')) {
  const body = existing.trim() === '' ? `${rule}\n/* /index.html 200\n` : `${rule}\n${existing}`
  await writeFile(redirectsPath, body)
  console.log('prerender: added the /news/:slug rewrite to dist/_redirects')
}

console.log(`prerender: done — ${pages.length} article page(s)`)
