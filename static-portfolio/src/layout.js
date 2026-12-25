function portfolioLayout(p) {
  const socialLinks = [
    ['github', 'GitHub'],
    ['linkedin', 'LinkedIn'],
    ['twitter', 'X (Twitter)'],
  ].filter(([id]) => httpLink(p[id]))
  const social = (labels = false) =>
    socialLinks
      .map(
        ([id, label]) =>
          `<a href="${text(httpLink(p[id]))}" aria-label="${label}" title="${label}" target="_blank" rel="noopener noreferrer">${icons[id]}${labels ? label : ''}</a>`,
      )
      .join('')
  const first = p.name.split(/\s+/)[0],
    rest = p.name.slice(first.length).trim()
  const logo = `<svg class="sigil" viewBox="0 0 38 33" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4.3" stroke-linecap="square" stroke-linejoin="miter"><path d="M4 7l10 10L4 27m14-1h15"/></svg><span>${text(first)}<span class="dot">.</span>dev</span>`
  const navigation = {
    home: 'Home',
    projects: 'Projects',
    about: 'About',
    experience: 'Experience',
  }
  const navHTML = Object.keys(navigation)
    .map((id) => `<a href="#${id}">${navigation[id]}</a>`)
    .join('')
  const tags = (s) =>
    s
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean)
      .map((v) => `<span>${text(v)}</span>`)
      .join('')
  const statement = (s) => text(s).replaceAll('&amp;', '<span class="and">&amp;</span>')
  const photo =
    /^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(p.photo) ||
    /^\.\/assets\/portrait-[a-f0-9]{16}\.(jpeg|png|webp)$/.test(p.photo)
      ? p.photo
      : httpLink(p.photo)
  const emailHref = 'mailto:' + encodeURIComponent(p.email).replace('%40', '@')
  function brand(project) {
    const style = project.style
    const marks = {
      violet:
        '<path d="m24 1 23 12-23 12L1 13zM1 22l5-2.6L24 29l18-9.6 5 2.6-23 12zM1 31l5-2.6L24 38l18-9.6 5 2.6-23 12Z"/>',
      blue: '<path d="M1 43 16 15h9L10 43Zm14 0L36 4h10L25 43Zm15 0 11-20 6 11-5 9Z"/>',
      amber:
        '<path d="M4 6h15v4H8v11H4zm25 0h15v15h-4V10H29zM4 27h4v11h11v4H4zm36 0h4v15H29v-4h11zm-27-11h4v16h-4zm7 0h6v16h-6zm9 0h2v16h-2zm5 0h2v16h-2z"/>',
    }
    const mark = marks[style]
      ? `<svg viewBox="0 0 48 48" aria-hidden="true" fill="currentColor">${marks[style]}</svg>`
      : icons[{ rose: 'git-branch', teal: 'network', red: 'sun' }[style] || 'code-xml']
    return `<span class="cover ${text(style)}" aria-hidden="true"><span class="pattern"></span><span class="wordmark ${project.title.length > 15 ? 'long' : ''}">${mark}${text(project.title)}</span></span>`
  }
  function projectCard(item, i) {
    return `<a href="${text(httpLink(item.service) || httpLink(item.url) || emailHref)}" class="project-card" data-index="${i}" aria-label="Explore ${text(item.title)}${item.status ? `, ${text(item.status)}` : ''}" aria-haspopup="dialog" ${i >= 3 ? 'hidden' : ''}>
    ${brand(item)}
    <span class="project-summary">
      ${item.status ? `<span class="project-stage">${text(item.status)}</span>` : ''}
      <span class="project-title">${text(item.title)} ${icons['arrow-up-right']}</span>
      <span class="project-desc">${text(item.summary)}</span>
      <span class="tags">${tags(item.tools)}</span>
    </span>
  </a>`
  }
  return {
    navigation,
    brand,
    tags,
    emailHref,
    render: () => `
  <a class="skip" href="#main">Skip to content</a>
  <header id="home">
    <div class="container bar">
      <a class="logo" href="#home" aria-label="${text(p.name)}, home">${logo}</a>
      <nav aria-label="Main navigation" id="navigation">${navHTML}</nav>
      <div class="utilities">
        <button class="icon-btn mode" type="button"></button>
        <a class="connect" href="#contact">Let’s talk ${icons['arrow-up-right']}</a>
        <button class="icon-btn menu" aria-label="Toggle navigation" aria-expanded="false" aria-controls="navigation">${icons.menu}</button>
      </div>
    </div>
  </header>
  <main id="main">
    <section class="intro container" aria-label="Introduction">
      <div class="intro-copy">
        ${p.status ? `<div class="status"><span></span>${text(p.status)}</div>` : ''}
        <h1><span>${text(first)}${!rest ? '<i>.</i>' : ''}</span>${rest ? `<span>${text(rest)}<i>.</i></span>` : ''}</h1>
        <p class="role">${statement(p.role)}</p>
        <p class="lead">${text(p.intro)}</p>
        <div class="intro-actions">
          <a class="btn" href="#projects">View projects ${icons['arrow-down']}</a>
          ${socialLinks.length ? `<div class="icons" aria-label="Social profiles">${social()}</div>` : ''}
        </div>
      </div>
      ${photo ? `<img class="static-photo" alt="" src="${text(photo)}">` : ''}
      <div class="visual" role="group" aria-label="Interactive 3D gallery">
        <div class="space">
          <span class="corners" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          <canvas tabindex="0" aria-label="3D shape. Drag or use the arrow keys to rotate. Press Space to pause." title="Drag to rotate · Double-click to reset"></canvas>
        </div>
        <div class="model-controls">
          <button class="model-arrow" type="button" data-change="-1" title="Previous shape" aria-label="Previous shape">${icons['chevron-left']}</button>
          <span class="model-name" aria-live="polite"></span>
          <button class="model-arrow" type="button" data-change="1" title="Next shape" aria-label="Next shape">${icons['chevron-right']}</button>
          <button type="button" data-scan hidden aria-pressed="false" title="Switch between the portrait and its 3D points">${icons['scan-line']}Point cloud</button>
          <span class="divider"></span>
          <button type="button" data-motion></button>
        </div>
      </div>
    </section>
    <section class="container block" id="projects">
      <div class="section-head">
        <h2>Selected projects<span class="dot">.</span></h2>
        ${p.projects.length > 3 ? `<button class="textlink more" aria-expanded="false" aria-controls="project-list">View all projects ${icons['arrow-right']}</button>` : ''}
      </div>
      <div id="project-list">${p.projects.map(projectCard).join('')}</div>
      ${httpLink(p.github) ? `<a class="textlink archive" href="${text(httpLink(p.github))}?tab=repositories" target="_blank" rel="noopener noreferrer" ${p.projects.length > 3 ? 'hidden' : ''}>More on GitHub ${icons['arrow-up-right']}</a>` : ''}
    </section>
    <section class="container block bio ${!photo ? 'no-photo' : ''}" id="about">
      ${photo ? `<figure><img alt="${text(p.name)}" src="${text(photo)}" width="1280" height="1044" loading="lazy"></figure>` : ''}
      <div class="bio-copy">
        <h2>About me<span class="dot">.</span></h2>
        <p class="description">${text(p.about)}</p>
        <div class="skillset">${p.skillGroups.map(([group, skills]) => `<div><h3>${text(group)}</h3><p>${text(skills)}</p></div>`).join('')}</div>
      </div>
    </section>
    <section id="experience" class="container block">
      <h2>Experience<span class="dot">.</span></h2>
      <div class="journey">${p.experience
        .map(
          ([glyph, title, caption, desc]) => `
        <article><span class="glyph">${icons[glyph] || icons['layers']}</span>
          <div><h3>${text(title)}</h3><span>${text(caption)}</span></div><p>${text(desc)}</p></article>`,
        )
        .join('')}
      </div>
    </section>
    <section id="contact" class="block container">
      <h2>Let’s talk<span class="dot">.</span></h2>
      <p>${text(p.contactIntro)}</p>
      <div class="contact-line">
        <a href="${emailHref}">${text(p.email)}</a>
        <button class="icon-btn" aria-label="Copy email" title="Copy email" id="copy">${icons.copy}</button>
        <span role="status" id="feedback"></span>
      </div>
      <div class="icons">${social(true)}</div>
    </section>
  </main>
  <footer class="container"><span>© ${new Date().getFullYear()} ${text(p.name)}</span><a class="textlink" href="#home">Back to top ${icons['arrow-up']}</a></footer>
  <dialog aria-labelledby="detail-title"><div class="dialog-body"></div></dialog>
`,
  }
}
