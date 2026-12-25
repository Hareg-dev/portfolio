function text(value = '') {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
}
function jsonScript(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c')
}
function httpLink(s) {
  try {
    if (/^https?:\/\//i.test(s)) return new URL(s).href
  } catch {}
  return ''
}
function createPage(html, p) {
  const links = [
    ['GitHub', p.github],
    ['LinkedIn', p.linkedin],
    ['X', p.twitter],
  ].filter(([, url]) => httpLink(url))
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: p.name,
    jobTitle: p.role,
    description: p.intro,
    sameAs: links.map(([, url]) => httpLink(url)),
  }
  const vars = {
    TITLE: text(p.name + ' — ' + p.role),
    DESC: text(p.intro),
    CONTENT: jsonScript(p),
    PERSON: jsonScript(person),
    PLAIN: portfolioLayout(p).render(),
  }
  return html.replace(/%%(TITLE|DESC|CONTENT|PLAIN|PERSON)%%/g, (_, k) => vars[k])
}
function one(sel, parent = document) {
  return parent.querySelector(sel)
}
function all(sel, parent = document) {
  return [...parent.querySelectorAll(sel)]
}
function save(k, v) {
  try {
    localStorage.setItem('dev-site:' + k, v)
    return true
  } catch {
    return false
  }
}
function read(k) {
  try {
    return localStorage.getItem('dev-site:' + k)
  } catch {
    return null
  }
}
