// A front-facing portrait relief. Rows contain two x bounds, followed by
// interleaved depth and monochrome intensity samples. 0 depth means empty.
function portraitRenderer(encoded) {
  const raw = atob(encoded)
  const byte = (i) => raw.charCodeAt(i)
  const u16 = (i) => byte(i) + (byte(i + 1) << 8)
  const cols = u16(0),
    rows = u16(2)
  if (cols !== 628 || rows !== 574) throw Error('Unrecognized portrait geometry')
  const size = cols * rows
  const X = new Float32Array(size),
    Y = new Float32Array(size),
    Z = new Float32Array(size)
  const gray = new Uint8Array(size),
    field = new Float32Array(size),
    edge = new Float32Array(size)
  const random = new Float32Array(size),
    depthFade = new Float32Array(size)
  const selected = []
  const { sin, cos, min, max, abs } = Math
  const clamp = (t) => (t < 0 ? 0 : t > 1 ? 1 : t)
  const smooth = (t) => {
    t = clamp(t)
    return t * t * (3 - 2 * t)
  }
  let n = 4,
    total = 0
  let state = 24273
  function rng() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
  for (let j = 0; j < rows; j++) {
    const x0 = u16(n),
      x1 = u16(n + 2)
    n += 4
    if (x1 > cols || x1 < x0 || n + (x1 - x0) * 2 > raw.length) throw Error('Invalid portrait row')
    for (let i = x0; i < x1; i++) {
      const depth = byte(n++),
        value = byte(n++)
      if (!depth) continue
      const k = total++,
        x = (i + 0.5 - cols / 2) / rows,
        y = (j + 0.5) / rows
      X[k] = x
      Y[k] = y - 0.48
      Z[k] = (depth - 122) / 960 - 0.014
      gray[k] = value
      // The surface resolves into particles along the temples and shoulders.
      field[k] = max(
        x + 0.024 * sin(y * 13 - 0.5) + 0.012 * sin(y * 18 + 1) + 0.046 * cos(y * 6.1),
        (y - 0.733) * 0.97 + abs(x) * 0.16,
      )
      edge[k] = smooth((y - 0.79) * 4.8) + smooth((x - 0.138) * 10)
      random[k] = rng()
      depthFade[k] = smooth((1 - y) * 8) * smooth((0.56 - abs(x)) * 9)
      if (i % 3 === 0 && j % 3 === 0) selected.push(k)
    }
  }
  const points = Int32Array.from(selected)
  const px = new Float32Array(total),
    py = new Float32Array(total),
    pz = new Float32Array(total)
  let buffer, accum, weights, zbuffer
  function init(ctx, w, h) {
    buffer = ctx.createImageData(w, h)
    accum = new Float32Array(w * h)
    weights = new Float32Array(w * h)
    zbuffer = new Float32Array(w * h)
  }
  // Project the samples with a depth test. Weighted splats allow smooth
  // rotation of the fine detail between the samples of the surface.
  function deposit(i, z, weight, value) {
    if (z < zbuffer[i] - 0.014) return
    if (z > zbuffer[i] + 0.014) {
      accum[i] = 0
      weights[i] = 0
    }
    if (z > zbuffer[i]) zbuffer[i] = z
    accum[i] += weight * value
    weights[i] += weight
  }
  function draw(ctx, w, h, rotY, rotX, phase, blend, light, tint, intro = false) {
    if (!w || !h) return
    if (!buffer || buffer.width !== w || buffer.height !== h) init(ctx, w, h)
    const out = buffer.data
    out.fill(0)
    accum.fill(0)
    weights.fill(0)
    zbuffer.fill(-2)
    const pitch = rotX + 0.025 * sin(phase * 1.53)
    const yaw = rotY + 0.152 * sin(phase * 1.12)
    const ca = cos(pitch),
      sa = sin(pitch),
      cb = cos(yaw),
      sb = sin(yaw)
    const scale = min(h * 0.972, w * 0.858)
    const centerX = w * 0.486,
      centerY = h * 0.486
    const bound =
      0.168 +
      0.015 * sin(phase * 1.21) -
      smooth(blend) * 0.68 +
      (intro ? 0.305 * (1 - smooth(phase / 0.81)) : 0)
    const freq = phase * 1.6
    const red = (tint >> 16) & 255,
      green = (tint >> 8) & 255,
      blue = tint & 255
    const background = light ? 242 : 12
    for (let k = 0; k < total; k++) {
      const x = X[k],
        y = Y[k],
        z = Z[k]
      const xx = cb * x + sb * z,
        zz = cb * z - sb * x
      const rz = ca * zz + sa * y
      const u = (px[k] = centerX + xx * scale)
      const v = (py[k] = centerY + (ca * y - sa * zz) * scale)
      pz[k] = rz
      if (u < 0 || v < 0 || u >= w - 1 || v >= h - 1) continue
      const keep = clamp((bound + 0.083 - field[k]) * 5.4)
      const fade = (keep * (1 - blend * 0.48) + 0.11) * depthFade[k]
      const base = gray[k]
      const luminosity = base + min(23, base * 0.24) * (-yaw * 2 * x + rz * 1.2)
      const fx = u | 0,
        fy = v | 0,
        dx = u - fx,
        dy = v - fy,
        o = fy * w + fx
      const val = background + (luminosity - background) * min(1, fade)
      deposit(o, rz, (1 - dx) * (1 - dy), val)
      deposit(o + 1, rz, dx * (1 - dy), val)
      deposit(o + w, rz, (1 - dx) * dy, val)
      deposit(o + w + 1, rz, dx * dy, val)
    }
    for (let i = 0; i < w * h; i++) {
      if (!weights[i]) continue
      const v = accum[i] / weights[i]
      const offset = i * 4
      out[offset] = v
      out[offset + 1] = v
      out[offset + 2] = v
      out[offset + 3] = min(255, weights[i] * 550)
    }
    const sz = scale / rows
    function dot(u, v, r, R, G, B, alpha) {
      const x1 = max(0, (u - r - 0.4) | 0),
        x2 = min(w - 1, (u + r + 0.5) | 0)
      const y1 = max(0, (v - r - 0.4) | 0),
        y2 = min(h - 1, (v + r + 0.5) | 0)
      for (let j = y1; j <= y2; j++)
        for (let i = x1; i <= x2; i++) {
          const d = (i - u) * (i - u) + (j - v) * (j - v)
          const cov = clamp((r * r + 0.43 - d) / (r + 0.21)) * alpha
          if (cov <= 0) continue
          const off = (j * w + i) * 4
          const dst = (out[off + 3] / 255) * (1 - cov),
            a = dst + cov
          out[off] = (R * cov + out[off] * dst) / a
          out[off + 1] = (G * cov + out[off + 1] * dst) / a
          out[off + 2] = (B * cov + out[off + 2] * dst) / a
          out[off + 3] = a * 255
        }
    }
    for (let q = 0; q < points.length; q++) {
      const k = points[q],
        seed = random[k],
        s2 = random[k + 1] || 0
      const f = field[k],
        dist = f - bound
      if (dist < -0.14) continue
      const weight = smooth((dist + 0.14) * 5.2)
      const drift =
        smooth((f - 0.096) * 5.8) * smooth((dist + 0.09) * 6) * smooth((seed - 0.45) * 2.1)
      const driftAmount = drift * (0.54 + 0.4 * sin(freq + s2 * 8))
      // Distance from the surface grows as the build disperses. Project the
      // loose points through the same camera as the rotating face.
      const dx = driftAmount * (0.11 + 0.26 * s2) * (X[k] < -0.05 ? -1 : 1)
      const dy = driftAmount * (sin(s2 * 42 + phase * 0.8) * 0.26 - 0.09)
      const dz = driftAmount * (s2 - 0.5) * 0.64
      const u = px[k] + scale * (dx * cb + sb * dz)
      const v = py[k] + scale * (ca * dy - sa * (cb * dz - sb * dx))
      if (u < 2 || u > w - 2 || v < 2 || v > h - 2) continue
      const z = pz[k] + (cb * dz - sb * dx) * ca + sa * dy
      if (zbuffer[(v | 0) * w + (u | 0)] > z + 0.018 && drift < 0.01) continue
      const tone = gray[k] / 255
      const scatter = clamp(0.08 + edge[k] * 0.73 + drift * 1.25)
      const toneScale = 0.62 + tone * 0.4
      const tintAmount = smooth((scatter - 0.2) * 1.35) * (0.2 + 0.8 * s2)
      const intensity = light ? 1 - tone : tone
      const value = light ? max(0, gray[k] - 42) : min(255, gray[k] * 1.32 + 13)
      let strength = weight * (0.41 + intensity * 0.66 + scatter * 0.15)
      if (scatter > 0.72 && s2 < 0.29) strength *= 0.12
      const fade = depthFade[k] * smooth(min(u, w - u) / (0.11 * w)) * smooth((h - v) / (0.12 * h))
      const alpha = clamp(strength * (0.65 + seed * 0.63)) * (drift > 0.04 ? max(0.5, fade) : fade)
      const size = sz * (0.52 + intensity * 0.82 + drift * 0.55 + 0.28 * seed)
      const base = value * (1 - tintAmount)
      dot(
        u,
        v,
        size,
        base + red * tintAmount * toneScale,
        base + green * tintAmount * toneScale,
        base + blue * tintAmount * toneScale,
        alpha,
      )
      if (drift > 0.035 && seed > 0.7 && s2 > 0.8)
        dot(u, v, size * 2.4, red, green, blue, alpha * 0.095)
    }
    ctx.putImageData(buffer, 0, 0)
  }
  return { draw }
}
