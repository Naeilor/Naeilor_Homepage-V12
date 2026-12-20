import { defineCollection, defineContentConfig, z } from '@nuxt/content'

const httpsOrEmpty = (name: string) =>
  z.string().refine((v) => v === '' || /^https:\/\/\S+$/.test(v), { message: `${name} muss mit https:// beginnen oder leer sein` })

export default defineContentConfig({
  collections: {
    site: defineCollection({
      type: 'data',
      source: 'site.yml',
      schema: z.object({
        brandName: z.string(),
        shopUrl: httpsOrEmpty('shopUrl'),
        contactEmail: z.string().email(),
        contactEndpoint: httpsOrEmpty('contactEndpoint'),
      }),
    }),
    produkte: defineCollection({
      type: 'page',
      source: { include: 'produkte/*.md', prefix: '/kollektion' },
      schema: z.object({
        category: z.enum(['poncho', 'hoodie', 'tee']),
        summary: z.string(),
        images: z.array(z.object({ src: z.string(), alt: z.string().min(1), width: z.number(), height: z.number() })).min(1),
        colors: z.array(z.string()),
        material: z.string().optional(),
        sizes: z.array(z.string()).optional(),
        care: z.string().optional(),
        highlight: z.boolean().default(false),
        order: z.number(),
      }),
    }),
    kollektion: defineCollection({
      type: 'data',
      source: 'kollektion.yml',
      schema: z.object({
        title: z.string(),
        seoDescription: z.string(),
        intro: z.string(),
        lookbookTitle: z.string(),
        lookbook: z.array(z.object({ src: z.string(), alt: z.string(), width: z.number(), height: z.number() })),
      }),
    }),
    seiten: defineCollection({
      type: 'page',
      source: { include: 'seiten/*.md', prefix: '/' },
      schema: z.object({ description: z.string() }),
    }),
    fragen: defineCollection({
      type: 'data',
      source: 'fragen.yml',
      schema: z.object({
        title: z.string(),
        description: z.string(),
        intro: z.string(),
        items: z.array(z.object({ q: z.string(), a: z.string().optional() })),
        contact: z.object({ title: z.string(), text: z.string() }),
      }),
    }),
    start: defineCollection({
      type: 'data',
      source: 'start.yml',
      schema: z.object({
        seoDescription: z.string(),
        hero: z.object({ title: z.string(), text: z.string(), cta: z.string() }),
        brand: z.object({ title: z.string(), text: z.string(), link: z.string(), image: z.string(), imageAlt: z.string() }),
        closing: z.object({ title: z.string(), text: z.string() }),
        highlights: z.object({ title: z.string(), text: z.string(), link: z.string() }),
      }),
    }),
  },
})
