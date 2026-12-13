// Shared ASCII drawing: the character ramp, crisp glyph masks, and a fast
// writer that stamps one glyph per cell straight into an ImageData buffer.

export const RAMP = ' .:-=+*#%@'

export const FONT = '"JetBrains Mono", ui-monospace, monospace'

// one 0/1 mask per ramp character, cell x cell pixels, hard-edged
export function glyphMasks(cell, ramp = RAMP) {
  const c = document.createElement('canvas'); c.width = c.height = cell
  const x = c.getContext('2d', { willReadFrequently: true })
  x.textAlign = 'center'; x.textBaseline = 'middle'
  x.font = `700 ${Math.round(cell * 1.25)}px ${FONT}`
  return [...ramp].map((ch) => {
    x.clearRect(0, 0, cell, cell); x.fillStyle = '#fff'
    x.fillText(ch, cell / 2, cell / 2 + cell * 0.08)
    const d = x.getImageData(0, 0, cell, cell).data
    const m = new Uint8Array(cell * cell)
    for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 90 ? 1 : 0
    return m
  })
}

// rgb array -> one packed little-endian RGBA pixel
export const pack = ([r, g, b], a = 255) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0

// fill with bg, then stamp glyph[i] in color[i] for every cell
export function drawGlyphs(u32, cols, rows, cell, masks, glyph, color, bg) {
  u32.fill(bg)
  const W = cols * cell
  for (let cy = 0; cy < rows; cy++) {
    for (let cx = 0; cx < cols; cx++) {
      const i = cy * cols + cx, g = glyph[i]
      if (!g) continue
      const m = masks[g], c = color[i]
      let o = cy * cell * W + cx * cell, k = 0
      for (let y = 0; y < cell; y++, o += W) for (let x = 0; x < cell; x++, k++) if (m[k]) u32[o + x] = c
    }
  }
}

export function rgbOf(css) {
  const c = document.createElement('canvas'); c.width = c.height = 1
  const x = c.getContext('2d', { willReadFrequently: true })
  x.fillStyle = css; x.fillRect(0, 0, 1, 1)
  return [...x.getImageData(0, 0, 1, 1).data.slice(0, 3)]
}
