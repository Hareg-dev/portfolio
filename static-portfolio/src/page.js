const p = JSON.parse(one('#site-data').textContent)
const root = document.documentElement
const editing = window !== window.parent
root.dataset.design = p.design
root.dataset.mode =
  (!editing && read('mode-' + p.design)) || (p.design === 'paper' ? 'light' : 'dark')
const { navigation, brand, tags, emailHref } = portfolioLayout(p)
const mode = one('.mode')
function setMode() {
  const light = root.dataset.mode === 'light'
  mode.innerHTML = icons[light ? 'moon' : 'sun']
  mode.title = 'Switch to ' + (light ? 'dark' : 'light') + ' mode'
  mode.setAttribute('aria-label', mode.title)
}
mode.onclick = () => {
  root.dataset.mode = root.dataset.mode === 'light' ? 'dark' : 'light'
  setMode()
  if (!editing) save('mode-' + p.design, root.dataset.mode)
}
setMode()
function fitHeading() {
  const elem = one('h1')
  elem.style.removeProperty('font-size')
  const widest = Math.max(...all('h1>span').map((e) => e.offsetWidth))
  if (widest > elem.clientWidth)
    elem.style.fontSize =
      (Number.parseFloat(getComputedStyle(elem).fontSize) * elem.clientWidth) / widest + 'px'
}
document.fonts.ready.then(fitHeading)
new ResizeObserver(fitHeading).observe(one('.intro-copy'))
const menu = one('.menu')
function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  one('.bar').classList.toggle('open', open)
  menu.innerHTML = icons[open ? 'x' : 'menu']
}
menu.onclick = () => showMenu(menu.getAttribute('aria-expanded') === 'false')
document.addEventListener('click', (ev) => {
  if (!ev.composedPath().includes(menu) && menu.getAttribute('aria-expanded') === 'true')
    showMenu(false)
})
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    showMenu(false)
    menu.focus()
  }
})
one('.bar').addEventListener('focusout', (ev) => {
  if (ev.relatedTarget && !one('.bar').contains(ev.relatedTarget)) showMenu(false)
})
function matchNav() {
  let active = 'home'
  for (const id in navigation)
    if (one('#' + id).getBoundingClientRect().top < innerHeight * 0.24) active = id
  for (const link of all('nav a'))
    link.hash === '#' + active
      ? link.setAttribute('aria-current', 'location')
      : link.removeAttribute('aria-current')
}
window.addEventListener('scroll', matchNav, { passive: true })
matchNav()
const more = one('.more')
if (more)
  more.onclick = () => {
    const expand = more.getAttribute('aria-expanded') !== 'true'
    more.setAttribute('aria-expanded', String(expand))
    more.innerHTML = expand
      ? 'Show featured ' + icons['arrow-up']
      : 'View all projects ' + icons['arrow-right']
    for (const el of all('.project-card').slice(3)) el.hidden = !expand
    if (one('.archive')) one('.archive').hidden = !expand
    if (expand) {
      all('.project-card')[3].scrollIntoView({ block: 'center' })
      if (more.matches(':focus-visible')) all('.project-card')[3].focus({ preventScroll: true })
    } else one('#projects').scrollIntoView()
  }
const modal = one('dialog')
let current = 0
function openProject(index) {
  current = (index + p.projects.length) % p.projects.length
  const item = p.projects[current]
  const url = httpLink(item.url)
  const service = httpLink(item.service)
  const ask = emailHref + '?subject=' + encodeURIComponent('About ' + item.title)
  one('.dialog-body').innerHTML = `
    <div class="dialog-top"><span>${text(item.label)}</span>
      <button type="button" aria-label="Close project" class="icon-btn close">${icons.x}</button>
    </div>
    ${brand(item)}
    <div class="content">
      <h2 id="detail-title">${text(item.title)}</h2>
      <div class="tags">${item.status ? `<span class="project-state">${text(item.status)}</span>` : ''}${tags(item.tools)}</div>
      <p class="description">${text(item.body || item.summary)}</p>
      <div class="links">
        ${service ? `<a class="btn" target="_blank" rel="noopener noreferrer" href="${text(service)}">Get ${text(item.title)} ${icons.globe}</a>` : ''}
        ${url ? `<a class="${service ? 'textlink' : 'btn'}" href="${text(url)}" target="_blank" rel="noopener noreferrer">${url.includes('github.com/') ? 'View on GitHub' : 'View project'} ${icons['arrow-up-right']}</a>` : ''}
        ${service && url ? '' : `<a class="${url || service ? 'textlink' : 'btn'}" href="${ask}">Ask about ${url || service ? 'it' : text(item.title)} ${icons.mail}</a>`}
      </div>
    </div>
    ${p.projects.length > 1 ? `<div class="pager"><button class="textlink prev">${icons['arrow-left']} Previous</button><span>${current + 1} / ${p.projects.length}</span><button class="textlink next">Next ${icons['arrow-right']}</button></div>` : ''}
  `
  one('.close').onclick = () => modal.close()
  if (p.projects.length > 1) {
    one('.prev').onclick = () => openProject(current - 1)
    one('.next').onclick = () => openProject(current + 1)
  }
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
  one('.close').focus({ preventScroll: true })
}
all('.project-card').forEach(
  (card) =>
    (card.onclick = (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return
      event.preventDefault()
      openProject(Number(card.dataset.index))
    }),
)
modal.onkeydown = (e) => {
  if (e.key === 'ArrowRight') openProject(current + 1)
  if (e.key === 'ArrowLeft') openProject(current - 1)
}
modal.onclick = (e) => {
  if (e.target === modal) {
    const b = modal.getBoundingClientRect()
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      modal.close()
  }
}
let copied
one('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(p.email)
    one('#copy').innerHTML = icons.check
    one('#feedback').textContent = 'Email copied'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(one('.contact-line a'))
    getSelection().removeAllRanges()
    getSelection().addRange(range)
    one('#feedback').textContent = 'Use Copy to save the selected email'
  }
  clearTimeout(copied)
  copied = setTimeout(() => {
    one('#copy').innerHTML = icons.copy
    one('#feedback').textContent = ''
  }, 2600)
}
root.classList.add('interactive')
requestAnimationFrame(() => {
  try {
    mountModel(one('.visual'), p.sculpture || bundledPortrait)
    if (!one('.visual').hidden) root.classList.add('model-ready')
  } catch {
    one('.visual').hidden = true
  }
})
