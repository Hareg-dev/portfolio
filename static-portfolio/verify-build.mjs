// Run after a clean checkout with npm test. No test framework or network required.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { Script } from 'node:vm'

const read = (path) => readFileSync(path, 'utf8')
const config = JSON.parse(read('vercel.json'))
const netlify = read('netlify.toml')
assert.equal(config.outputDirectory, 'public')
assert.equal(config.buildCommand, 'npm run build')
assert.match(netlify, /^\s*publish\s*=\s*"public"\s*$/m)
assert.match(netlify, /^\s*command\s*=\s*"npm run build"\s*$/m)
assert.deepEqual(readdirSync('public').sort(), [
  '404.html',
  '_headers',
  'assets',
  'index.html',
  'robots.txt',
])

const html = read('public/index.html')
const data = JSON.parse(html.match(/id="site-data">([^<]+)/)[1])
const original = JSON.parse(read('profile.json'))
assert.equal(data.name, original.name)
assert.deepEqual(data.projects, original.projects)
assert(!html.includes('__version') && !html.includes('editor.html'))
assert(!html.includes('%%PLAIN%%'))
assert.match(html, /<script defer src="\.\/assets\/portfolio-/)

const assets = readdirSync('public/assets')
const get = (prefix) => read('public/assets/' + assets.find((name) => name.startsWith(prefix)))
const css = get('style-')
const js = get('portfolio-')
new Script(js)
const offline = read('dist/index.html')
const editor = read('dist/editor.html')
for (const file of [offline, editor]) {
  new Script(file.match(/<script>([\s\S]*?)<\/script>/)[1])
}
if (original.photo === 'asset:abel.jpeg') {
  const model = readFileSync('assets/abel.points').toString('base64')
  for (const page of [js, offline, editor]) assert(page.includes(model))
  assert(!html.includes(model))
}

const refs = new Set()
for (const page of [html, read('public/404.html')]) {
  for (const [, name] of page.matchAll(/(?:src|href)="\.?\/assets\/([^"]+)"/g)) refs.add(name)
}
for (const [, name] of css.matchAll(/url\(([^)]+\.woff2)\)/g)) refs.add(name)
assert.deepEqual([...refs].sort(), assets.sort())
for (const name of assets) {
  const bytes = readFileSync('public/assets/' + name)
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 16)
  assert(bytes.length && name.includes('-' + hash + '.'), 'Stale asset ' + name)
}
console.log(
  'Verified both hosting configurations, public files, project data, scripts, and asset references.',
)
