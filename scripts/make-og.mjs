import sharp from 'sharp'
const logo = await sharp('public/images/brand/naeilor-logo_transparent.png').resize({ width: 640 }).negate({ alpha: false }).png().toBuffer()
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#24483e' } })
  .composite([{ input: logo, gravity: 'center' }])
  .png()
  .toFile('public/og/default.png')
