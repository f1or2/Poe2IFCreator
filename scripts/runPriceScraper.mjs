import * as fs from 'fs/promises'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const NINJA_BASE = 'https://poe.ninja'

const PRICES_FILE =
  process.env.POE2_PRICES_FILE || join(__dirname, '..', 'src', 'data', 'pricesDb.json')

const LEAGUES_ENDPOINT = `${NINJA_BASE}/poe2/api/economy/leagues`
const EXCHANGE_OVERVIEW_ENDPOINT = `${NINJA_BASE}/poe2/api/economy/exchange/current/overview`
const ITEM_OVERVIEW_ENDPOINT = `${NINJA_BASE}/poe2/api/economy/stash/current/item/overview`

const ECONOMY_CATEGORIES = [
  { key: 'currency', label: 'Currency', type: 'Currency', apiGroup: 'exchange' },
  { key: 'fragments', label: 'Fragments', type: 'Fragments', apiGroup: 'exchange' },
  { key: 'abyssal_bones', label: 'Abyssal Bones', type: 'Abyss', apiGroup: 'exchange' },
  { key: 'uncut_gems', label: 'Uncut Gems', type: 'UncutGems', apiGroup: 'exchange' },
  {
    key: 'lineage_support_gems',
    label: 'Lineage Support Gems',
    type: 'LineageSupportGems',
    apiGroup: 'exchange'
  },
  { key: 'essences', label: 'Essences', type: 'Essences', apiGroup: 'exchange' },
  { key: 'soul_cores', label: 'Soul Cores', type: 'SoulCores', apiGroup: 'exchange' },
  { key: 'idols', label: 'Idols', type: 'Idols', apiGroup: 'exchange' },
  { key: 'runes', label: 'Runes', type: 'Runes', apiGroup: 'exchange' },
  { key: 'omens', label: 'Omens', type: 'Ritual', apiGroup: 'exchange' },
  { key: 'expedition', label: 'Expedition', type: 'Expedition', apiGroup: 'exchange' },
  {
    key: 'liquid_emotions',
    label: 'Liquid Emotions',
    type: 'Delirium',
    apiGroup: 'exchange'
  },
  {
    key: 'breach_catalyst',
    label: 'Breach Catalyst',
    type: 'Breach',
    apiGroup: 'exchange'
  },
  { key: 'verisium', label: 'Verisium', type: 'Verisium', apiGroup: 'exchange' },
  { key: 'unique_weapons', label: 'Unique Weapons', type: 'UniqueWeapons', apiGroup: 'item' },
  { key: 'unique_armours', label: 'Unique Armours', type: 'UniqueArmours', apiGroup: 'item' },
  {
    key: 'unique_accessories',
    label: 'Unique Accessories',
    type: 'UniqueAccessories',
    apiGroup: 'item'
  },
  { key: 'unique_flasks', label: 'Unique Flasks', type: 'UniqueFlasks', apiGroup: 'item' },
  { key: 'unique_charms', label: 'Unique Charms', type: 'UniqueCharms', apiGroup: 'item' },
  { key: 'unique_jewels', label: 'Unique Jewels', type: 'UniqueJewels', apiGroup: 'item' },
  {
    key: 'unique_relics',
    label: 'Unique Relics',
    type: 'UniqueSanctumRelics',
    apiGroup: 'item'
  },
  { key: 'unique_tablets', label: 'Unique Tablets', type: 'UniqueTablets', apiGroup: 'item' },
  {
    key: 'precursor_tablets',
    label: 'Precursor Tablets',
    type: 'PrecursorTablets',
    apiGroup: 'item'
  }
]

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function sendProgress(payload) {
  const msg = { type: 'progress', ...payload }
  if (process.parentPort && typeof process.parentPort.postMessage === 'function') {
    process.parentPort.postMessage(msg)
  } else if (typeof process.send === 'function') {
    process.send(msg)
  }
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Poe2FilterCreator/1.0',
      Accept: 'application/json, text/plain, */*'
    }
  })
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`)
  }
  return res.json()
}

async function resolveActiveLeague() {
  const leagues = await fetchJson(LEAGUES_ENDPOINT)
  if (!Array.isArray(leagues) || leagues.length === 0) {
    throw new Error('poe.ninja returned empty leagues list')
  }

  const preferred = process.env.POE2_NINJA_LEAGUE?.trim().toLowerCase()
  if (preferred) {
    const matched = leagues.find(
      (l) =>
        l &&
        typeof l.id === 'string' &&
        (l.id.toLowerCase() === preferred ||
          (typeof l.name === 'string' && l.name.toLowerCase().includes(preferred)))
    )
    if (matched) {
      return { id: matched.id, name: matched.name || matched.id }
    }
  }

  const challengeLeague =
    leagues.find(
      (l) =>
        l &&
        typeof l.id === 'string' &&
        !/standard|hardcore/i.test(`${l.id} ${l.name || ''}`)
    ) || leagues[0]

  return {
    id: challengeLeague.id,
    name: challengeLeague.name || challengeLeague.id
  }
}

function buildCategoryUrl(leagueId, cat) {
  const baseEndpoint =
    cat.apiGroup === 'exchange' ? EXCHANGE_OVERVIEW_ENDPOINT : ITEM_OVERVIEW_ENDPOINT
  return `${baseEndpoint}?league=${encodeURIComponent(leagueId)}&type=${encodeURIComponent(cat.type)}`
}

function toSlug(text = '') {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
}

function buildItemLookup(data) {
  const byId = new Map()
  const refs = Array.isArray(data?.items) ? data.items : []
  for (const ref of refs) {
    if (ref && ref.id !== undefined && ref.name) {
      byId.set(String(ref.id), {
        name: String(ref.name).trim(),
        detailsId: typeof ref.detailsId === 'string' ? ref.detailsId : undefined
      })
    }
  }
  return byId
}

function extractRates(lines, itemLookup, primaryCurrency = 'divine') {
  let divineToExalted = null
  let divineToChaos = null

  for (const line of lines) {
    const ref = line.id !== undefined ? itemLookup.get(String(line.id)) : undefined
    const name = (
      (typeof line.name === 'string' && line.name.trim()) ||
      ref?.name ||
      ''
    ).toLowerCase()

    const val =
      typeof line.primaryValue === 'number' && Number.isFinite(line.primaryValue)
        ? line.primaryValue
        : null

    if (!val || val <= 0) continue

    if (primaryCurrency === 'divine') {
      if (name === 'exalted orb') {
        divineToExalted = 1 / val
      } else if (name === 'chaos orb') {
        divineToChaos = 1 / val
      }
    } else if (primaryCurrency === 'exalted') {
      if (name === 'divine orb') {
        divineToExalted = val
      }
    } else if (primaryCurrency === 'chaos') {
      if (name === 'divine orb') {
        divineToChaos = val
      }
    }
  }

  return { divineToExalted, divineToChaos }
}

function normalizeEntry(line, itemLookup, cat, rates, primaryCurrency) {
  const ref = line.id !== undefined ? itemLookup.get(String(line.id)) : undefined
  const name =
    (typeof line.name === 'string' && line.name.trim()) ||
    ref?.name ||
    ''
  if (!name) return null

  const baseType =
    (typeof line.baseType === 'string' && line.baseType.trim()) ||
    undefined

  const rawPrice =
    typeof line.primaryValue === 'number' && Number.isFinite(line.primaryValue)
      ? line.primaryValue
      : null

  if (rawPrice === null || rawPrice <= 0) return null

  let divinePrice = null
  if (primaryCurrency === 'divine') {
    divinePrice = rawPrice
  } else if (primaryCurrency === 'exalted' && rates.divineToExalted) {
    divinePrice = rawPrice / rates.divineToExalted
  } else if (primaryCurrency === 'chaos' && rates.divineToChaos) {
    divinePrice = rawPrice / rates.divineToChaos
  } else {
    divinePrice = rawPrice
  }

  const exaltedPrice =
    divinePrice !== null && rates.divineToExalted
      ? divinePrice * rates.divineToExalted
      : primaryCurrency === 'exalted'
        ? rawPrice
        : null

  return {
    name,
    baseType,
    slug: ref?.detailsId || toSlug(name),
    economyCategory: cat.key,
    economyLabel: cat.label,
    divinePrice: divinePrice !== null ? Number(divinePrice.toFixed(6)) : null,
    exaltedPrice: exaltedPrice !== null ? Number(exaltedPrice.toFixed(2)) : null,
    rawPrice: Number(rawPrice.toFixed(6)),
    rawCurrency: primaryCurrency
  }
}

async function main() {
  const league = await resolveActiveLeague()
  console.log(`Ліга poe.ninja: ${league.name} (${league.id})`)

  const rawEntries = []
  let primaryCurrency = 'divine'
  let divineToExalted = null
  let divineToChaos = null

  for (let i = 0; i < ECONOMY_CATEGORIES.length; i++) {
    const cat = ECONOMY_CATEGORIES[i]
    const startPercent = Math.round((i / ECONOMY_CATEGORIES.length) * 100)

    sendProgress({
      category: cat.label,
      categoryIndex: i + 1,
      totalCategories: ECONOMY_CATEGORIES.length,
      percent: startPercent,
      message: `[${i + 1}/${ECONOMY_CATEGORIES.length}] ${cat.label}`
    })
    console.log(`[${i + 1}/${ECONOMY_CATEGORIES.length}] Завантаження ${cat.label}...`)

    try {
      const url = buildCategoryUrl(league.id, cat)
      const data = await fetchJson(url)
      const lines = Array.isArray(data?.lines) ? data.lines : []
      const itemLookup = buildItemLookup(data)

      const corePrimary =
        typeof data?.core?.primary === 'string' && data.core.primary.trim()
          ? data.core.primary.trim().toLowerCase()
          : null

      if (corePrimary) {
        primaryCurrency = corePrimary.includes('exalt')
          ? 'exalted'
          : corePrimary.includes('chaos')
            ? 'chaos'
            : 'divine'
      }

      if (cat.key === 'currency') {
        const extracted = extractRates(lines, itemLookup, primaryCurrency)
        divineToExalted = extracted.divineToExalted
        divineToChaos = extracted.divineToChaos
      }

      for (const line of lines) {
        rawEntries.push({ line, itemLookup, cat })
      }
    } catch (err) {
      console.error(`Помилка на ${cat.label}:`, err instanceof Error ? err.message : String(err))
    }

    sendProgress({
      category: cat.label,
      categoryIndex: i + 1,
      totalCategories: ECONOMY_CATEGORIES.length,
      percent: Math.round(((i + 1) / ECONOMY_CATEGORIES.length) * 100),
      message: `[${i + 1}/${ECONOMY_CATEGORIES.length}] ${cat.label}`
    })

    if (i < ECONOMY_CATEGORIES.length - 1) {
      await sleep(200)
    }
  }

  const rates = { divineToExalted, divineToChaos }
  const items = []

  for (const { line, itemLookup, cat } of rawEntries) {
    const normalized = normalizeEntry(line, itemLookup, cat, rates, primaryCurrency)
    if (normalized) {
      items.push(normalized)
    }
  }

  const payload = {
    updatedAt: new Date().toISOString(),
    league: league.id,
    leagueName: league.name,
    source: 'poe.ninja',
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

  await sleep(50)
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})