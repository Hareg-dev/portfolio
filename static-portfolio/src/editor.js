const key = 'draft-v1'
const colors = ['violet', 'blue', 'amber', 'teal', 'rose', 'red']
const themes = { signal: 'Signal', glacier: 'Glacier', paper: 'Paper' }
function valid(data) {
  if (!data || !Object.hasOwn(themes, data.design)) return false
  // Older saved drafts predate the point cloud and optional service link.
  if (data.photo === original.photo && original.sculpture) data.sculpture = original.sculpture
  else delete data.sculpture
  if (
    !Object.keys(original).every(
      (k) => k === 'sculpture' || typeof original[k] !== 'string' || typeof data[k] === 'string',
    )
  )
    return false
  if (
    !Array.isArray(data.projects) ||
    !data.projects.length ||
    data.projects.some(
      (item) =>
        !item ||
        !colors.includes(item.style) ||
        Object.keys(original.projects[0]).some(
          (k) => k !== 'service' && typeof item[k] !== 'string',
        ) ||
        (item.service != null && typeof item.service !== 'string'),
    )
  )
    return false
  return ['skillGroups', 'experience'].every(
    (k, i) =>
      Array.isArray(data[k]) &&
      data[k].every(
        (row) =>
          Array.isArray(row) &&
          row.length === (i ? 4 : 2) &&
          row.every((v) => typeof v === 'string'),
      ),
  )
}
let draft = structuredClone(original)
try {
  const cached = JSON.parse(read(key))
  if (valid(cached)) draft = cached
} catch {}
let tab = 'home',
  project = 0,
  updateTimer,
  msgTimer
const tabs = {
  home: 'Profile',
  projects: 'Projects',
  about: 'About',
  experience: 'Experience',
  contact: 'Contact',
}
document.body.insertAdjacentHTML(
  'beforeend',
  `
  <header>
    <h1><span>&gt;_</span> Portfolio editor</h1>
    <div class="buttons">
      <small id="saved" role="status"></small>
      <button id="import">Import</button><input id="file" type="file" accept=".json,.html" hidden>
      <button id="json">Save JSON</button>
      <button id="download" class="accent">Download HTML ↓</button>
    </div>
  </header>
  <main>
    <aside>
      <nav>${Object.entries(tabs)
        .map(([id, title]) => `<button data-tab="${id}">${title}</button>`)
        .join('')}</nav>
      <form id="fields"></form>
      <div class="bottom"><p>Changes stay in this browser. Download HTML to keep a copy of your site. Import the HTML or JSON file to resume editing.</p>
      <button id="reset">Restore original</button></div>
    </aside>
    <section>
      <div class="toolbar"><strong>Live preview</strong><div class="buttons"><button data-mode="full" aria-pressed="true">Full width</button><button data-mode="mobile" aria-pressed="false">Phone</button></div></div>
      <div class="screen"><iframe title="Portfolio preview" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-downloads"></iframe></div>
    </section>
    <button id="swap">Preview</button>
  </main>`,
)
const frame = one('iframe'),
  form = one('form')
const pathParts = (key) => key.split('.')
function get(key) {
  return pathParts(key).reduce((a, b) => a[b], draft)
}
function put(key, value) {
  const parts = pathParts(key),
    last = parts.pop()
  parts.reduce((parent, k) => parent[k], draft)[last] = value
}
const field = (label, path, type = 'text', length = 0) => {
  const value = text(get(path))
  const attrs = `data-key="${path}" name="${path}" ${length ? 'maxlength="' + length + '"' : ''}`
  return `<label>${label}${typeof type === 'number' ? `<textarea ${attrs} rows="${type}">${value}</textarea>` : `<input ${attrs} type="${type}" value="${value}">`}</label>`
}
const button = (label, action, extra = '') =>
  `<button type="button" data-do="${action}" ${extra}>${label}</button>`
const select = (label, options, chosen, attr) =>
  `<label>${label}<select ${attr}>${options.map((opt, i) => `<option value="${i}" ${i === chosen ? 'selected' : ''}>${text(opt)}</option>`).join('')}</select></label>`
function home() {
  return `<h2>Choose a template</h2>
    <div class="themes">${Object.entries(themes)
      .map(
        ([id, name]) =>
          `<button type="button" aria-pressed="${draft.design === id}" data-theme="${id}"><span>Aa<span>.</span></span>${name}</button>`,
      )
      .join('')}</div>
    <h2>Introduction</h2>
    ${field('Full name', 'name', 'text', 60)}
    ${field('Role', 'role', 'text', 90)}
    ${field('Availability', 'status', 'text', 100)}
    ${field('Short introduction', 'intro', 4)}`
}
function projects() {
  const k = 'projects.' + project + '.'
  return `<h2>Selected projects</h2>
    <p>The first three projects appear on the homepage. Choose a project to edit its details or move it up the list.</p>
    ${select(
      'Project',
      draft.projects.map((v, i) => i + 1 + '. ' + v.title),
      project,
      'id="picker"',
    )}
    <div class="buttons group">${button('↑ Up', 'up', project ? '' : 'disabled')}${button('↓ Down', 'down', project === draft.projects.length - 1 ? 'disabled' : '')}${button('+ Add', 'add')}${button('Remove', 'remove', draft.projects.length === 1 ? 'disabled' : '')}</div>
    ${field('Project name', k + 'title', 'text', 50)}
    ${select(
      'Cover',
      colors.map((s) => s[0].toUpperCase() + s.slice(1)),
      colors.indexOf(get(k + 'style')),
      'id="color"',
    )}
    ${field('Category', k + 'label')}${field('Status', k + 'status')}
    ${field('Short summary', k + 'summary', 3)}${field('Project details', k + 'body', 8)}
    ${field('Tools, separated by commas', k + 'tools')}${field('Repository or live URL', k + 'url', 'url')}
    ${field('Service or signup URL (optional)', k + 'service', 'url')}
    <p>Leave both URLs empty to offer an email inquiry.</p>`
}
function about() {
  return `<h2>About me</h2>${field('Biography', 'about', 9)}
    <label>Portrait<input type="file" id="picture" accept="image/jpeg,image/png,image/webp"></label>
    <div class="buttons group">${button(draft.photo ? 'Hide portrait' : 'Use original portrait', 'photo')}</div>
    <p>The 3D portrait was built from the original photo. Replacing it shows your new image in About and switches the 3D gallery to abstract shapes.</p>
    <h2>Skills</h2>${draft.skillGroups.map((item, i) => `<fieldset>${field('Group', 'skillGroups.' + i + '.0')}${field('Skills', 'skillGroups.' + i + '.1', 2)}${button('Remove', 'remove-skill', 'data-id="' + i + '"')}</fieldset>`).join('')}
    ${button('Add skill group', 'add-skill')}`
}
function experience() {
  return `<h2>Experience</h2>${draft.experience
    .map(
      (
        item,
        i,
      ) => `<fieldset>${field('Organization or event', 'experience.' + i + '.1')}${field('Role or subtitle', 'experience.' + i + '.2')}${field('Description', 'experience.' + i + '.3', 4)}
    ${button('Remove', 'remove-event', 'data-id="' + i + '" ' + (draft.experience.length === 1 ? 'disabled' : ''))}</fieldset>`,
    )
    .join('')}${button('Add experience', 'add-event')}`
}
function contact() {
  return `<h2>Get in touch</h2>${field('Invitation', 'contactIntro', 4)}${field('Email address', 'email', 'email')}
    <h2>Profile links</h2><p>Paste complete links beginning with https://. Clear any profile you want to hide.</p>
    ${field('GitHub', 'github', 'url')}${field('LinkedIn', 'linkedin', 'url')}${field('Twitter / X', 'twitter', 'url')}`
}
function notice(msg) {
  one('#saved').textContent = msg
  clearTimeout(msgTimer)
  msgTimer = setTimeout(() => (one('#saved').textContent = ''), 4500)
}
function refresh() {
  clearTimeout(updateTimer)
  const item = tab === 'projects' ? project : -1
  const section =
    `<script>
    if(location.href==='about:srcdoc'){
      document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
        e.preventDefault();document.querySelector(a.getAttribute('href'))?.scrollIntoView()
      }))
    }
    document.fonts.ready.then(()=>{
      const n=${item}
      if(n>=3)document.querySelector('.more')?.click()
      const dest=n<0?document.getElementById('${tab}'):document.querySelectorAll('.project-card')[n]
      dest?.scrollIntoView({behavior:'instant',block:n<0?'start':'center'})
    })
  </scr` + 'ipt>'
  frame.srcdoc = createPage(template, draft).replace('</body>', () => section + '</body>')
}
function persist(delay = 0) {
  const ok = save(key, JSON.stringify(draft))
  notice(ok ? 'Draft saved locally' : 'Save a copy with Download HTML')
  clearTimeout(updateTimer)
  updateTimer = setTimeout(refresh, delay)
}
function controls() {
  all('[data-tab]').forEach((el) => el.setAttribute('aria-pressed', String(el.dataset.tab === tab)))
  form.innerHTML = { home, projects, about, experience, contact }[tab]()
}
function nav(next) {
  tab = next
  controls()
  one('aside').scrollTop = 0
  refresh()
}
all('[data-tab]').forEach((btn) => (btn.onclick = () => nav(btn.dataset.tab)))
all('[data-mode]').forEach(
  (btn) =>
    (btn.onclick = () => {
      all('[data-mode]').forEach((el) => el.setAttribute('aria-pressed', String(el === btn)))
      frame.classList.toggle('mobile', btn.dataset.mode === 'mobile')
    }),
)
form.onsubmit = (event) => event.preventDefault()
form.oninput = ({ target }) => {
  if (!target.dataset.key) return
  put(target.dataset.key, target.value)
  if (target.dataset.key.endsWith('.title'))
    one('#picker').options[project].textContent = project + 1 + '. ' + target.value
  persist(380)
}
form.onchange = ({ target }) => {
  if (target.id === 'picker') {
    project = Number(target.value)
    nav('projects')
  }
  if (target.id === 'color') {
    draft.projects[project].style = colors[Number(target.value)]
    persist()
  }
  if (target.id === 'picture' && target.files.length) {
    const file = target.files[0]
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
      return alert('Choose a JPEG, PNG or WebP portrait.')
    const reader = new FileReader()
    reader.onload = () => {
      draft.photo = reader.result
      delete draft.sculpture
      controls()
      persist()
    }
    reader.readAsDataURL(file)
  }
}
form.onclick = (event) => {
  const btn = event.target.closest('button')
  if (!btn) return
  const op = btn.dataset.do
  if (btn.dataset.theme) draft.design = btn.dataset.theme
  if (op === 'add') {
    draft.projects.push({
      title: 'New project',
      label: 'Project',
      summary: '',
      body: '',
      tools: '',
      status: '',
      style: colors[draft.projects.length % colors.length],
      url: '',
      service: '',
    })
    project = draft.projects.length - 1
  }
  if (op === 'remove' && draft.projects.length > 1) {
    if (!confirm('Remove this project from the draft?')) return
    draft.projects.splice(project, 1)
    project = Math.min(project, draft.projects.length - 1)
  }
  if (op === 'up' || op === 'down') {
    const to = project + (op === 'up' ? -1 : 1)
    draft.projects.splice(to, 0, draft.projects.splice(project, 1)[0])
    project = to
  }
  if (op === 'photo') {
    draft.photo = draft.photo ? '' : original.photo
    if (draft.photo) draft.sculpture = original.sculpture
    else delete draft.sculpture
  }
  if (op === 'add-skill') draft.skillGroups.push(['New group', ''])
  if (op === 'add-event') draft.experience.push(['layers', 'New experience', '', ''])
  if (op === 'remove-event' && draft.experience.length > 1)
    draft.experience.splice(Number(btn.dataset.id), 1)
  if (op === 'remove-skill') draft.skillGroups.splice(Number(btn.dataset.id), 1)
  controls()
  persist()
  if (op === 'add-event' || op === 'add-skill') one('fieldset:last-of-type input').focus()
  if (op === 'add') one('[data-key$=".title"]').focus()
}
function download(name, contents, mime) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([contents], { type: mime }))
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 20000)
}
one('#download').onclick = () => {
  if (!draft.name.trim()) {
    nav('home')
    one('[name=name]').focus()
    return alert('Enter a display name.')
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) {
    nav('contact')
    return alert('Enter a valid email address.')
  }
  if (['github', 'linkedin', 'twitter'].some((k) => draft[k] && !httpLink(draft[k]))) {
    nav('contact')
    return alert('Enter valid profile URLs or leave the fields empty.')
  }
  const bad = draft.projects.findIndex(
    (v) => !v.title.trim() || (v.url && !httpLink(v.url)) || (v.service && !httpLink(v.service)),
  )
  if (bad >= 0) {
    project = bad
    nav('projects')
    return alert('Check the project name and URL.')
  }
  download('index.html', createPage(template, draft), 'text/html')
}
one('#json').onclick = () =>
  download('profile.json', JSON.stringify(draft, null, 2), 'application/json')
one('#import').onclick = () => one('#file').click()
one('#file').onchange = async ({ target }) => {
  if (!target.files.length) return
  const file = target.files[0]
  target.value = ''
  try {
    const content = await file.text()
    const embedded = content.match(
      /<script type="application\/json" id="site-data">([\s\S]*?)<\/script>/,
    )
    const data = JSON.parse(embedded ? embedded[1] : content)
    if (data.photo === 'asset:abel.jpeg') data.photo = original.photo
    if (!valid(data)) throw new Error()
    if (!confirm('Replace your current draft with this file?')) return
    draft = data
    project = 0
    nav('home')
    persist()
  } catch {
    alert('Choose a profile JSON or portfolio HTML exported from this editor.')
  }
}
one('#reset').onclick = () => {
  if (!confirm('Replace your draft with the original portfolio?')) return
  draft = structuredClone(original)
  project = 0
  nav('home')
  persist()
}
one('#swap').onclick = () => {
  const show = document.body.classList.toggle('show-site')
  one('#swap').textContent = show ? 'Edit' : 'Preview'
}
nav('home')
