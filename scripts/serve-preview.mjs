import { createServer } from 'node:http'
import { cpSync, rmSync, existsSync, statSync, readFileSync } from 'node:fs'
import { join, extname, normalize } from 'node:path'

const BASE = process.env.PREVIEW_BASE ?? '/Naeilor_Homepage-V12'
const PORT = Number(process.env.PREVIEW_PORT ?? 4179)
const SRC = process.env.PREVIEW_SRC ?? '.output/public'
const root = join(process.cwd(), process.env.PREVIEW_ROOT ?? '.preview')
rmSync(root, { recursive: true, force: true })
cpSync(join(process.cwd(), SRC), join(root, BASE), { recursive: true })

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' }
const isFile = (p) => existsSync(p) && statSync(p).isFile()

createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  const safe = normalize(path).replace(/^(\.\.[/\\])+/, '')
  let file = join(root, safe)
  if (safe.endsWith('/')) file = join(file, 'index.html')
  else if (!isFile(file) && isFile(file + '.html')) file += '.html'
  let status = 200
  if (!isFile(file) || !safe.startsWith(BASE)) {
    status = 404
    file = join(root, BASE, '404.html')
  }
  res.writeHead(status, { 'content-type': types[extname(file)] ?? 'application/octet-stream' })
  res.end(readFileSync(file))
}).listen(PORT, () => console.log(`Vorschau: http://localhost:${PORT}${BASE}/index.html`))
