export const config = {
  matcher: ['/((?!api|_next/static|_next/image|assets|favicon.ico|.*\\..*).*)'],
}

const formatSlugToTitle = (slug: string): string => {
  const cleaned = slug.trim().toLowerCase()
  if (!cleaned || cleaned === 'document' || cleaned === 'verify') {
    return '\u200B'
  }

  return cleaned
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word) => {
      if (['plc', 'ltd', 'bank', 'dbbl', 'ebl', 'mtb', 'ucb', 'ncc', 'ific', 'ab'].includes(word)) {
        return word.toUpperCase()
      }
      return word.charAt(0).toUpperCase() + word.slice(1)
    })
    .join(' ')
}

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

export default async function middleware(request: Request) {
  const url = new URL(request.url)
  const userAgent = request.headers.get('user-agent') || ''

  const isBot = /whatsapp|facebookexternalhit|facebot|telegrambot|slackbot|discordbot|linkedinbot/i.test(
    userAgent
  )

  if (!isBot) {
    return
  }

  const segments = url.pathname.split('/').filter(Boolean)
  const slug = segments[0] || ''
  const titleText = formatSlugToTitle(slug)
  const safeTitle = escapeHtml(titleText)
  const safeUrl = escapeHtml(url.toString())

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${safeUrl}" />
    <meta property="og:title" content="${safeTitle}" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${safeTitle}" />
    <meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate" />
  </head>
  <body></body>
</html>`

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
    },
  })
}