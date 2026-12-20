import { readdirSync, readFileSync } from 'node:fs'
import { parse } from 'yaml'
import { checkSite } from '../app/lib/site-check.ts'
import { checkFragen, checkHighlights, checkProduct, checkSeite } from '../app/lib/content-check.ts'

const front = (file) => parse(readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '') ?? {}
const problems = []

problems.push(...checkSite(parse(readFileSync('content/site.yml', 'utf8')) ?? {}).map((p) => `site.yml: ${p}`))

const products = readdirSync('content/produkte').filter((f) => f.endsWith('.md')).map((f) => ({ f, d: front(`content/produkte/${f}`) }))
for (const { f, d } of products) problems.push(...checkProduct(f, d))
problems.push(...checkHighlights(products.map((p) => p.d)))

for (const f of readdirSync('content/seiten').filter((f) => f.endsWith('.md'))) problems.push(...checkSeite(f, front(`content/seiten/${f}`)))
problems.push(...checkFragen(parse(readFileSync('content/fragen.yml', 'utf8')) ?? {}))

if (problems.length) {
  console.error('\nFehler in den Inhalten:\n' + problems.map((p) => '  - ' + p).join('\n') + '\n')
  process.exit(1)
}
