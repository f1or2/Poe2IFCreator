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

export function normalizeAssetUrl(rawUrl, defaultPathPrefix = '') {
  if (!rawUrl) return ''
  const trimmed = rawUrl.trim()
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed
  if (trimmed.startsWith('//')) return `https:${trimmed}`
  if (trimmed.startsWith('/')) return `${CONFIG.baseUrl}${trimmed}`
  const prefix = defaultPathPrefix ? `/${defaultPathPrefix.replace(/^\/|\/$/g, '')}` : ''
  return `${CONFIG.baseUrl}${prefix}/${trimmed}`
}

function extractImgSrc($img) {
  if (!$img || !$img.length) return ''
  const rawSrc = $img.attr('src') || ''
  const lazySrc = $img.attr('data-src') || $img.attr('data-lazy-src') || ''
  return !rawSrc || rawSrc.startsWith('data:image') ? lazySrc : rawSrc
}

function isValidLocalImage(filePath) {
  if (!fs.existsSync(filePath)) return false
  try {
    const stat = fs.statSync(filePath)
    if (stat.size < 100) return false
    const fd = fs.openSync(filePath, 'r')
    const header = Buffer.alloc(16)
    fs.readSync(fd, header, 0, 16, 0)
    fs.closeSync(fd)
    const headText = header.toString('utf-8').trimStart().toLowerCase()
    if (headText.startsWith('<!doc') || headText.startsWith('<html') || headText.startsWith('<')) {
      return false
    }
    return true
  } catch {
    return false
  }
}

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

  if (isValidLocalImage(filePath)) return localDbPath
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath)

  const finalUrl = normalizeAssetUrl(url)
  if (!finalUrl) return ''

  try {
    const response = await fetch(finalUrl, { headers: CONFIG.headers })
    const contentType = response.headers.get('content-type') || ''
    if (!response.ok || contentType.includes('text/html')) {
      console.warn(
        `\n⚠️ BAD IMAGE [${response.status}] (${contentType}) for ${itemName}: ${finalUrl}`
      )
      return ''
    }
    const arrayBuffer = await response.arrayBuffer()
    if (arrayBuffer.byteLength < 100) return ''
    fs.writeFileSync(filePath, Buffer.from(arrayBuffer))
    await sleep(CONFIG.delays.downloadImage)
    return localDbPath
  } catch (err) {
    console.warn(`\n⚠️ IMAGE FETCH ERROR for ${itemName}: ${err.message}`)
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
  const candidates = [
    $el.find('img').first(),
    $el.prev('a').find('img').first(),
    $el.closest('td').find('img').first(),
    $el.closest('tr').find('img').first(),
    $el.closest('.col, .d-flex').find('img').first()
  ]

  let imgSrc = ''
  for (const $candidate of candidates) {
    const src = extractImgSrc($candidate)
    if (src && !/site|logo/i.test(src)) {
      imgSrc = src
      break
    }
  }

  if ((!imgSrc || /site|logo/i.test(imgSrc)) && tooltipData?.fallbackIcon) {
    imgSrc = tooltipData.fallbackIcon
  }
  return imgSrc
}

export async function fetchItemPageImage(itemHref, itemName) {
  try {
    const urlPath = itemHref || `/us/${encodeURIComponent(itemName.replace(/\s+/g, '_'))}`
    const fullUrl = normalizeAssetUrl(urlPath, 'us')
    const response = await fetch(fullUrl, {
      headers: CONFIG.headers,
      signal: AbortSignal.timeout(5000)
    })
    if (!response.ok) return ''
    const html = await response.text()
    const $p = cheerio.load(html)
    const candidates = [
      $p('.itemboximage img').first(),
      $p('.newItemPopup img').first(),
      $p('img[src*="2DItems"], img[data-src*="2DItems"]').first(),
      $p('.item_format img, .icon img').first()
    ]
    for (const $img of candidates) {
      const src = extractImgSrc($img)
      if (src && !/site|logo/i.test(src)) return src
    }
    return ''
  } catch {
    return ''
  }
}
