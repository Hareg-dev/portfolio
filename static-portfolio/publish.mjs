// Production uses the same markup as the offline export. The editor is kept in dist/.
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs'

export function writePublicSite({ profile, page, script, styles, createPage }) {
  mkdirSync('public/assets', { recursive: true })
  const emitted = new Set()
  function asset(name, ext, bytes) {
    const digest = createHash('sha256').update(bytes).digest('hex').slice(0, 16)
    const filename = name + '-' + digest + '.' + ext
    emitted.add(filename)
    writeFileSync('public/assets/' + filename, bytes)
    return filename
  }
  const { sculpture, ...data } = profile
  const photo = /^data:image\/(jpeg|png|webp);base64,([a-zA-Z0-9+/=]+)$/.exec(data.photo)
  if (photo) {
    data.photo = './assets/' + asset('portrait', photo[1], Buffer.from(photo[2], 'base64'))
  }
  const css = styles((name) =>
    asset(name.replace(/\.woff2$/, ''), 'woff2', readFileSync('assets/' + name)),
  )
  const stylesheet = asset('style', 'css', css)
  // Let the browser paint the static portfolio before decoding the interactive model.
  const client = asset('portfolio', 'js', script(sculpture))
  const template = page(
    '<link rel="stylesheet" href="./assets/' + stylesheet + '">',
    '<script defer src="./assets/' + client + '"></script>',
  )
  writeFileSync('public/index.html', createPage(template, data))
  writeFileSync('public/robots.txt', 'User-agent: *\nAllow: /\n')
  writeFileSync(
    'public/404.html',
    `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Page not found</title>
<link rel="stylesheet" href="/assets/${stylesheet}">
<style>main{min-height:100svh;display:grid;place-content:center;justify-items:start;gap:22px;padding:8vw}
strong{font:500 1.1rem var(--mono);color:var(--accent)}</style></head>
<body><main><strong>404</strong><h2>Page not found<span class="dot">.</span></h2>
<a class="btn" href="/">Back to portfolio</a></main></body></html>\n`,
  )
  // Netlify also applies this file to manual uploads, which skip netlify.toml.
  const { headers } = JSON.parse(readFileSync('vercel.json', 'utf8'))
  const rules = headers.map(({ source, headers }) =>
    [
      source.replace('(.*)', '*'),
      ...headers.map(({ key, value }) => '  ' + key + ': ' + value),
    ].join('\n'),
  )
  writeFileSync('public/_headers', rules.join('\n\n') + '\n')

  for (const filename of readdirSync('public/assets')) {
    if (emitted.has(filename)) continue
    if (
      /^(style|portfolio|portrait|geist|jetbrains-mono|space-grotesk)-[a-f0-9]{16}\.(css|js|jpeg|png|webp|woff2)$/.test(
        filename,
      )
    ) {
      unlinkSync('public/assets/' + filename)
    } else throw Error('Unexpected file in public/assets/ ' + filename)
  }
  const allowed = ['index.html', 'assets', '_headers', '404.html', 'robots.txt']
  for (const name of readdirSync('public')) {
    if (!allowed.includes(name)) throw Error('Unexpected file in public/ ' + name)
  }
  console.log('Built public/ for Netlify and Vercel')
}
