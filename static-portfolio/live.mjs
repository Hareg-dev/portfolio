// Development only. The exported HTML and the visual editor stay independent.
import { watch } from 'node:fs'
import { stat } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
const run = promisify(execFile)
let timer
let building = false
let pending = false
async function rebuild() {
  if (building) {
    pending = true
    return
  }
  building = true
  try {
    await run(process.execPath, ['build.mjs'])
  } catch (error) {
    console.error(error.message)
  } finally {
    building = false
    if (pending) {
      pending = false
      rebuild()
    }
  }
}
for (const dir of ['.', 'src', 'assets']) {
  watch(dir, (_, filename) => {
    if (
      dir === '.' &&
      !['profile.json', 'build.mjs', 'publish.mjs', 'vercel.json'].includes(filename)
    )
      return
    clearTimeout(timer)
    timer = setTimeout(rebuild, 175)
  })
}
export async function version() {
  return String((await stat('dist/index.html')).mtimeMs)
}
export async function inject(html) {
  const stamp = await version()
  const script = `<script>
  (() => {
    const original = "${stamp}"
    async function refresh() {
      if (document.hidden) return
      try {
        const response = await fetch('/__version', { cache: 'no-store' })
        if (!response.ok) return
        const version = await response.text()
        if (/^[0-9.]+$/.test(version) && version !== original) location.reload()
      } catch {}
    }
    setInterval(refresh, 1600)
    document.addEventListener('visibilitychange', refresh)
  })()
  </script>`
  return html.replace('</body>', script + '</body>')
}
