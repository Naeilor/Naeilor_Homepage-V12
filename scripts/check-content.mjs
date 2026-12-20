import { readFileSync } from 'node:fs'
import { parse } from 'yaml'
import { checkSite } from '../app/lib/site-check.ts'

const site = parse(readFileSync('content/site.yml', 'utf8')) ?? {}
const problems = checkSite(site)
if (problems.length) {
  console.error('\nFehler in content/site.yml:\n' + problems.map((p) => '  - ' + p).join('\n') + '\n')
  process.exit(1)
}
