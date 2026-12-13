// Packs a Vite build folder into one self-contained HTML file you can double-click.
// Usage: node scripts/single-file.mjs <buildDir> <outFile>   (npm run single / npm run single:dots)
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [dist = 'dist', out = 'lambda-site.html'] = process.argv.slice(2)
let html = readFileSync(join(dist, 'index.html'), 'utf8')

// stylesheets → inline <style>
html = html.replace(/<link rel="stylesheet"[^>]*href="\/?([^"]+\.css)"[^>]*>/g, (_, p) =>
  `<style>${readFileSync(join(dist, p), 'utf8')}</style>`)

// module scripts → inline, moved to the end of <body> (where deferred modules would run anyway)
const scripts = []
html = html.replace(/<script type="module"[^>]*src="\/?([^"]+\.js)"[^>]*><\/script>/g, (_, p) => {
  scripts.push(readFileSync(join(dist, p), 'utf8').replace(/<\/script/gi, '<\\/script'))
  return ''
})
html = html.replace('</body>', () => scripts.map((js) => `<script type="module">${js}</script>`).join('') + '</body>')

writeFileSync(out, html)
console.log(`wrote ${out} (${Math.round(html.length / 1024)} KB)`)
