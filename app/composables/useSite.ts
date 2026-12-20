export async function useSite() {
  const { data } = await useAsyncData('site', () => queryCollection('site').first())
  if (!data.value) throw createError({ statusCode: 500, statusMessage: 'content/site.yml fehlt' })
  return data.value
}
