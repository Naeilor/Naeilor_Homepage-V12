import { defineCollection, defineContentConfig, z } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    start: defineCollection({
      type: 'data',
      source: 'start.yml',
      schema: z.object({
        hero: z.object({ title: z.string(), text: z.string(), cta: z.string() }),
        brand: z.object({ title: z.string(), text: z.string(), link: z.string(), image: z.string(), imageAlt: z.string() }),
      }),
    }),
  },
})
