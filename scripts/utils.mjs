import fs from 'fs'
import path from 'path'
import * as cheerio from 'cheerio'

export const CONFIG = {
  baseUrl: 'https://poe2db.tw',
  outputPath: path.resolve('./src/data/itemsDb.json'),
  assetsBaseDir: './src/renderer/src/assets/img',
  delays: { downloadImage: 300, pageRetry: 5000, betweenItems: 250, betweenTargets: 1500 },
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    Referer: 'https://poe2db.tw/'
  }
}

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export function extractFallbackDescription($h) {
  return $h('span[style*="color"], span.magic, span.text-magic')
    .not(':contains("Stack Size")')
    .first()
    .text()
    .replace(/\s+/g, ' ')
    .trim()
}

export async function downloadImage(url, itemName, subFolder) {
  const safeName = itemName.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()
  const fileName = `${safeName}.webp`
  const dirPath = path.resolve(path.join(CONFIG.assetsBaseDir, subFolder))
  fs.mkdirSync(dirPath, { recursive: true })
  const filePath = path.join(dirPath, fileName)
  const localDbPath = `assets/img/${subFolder}/${fileName}`

  if (fs.existsSync(filePath)) return localDbPath

  try {
    const response = await fetch(url, { headers: CONFIG.headers })
    if (!response.ok) return ''
    const arrayBuffer = await response.arrayBuffer()
    fs.writeFileSync(filePath, Buffer.from(arrayBuffer))
    await sleep(CONFIG.delays.downloadImage)
    return localDbPath
  } catch {
    return ''
  }
}

export async function fetchPage(urlPath, retries = 3) {
  const fullUrl = `${CONFIG.baseUrl}${urlPath}`
  console.log(`Завантаження: ${fullUrl}...`)
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(fullUrl, {
        headers: CONFIG.headers,
        signal: AbortSignal.timeout(10000)
      })
      if (response.ok) return cheerio.load(await response.text())
    } catch {}
    if (attempt < retries) await sleep(attempt * CONFIG.delays.pageRetry)
  }
  throw new Error(`Не вдалося завантажити сторінку ${fullUrl}`)
}

export function resolveImageSource($el, tooltipData) {
  let $img = $el.find('img').first()
  if (!$img.length) $img = $el.prev('a').find('img').first()
  if (!$img.length) $img = $el.closest('td').find('img').first()
  if (!$img.length) $img = $el.closest('tr').find('img').first()
  if (!$img.length) $img = $el.closest('.col, .d-flex').find('img').first()

  let imgSrc = $img.attr('src') || $img.attr('data-src') || $img.attr('data-lazy-src') || ''
  if ((!imgSrc || /site|logo/i.test(imgSrc)) && tooltipData?.fallbackIcon)
    imgSrc = tooltipData.fallbackIcon
  return imgSrc
}

export async function fetchItemPageImage(itemHref, itemName) {
  try {
    const urlPath = itemHref || `/us/${encodeURIComponent(itemName.replace(/\s+/g, '_'))}`
    const fullUrl = urlPath.startsWith('http')
      ? urlPath
      : `${CONFIG.baseUrl}${urlPath.startsWith('/') ? '' : '/'}${urlPath}`
    const response = await fetch(fullUrl, {
      headers: CONFIG.headers,
      signal: AbortSignal.timeout(5000)
    })
    if (!response.ok) return ''
    const html = await response.text()
    const $p = cheerio.load(html)
    return (
      $p('.itemboximage img').first().attr('src') ||
      $p('.newItemPopup img').first().attr('src') ||
      $p('img[src*="2DItems"]').first().attr('src') ||
      ''
    )
  } catch {
    return ''
  }
}
