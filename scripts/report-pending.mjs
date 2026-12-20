import { readdirSync, readFileSync } from 'node:fs'
import { parse } from 'yaml'
import { findPending } from '../app/lib/pending.ts'
import { findLegalPlaceholders } from '../app/lib/content-check.ts'

const products = readdirSync('content/produkte')
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const front = readFileSync(`content/produkte/${f}`, 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? ''
    return { slug: f.replace(/\.md$/, ''), ...parse(front) }
  })
const faq = parse(readFileSync('content/fragen.yml', 'utf8')).items ?? []

const pending = findPending(products, faq)
const legal = readdirSync('content/seiten')
  .filter((f) => f.endsWith('.md'))
  .flatMap((f) => findLegalPlaceholders(f, readFileSync(`content/seiten/${f}`, 'utf8')))
if (legal.length) {
  console.log('\nPlatzhalter in Rechtstexten (stehen so auf der Seite, bitte von NAEILOR klären):')
  for (const l of legal) console.log('  ' + l)
}
if (!pending.length) process.exit(0)

const groups = new Map()
for (const p of pending) groups.set(p.where, [...(groups.get(p.where) ?? []), p.field])
console.log('\nNoch offen (wird auf der Seite als "Angabe folgt" gezeigt):')
for (const [where, fields] of groups) console.log(`  ${where}: ${fields.join(', ')}`)
console.log('')
