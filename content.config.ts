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
    start: defineCollection({
      type: 'data',
      source: 'start.yml',
      schema: z.object({
        hero: z.object({ title: z.string(), text: z.string(), cta: z.string() }),
        brand: z.object({ title: z.string(), text: z.string(), link: z.string(), image: z.string(), imageAlt: z.string() }),
        closing: z.object({ title: z.string(), text: z.string() }),
      }),
    }),
  },
})
