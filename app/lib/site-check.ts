const OK = /^https:\/\/\S+$/

export function checkSite(site: { shopUrl?: string; contactEndpoint?: string }): string[] {
  const problems: string[] = []
  for (const key of ['shopUrl', 'contactEndpoint'] as const) {
    const v = site[key] ?? ''
    if (v !== '' && !OK.test(v)) problems.push(`${key} muss mit https:// beginnen oder leer sein`)
  }
  return problems
}
