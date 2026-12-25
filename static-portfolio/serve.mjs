import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
const live = process.argv.includes('--live') ? await import('./live.mjs') : null
const routes = new Map([
  ['/', 'index'],
  ['/index.html', 'index'],
  ['/editor.html', 'editor'],
  ['/editor', 'editor'],
])
createServer(async (req, res) => {
  const route = req.url.split('?')[0]
  if (live && route === '/__version') {
    try {
      res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' }).end(await live.version())
    } catch {
      res.end()
    }
    return
  }
  const page = routes.get(route)
  if (!page) {
    res.writeHead(404).end('Not found')
    return
  }
  try {
    let html = await readFile('dist/' + page + '.html', 'utf8')
    if (live && page === 'index') html = await live.inject(html)
    res
      .writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' })
      .end(html)
  } catch {
    res.writeHead(500).end('Run npm run build to create the HTML files.')
  }
}).listen(Number(process.env.PORT || 3000), '0.0.0.0')
