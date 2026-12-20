export default defineNuxtPlugin((nuxtApp) => {
  let observer: IntersectionObserver | undefined
  const watch = (el: HTMLElement) => {
    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-in')
      return
    }
    observer ??= new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            observer?.unobserve(e.target)
          }
        }),
      { threshold: 0.2 },
    )
    observer.observe(el)
  }
  nuxtApp.vueApp.directive('reveal', {
    mounted(el: HTMLElement, binding) {
      el.setAttribute('data-reveal', '')
      if (typeof binding.value === 'number') el.style.transitionDelay = `${binding.value}s`
      watch(el)
    },
    getSSRProps: () => ({ 'data-reveal': '' }),
  })
})
