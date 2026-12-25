// The portrait and three parametric surfaces share one canvas and controls.
function mountModel(host, geometry) {
  const canvas = one('canvas', host),
    ctx = canvas.getContext('2d')
  if (!ctx) {
    host.hidden = true
    return
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const toggle = one('[data-motion]', host)
  const scan = one('[data-scan]', host)
  let portrait = null
  if (geometry) {
    try {
      portrait = portraitRenderer(geometry)
    } catch (error) {
      console.warn('Could not load the portrait.', error)
    }
  }
  const names = ['Trefoil', 'Ripple', 'Helix']
  const portraitIndex = names.length
  if (portrait) names.push('Portrait')
  const { PI, sin, cos, hypot } = Math,
    tau = 2 * PI
  let shape = portrait ? portraitIndex : 0,
    scanTarget = 0,
    blend = 0,
    angle = -0.27,
    yaw = -0.18,
    pitch = 0.29,
    phase = 0,
    grab = null
  let paused = reduced.matches,
    onscreen = false,
    raf = 0,
    time = 0
  const count = 300,
    around = 58,
    bins = 25
  const layers = Array.from({ length: bins }, () => [])
  const samples = [],
    depths = new Float32Array(128 * 128)
  const norm = ([x, y, z]) => {
    const length = hypot(x, y, z) || 1
    return [x / length, y / length, z / length]
  }
  const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x]
  function center(t) {
    if (shape === 0) return [sin(t) + 2 * sin(2 * t), cos(t) - 2 * cos(2 * t), -1.13 * sin(3 * t)]
    if (shape === 1) return [2.5 * cos(t), 2.5 * sin(t), 1.24 * sin(4 * t)]
    return [
      (2.07 + 0.97 * cos(5 * t)) * cos(2 * t),
      (2.07 + 0.97 * cos(5 * t)) * sin(2 * t),
      1.1 * sin(5 * t),
    ]
  }
  function compute() {
    samples.length = 0
    for (let i = 0; i < count; i++) {
      const t = (i / count) * tau
      const c = center(t),
        future = center(t + 0.001)
      const tangent = norm(future.map((v, d) => v - c[d]))
      const a = norm(cross(tangent, [0, 0, 1])),
        b = cross(tangent, a)
      for (let j = 0; j < around; j++) {
        const v = tau * (j / around + (2 * i) / count)
        let r = [0.79, 0.86, 0.55][shape]
        if (shape === 1) r += 0.16 * cos(8 * t + v * 3)
        const [nx, ny, nz] = a.map((u, k) => u * cos(v) + b[k] * sin(v))
        samples.push({
          x: c[0] + r * nx,
          y: c[1] + r * ny,
          z: c[2] + r * nz,
          nx,
          ny,
          nz,
          px: 0,
          py: 0,
          i,
          j,
          next: ((i + 1) % count) * around + j,
          side: i * around + ((j + 1) % around),
        })
      }
    }
  }
  function draw() {
    const w = canvas.width,
      h = canvas.height
    if (!w || !h) return
    if (shape === portraitIndex) {
      const tint = parseInt(getComputedStyle(host).getPropertyValue('--node').trim().slice(1), 16)
      return portrait.draw(
        ctx,
        w,
        h,
        yaw,
        pitch,
        phase,
        blend,
        document.documentElement.dataset.mode === 'light',
        tint,
        !paused && !grab && !scanTarget,
      )
    }
    const cx = cos(pitch + sin(phase * 0.58) * 0.21),
      sx = sin(pitch + sin(phase * 0.58) * 0.21)
    const cy = cos(yaw + sin(phase) * 0.28),
      sy = sin(yaw + sin(phase) * 0.28)
    const cz = cos(angle + phase * 0.23),
      sz = sin(angle + phase * 0.23)
    const scale = Math.min(w / 8.05, h / 7.58)
    const dark = document.documentElement.dataset.mode !== 'light'
    const color = getComputedStyle(host).getPropertyValue('--node').trim()
    let left = Infinity,
      right = -Infinity,
      top = Infinity,
      bottom = -Infinity
    depths.fill(-10)
    for (const bin of layers) bin.length = 0
    for (const p of samples) {
      let x1 = p.x * cy + p.z * sy,
        z1 = p.z * cy - p.x * sy
      let y1 = p.y * cx - z1 * sx,
        z = p.y * sx + z1 * cx
      const depth = 1 + z * 0.039
      p.px = (x1 * cz - y1 * sz) * scale * depth
      p.py = (x1 * sz + y1 * cz) * scale * depth
      if (p.px < left) left = p.px
      if (p.px > right) right = p.px
      if (p.py < top) top = p.py
      if (p.py > bottom) bottom = p.py
      let nx = p.nx * cy + p.nz * sy,
        nz = p.nz * cy - p.nx * sy
      const ny = p.ny * cx - nz * sx,
        facing = p.ny * sx + nz * cx
      const light = 0.45 * facing - 0.58 * (ny * cz + nx * sz) - 0.32 * (nx * cz - ny * sz)
      const edge = Math.pow(1 - Math.abs(facing), 3)
      let amount = 0.32 + 0.46 * light + 0.25 * edge + 0.1 * z
      if (facing < -0.12) amount *= 0.31
      p.k = Math.max(0, Math.min(bins - 1, Math.floor(amount * bins)))
      p.depth = z
      const cell =
        64 + Math.round((p.px * 12) / scale) + (64 + Math.round((p.py * 12) / scale)) * 128
      p.cell = cell
      if (z > depths[cell]) depths[cell] = z
    }
    // Use a coarse depth buffer to dim the far side of each tube.
    for (const p of samples) {
      const i = p.cell
      const diff =
        Math.max(depths[i], depths[i - 1], depths[i + 1], depths[i + 128], depths[i - 128]) -
        p.depth
      if (diff > 0.79) {
        if (diff > 1.9) continue
        layers[0].push(p)
      } else layers[p.k].push(p)
    }
    ctx.resetTransform()
    ctx.clearRect(0, 0, w, h)
    ctx.translate((w - left - right) / 2, (h - top - bottom) / 2)
    ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over'
    ctx.fillStyle = ctx.strokeStyle = color
    const unit = Math.max(0.72, Math.min(w / 535, h / 398))
    for (let k = 0; k < bins; k++) {
      const strength = k / (bins - 1)
      const group = layers[k]
      ctx.beginPath()
      for (const p of group) {
        const q = samples[p.next]
        ctx.moveTo(p.px, p.py)
        ctx.lineTo(q.px, q.py)
        if (p.i % 2 === 0) {
          const side = samples[p.side]
          ctx.moveTo(p.px, p.py)
          ctx.lineTo(side.px, side.py)
        }
      }
      ctx.lineWidth = unit * (0.4 + 0.38 * strength)
      ctx.globalAlpha = 0.062 + strength * 0.55
      ctx.stroke()
      ctx.globalAlpha = 0.105 + strength * 0.89
      ctx.beginPath()
      for (const p of group) {
        const r = unit * (0.56 + 0.73 * strength) * ((p.i + p.j) % 2 ? 0.77 : 1.09)
        ctx.moveTo(p.px + r, p.py)
        ctx.arc(p.px, p.py, r, 0, tau)
      }
      ctx.fill()
    }
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }
  function frame(now) {
    raf = 0
    if (paused || !onscreen || document.hidden || grab || one('dialog[open]')) {
      time = 0
      return
    }
    const isPortrait = shape === portraitIndex
    if (!time || now - time >= 1000 / (isPortrait ? 25 : 31)) {
      if (time) {
        const elapsed = Math.min(85, now - time)
        phase += elapsed * (isPortrait ? 0.00048 : 0.00036)
        blend +=
          Math.sign(scanTarget - blend) * Math.min(Math.abs(scanTarget - blend), elapsed / 850)
      }
      time = now
      draw()
    }
    raf = requestAnimationFrame(frame)
  }
  function sync() {
    if (paused && blend !== scanTarget) {
      blend = scanTarget
      draw()
    }
    toggle.innerHTML = icons[paused ? 'play' : 'pause']
    toggle.title = paused ? 'Play animation' : 'Pause animation'
    toggle.setAttribute('aria-label', toggle.title)
    if (!raf) raf = requestAnimationFrame(frame)
  }
  function change(step) {
    shape = (shape + step + names.length) % names.length
    const isPortrait = shape === portraitIndex
    angle = [-0.24, -0.31, 0.23, 0][shape]
    pitch = [0.18, 0.67, 0.32, 0][shape]
    yaw = isPortrait ? 0 : -0.18
    phase = 0
    scan.hidden = !isPortrait
    scan.setAttribute('aria-pressed', 'false')
    scanTarget = blend = 0
    one('.model-name', host).textContent = names[shape]
    canvas.setAttribute(
      'aria-label',
      '3D ' +
        names[shape] +
        '. Drag or use arrow keys to rotate. Space pauses motion. Double-click to reset.',
    )
    if (!isPortrait) compute()
    draw()
  }
  function rotate(y, x) {
    const limited = shape === portraitIndex
    yaw = limited ? Math.max(-0.39, Math.min(0.39, y)) : y
    pitch = limited ? Math.max(-0.18, Math.min(0.18, x)) : x
    draw()
  }
  function updateSize() {
    const size = canvas.getBoundingClientRect()
    const dpr = Math.min(2, devicePixelRatio, 550 / Math.max(1, size.height))
    canvas.width = Math.round(size.width * dpr)
    canvas.height = Math.round(size.height * dpr)
    draw()
  }
  toggle.onclick = () => {
    paused = !paused
    sync()
  }
  scan.onclick = () => {
    scanTarget = 1 - scanTarget
    scan.setAttribute('aria-pressed', String(Boolean(scanTarget)))
    sync()
  }
  all('[data-change]', host).forEach((el) => (el.onclick = () => change(Number(el.dataset.change))))
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    grab = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch }
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (!grab || e.pointerId !== grab.id) return
    const speed = shape === portraitIndex ? 0.0038 : 0.009
    rotate(grab.yaw + (e.clientX - grab.x) * speed, grab.pitch - (e.clientY - grab.y) * speed)
  }
  canvas.onlostpointercapture = () => {
    grab = null
    sync()
  }
  canvas.ondblclick = () => change(0)
  canvas.onkeydown = (e) => {
    if (e.key === ' ') {
      e.preventDefault()
      toggle.click()
      return
    }
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[
      e.key
    ]
    if (dir) {
      e.preventDefault()
      const speed = shape === portraitIndex ? 0.075 : 0.15
      rotate(yaw + dir[0] * speed, pitch + dir[1] * speed)
    }
  }
  reduced.addEventListener('change', () => {
    paused = reduced.matches
    sync()
  })
  document.addEventListener('visibilitychange', sync)
  one('dialog').addEventListener('close', sync)
  new MutationObserver(draw).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-mode'],
  })
  new ResizeObserver(updateSize).observe(canvas)
  new IntersectionObserver(([entry]) => {
    onscreen = entry.isIntersecting
    sync()
  }).observe(canvas)
  change(0)
  updateSize()
  sync()
}
