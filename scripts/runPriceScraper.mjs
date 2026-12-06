import * as fs from 'fs/promises'
import { existsSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import * as cheerio from 'cheerio'

const __dirname = dirname(fileURLToPath(import.meta.url))
const BASE_URL = 'https://poe2db.tw'

const PRICES_FILE =
  process.env.POE2_PRICES_FILE || join(__dirname, '..', 'src', 'data', 'pricesDb.json')

const ECONOMY_PAGES = [
  { key: 'currency', label: 'Currency', url: '/us/Economy_Currency' },
  { key: 'fragments', label: 'Fragments', url: '/us/Economy_Fragments' },
  { key: 'ritual', label: 'Ritual', url: '/us/Economy_Ritual' },
  { key: 'essences', label: 'Essences', url: '/us/Economy_Essences' },
  { key: 'breach', label: 'Breach', url: '/us/Economy_Breach' },
  { key: 'delirium', label: 'Delirium', url: '/us/Economy_Delirium' },
  { key: 'expedition', label: 'Expedition', url: '/us/Economy_Expedition' },
  { key: 'runes', label: 'Runes', url: '/us/Economy_Runes' },
  { key: 'soul_cores', label: 'Soul Cores', url: '/us/Economy_Soul_Cores' },
  { key: 'idols', label: 'Idols', url: '/us/Economy_Idols' },
  { key: 'uncut_gems', label: 'Uncut Gems', url: '/us/Economy_Uncut_Gems' },
  { key: 'abyss', label: 'Abyss', url: '/us/Economy_Abyss' },
  { key: 'gems', label: 'Gems', url: '/us/Economy_Gems' },
  { key: 'atziris_temple', label: "Atziri's Temple", url: '/us/Economy_Atziris_Temple' }
]

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function sendProgress(payload) {
  if (typeof process.send === 'function') {
    process.send({ type: 'progress', ...payload })
  }
}

function normalizeCurrencySlug(href = '') {
  const clean = href.split('/').pop()?.replace(/^Economy_/i, '').toLowerCase() || ''
  if (clean.includes('divine')) return 'divine'
  if (clean.includes('exalt')) return 'exalted'
  if (clean.includes('chaos')) return 'chaos'
  return clean
}

function parseNumber(raw) {
  if (!raw) return null
  const cleaned = raw.replace(/,/g, '').match(/[\d.]+/)
  if (!cleaned) return null
  const num = parseFloat(cleaned[0])
  return Number.isFinite(num) && num > 0 ? num : null
}

function parseRatioCell($, td) {
  const links = $(td).find('a[href*="Economy_"]')
  if (links.length < 2) return null

  const leftCurrency = normalizeCurrencySlug($(links[0]).attr('href'))
  const rightCurrency = normalizeCurrencySlug($(links[1]).attr('href'))

  // Витягуємо текстові вузли між елементами комірки
  const textParts = []
  $(td)
    .contents()
    .each((_, node) => {
      if (node.type === 'text') {
        const val = node.data.trim()
        if (val) textParts.push(val)
      }
    })

  const numbers = textParts.map(parseNumber).filter((n) => n !== null)
  if (numbers.length < 2) return null

  const [leftAmount, rightAmount] = numbers
  // Скільки одиниць leftCurrency коштує 1 одиниця rightCurrency (самого предмета)
  const unitPrice = leftAmount / rightAmount

  return {
    unitPrice,
    currency: leftCurrency,
    leftAmount,
    rightAmount,
    rightSlug: rightCurrency
  }
}

async function fetchHtml(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Poe2FilterCreator/1.0',
      'Accept-Language': 'en-US,en;q=0.9'
    }
  })
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  return res.text()
}

async function main() {
  const rawItems = []
  let divineToExalted = null
  let divineToChaos = null

  for (let i = 0; i < ECONOMY_PAGES.length; i++) {
    const page = ECONOMY_PAGES[i]
    const percent = Math.round(((i + 1) / ECONOMY_PAGES.length) * 100)

    sendProgress({
      category: page.label,
      categoryIndex: i + 1,
      totalCategories: ECONOMY_PAGES.length,
      percent
    })
    console.log(`[${i + 1}/${ECONOMY_PAGES.length}] Парсинг ${page.label}...`)

    try {
      const html = await fetchHtml(`${BASE_URL}${page.url}`)
      const $ = cheerio.load(html)

      $('table.filters tbody tr').each((_, tr) => {
        const tds = $(tr).find('td')
        if (tds.length < 2) return

        const firstLink = $(tds[0]).find('a[href*="Economy_"]').first()
        const wikiLink = $(tds[0]).find('a').not('[href*="Economy_"]').first()

        const name = firstLink.text().trim() || wikiLink.text().trim()
        if (!name) return

        const wikiHref = wikiLink.attr('href') || ''
        const baseSlug = wikiHref.split('/').pop() || ''

        const ratio = parseRatioCell($, tds[1])
        if (!ratio) return

        // Фіксуємо курси Divine відносно Exalted/Chaos зі сторінки Currency
        if (page.key === 'currency') {
          const lowerName = name.toLowerCase()
          if (lowerName === 'exalted orb' && ratio.currency === 'divine') {
            divineToExalted = 1 / ratio.unitPrice
          } else if (lowerName === 'exalted orb' && ratio.rightSlug === 'divine') {
            divineToExalted = ratio.rightAmount / ratio.leftAmount
          }
          if (lowerName === 'chaos orb' && ratio.currency === 'divine') {
            divineToChaos = 1 / ratio.unitPrice
          } else if (lowerName === 'chaos orb' && ratio.rightSlug === 'divine') {
            divineToChaos = ratio.rightAmount / ratio.leftAmount
          }
        }

        rawItems.push({
          name,
          slug: baseSlug,
          economyCategory: page.key,
          economyLabel: page.label,
          rawPrice: ratio.unitPrice,
          rawCurrency: ratio.currency
        })
      })
    } catch (err) {
      console.error(`Помилка на ${page.label}:`, err.message)
    }

    if (i < ECONOMY_PAGES.length - 1) {
      await sleep(350)
    }
  }

  // Нормалізуємо всі ціни в Divine та Exalted
  const items = rawItems.map((item) => {
    let divinePrice = null

    if (item.rawCurrency === 'divine') {
      divinePrice = item.rawPrice
    } else if (item.rawCurrency === 'exalted' && divineToExalted) {
      divinePrice = item.rawPrice / divineToExalted
    } else if (item.rawCurrency === 'chaos' && divineToChaos) {
      divinePrice = item.rawPrice / divineToChaos
    }

    const exaltedPrice =
      divinePrice !== null && divineToExalted ? divinePrice * divineToExalted : item.rawCurrency === 'exalted' ? item.rawPrice : null

    return {
      name: item.name,
      slug: item.slug,
      economyCategory: item.economyCategory,
      economyLabel: item.economyLabel,
      divinePrice: divinePrice !== null ? Number(divinePrice.toFixed(6)) : null,
      exaltedPrice: exaltedPrice !== null ? Number(exaltedPrice.toFixed(2)) : null,
      rawPrice: Number(item.rawPrice.toFixed(6)),
      rawCurrency: item.rawCurrency
    }
  })

  const payload = {
    updatedAt: new Date().toISOString(),
    rates: {
      divineToExalted: divineToExalted ? Number(divineToExalted.toFixed(2)) : null,
      divineToChaos: divineToChaos ? Number(divineToChaos.toFixed(2)) : null
    },
    count: items.length,
    items
  }

  await fs.mkdir(dirname(PRICES_FILE), { recursive: true })
  await fs.writeFile(PRICES_FILE, JSON.stringify(payload, null, 2), 'utf-8')
  console.log(`Готово! Збережено ${items.length} цін у ${PRICES_FILE}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})