import { readFileSync as file, writeFileSync as write, mkdirSync, readdirSync } from 'node:fs'
import vm from 'node:vm'
import { writePublicSite } from './publish.mjs'
const read = (path) => file(path, 'utf8')
const shared =
  'const icons=' +
  read('assets/icons.json') +
  ';\n' +
  read('src/common.js') +
  '\n' +
  read('src/layout.js')
const { jsonScript, createPage } = vm.runInNewContext(shared + ';({jsonScript,createPage})', {
  URL,
})
const embed = (path) =>
  'data:' +
  { woff2: 'font/woff2', jpeg: 'image/jpeg' }[path.split('.').pop()] +
  ';base64,' +
  file('assets/' + path).toString('base64')
const profile = JSON.parse(read('profile.json'), (key, v) =>
  v === 'asset:abel.jpeg' ? embed('abel.jpeg') : v,
)
if (profile.photo === embed('abel.jpeg')) {
  profile.sculpture = file('assets/abel.points').toString('base64')
} else {
  delete profile.sculpture
}
const fonts = (fontURL) =>
  ['geist', 'space-grotesk', 'jetbrains-mono']
    .map(
      (name) =>
        '@font-face{font-family:' +
        name +
        ';src:url(' +
        fontURL(name + '.woff2') +
        ') format("woff2");font-weight:100 900;font-display:swap}',
    )
    .join('\n')
const styles = (fontURL) => fonts(fontURL) + '\n' + read('src/site.css')
const licenses = readdirSync('licenses')
  .map((k) => read('licenses/' + k))
  .join('\n')
const head =
  '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="9" fill="#b5fa52"/><path d="m7 10 10 10L7 30m12-1h14" stroke="black" stroke-width="4" fill="none"/></svg>',
  ) +
  '">'
const script = (portrait = null) => `
'use strict';
;((bundledPortrait) => {
${shared}
${read('src/portrait.js')}
${read('src/model.js')}
${read('src/page.js')}
})(${jsonScript(portrait)});
`
const page = (stylesheet, client) =>
  head +
  `
<title>%%TITLE%%</title><meta name="description" content="%%DESC%%">
<meta property="og:type" content="profile"><meta property="og:title" content="%%TITLE%%"><meta property="og:description" content="%%DESC%%">
<script type="application/ld+json">%%PERSON%%</script>
${stylesheet}</head>
<body><div id="portfolio">%%PLAIN%%</div><script type="application/json" id="site-data">%%CONTENT%%</script>
${client}
<!-- Font and icon licenses
${licenses.replaceAll('--', '- -')}
-->
</body></html>`
const template = page(`<style>${styles(embed)}</style>`, `<script>${script()}</script>`)
const editor =
  head +
  `
<title>Portfolio editor</title><style>${fonts(embed)}\n${read('src/editor.css')}</style>
</head><body><script>
'use strict';
const template=${jsonScript(template)};
const original=${jsonScript(profile)};
${shared}
${read('src/editor.js')}
</script></body></html>`
mkdirSync('dist', { recursive: true })
write('dist/index.html', createPage(template, profile))
write('dist/editor.html', editor)
console.log('Built dist/index.html and dist/editor.html')
writePublicSite({ profile, page, script, styles, createPage })
