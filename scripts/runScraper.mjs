import fs from 'fs'
import path from 'path'
import * as cheerio from 'cheerio'
import {
  CONFIG,
  sleep,
  extractFallbackDescription,
  resolveImageSource,
  downloadImage,
  fetchPage,
  fetchItemPageImage
} from './utils.mjs'
import { mergeVariations } from './textUtils.mjs'

// ==========================================
// 1. ІМПОРТ ОКРЕМИХ ЦІЛЕЙ
// ==========================================
import { currencyTarget } from './targets/currency.mjs'
import { expeditionLogbookTarget } from './targets/expeditionLogbook.mjs'
import { mapFragmentsTarget } from './targets/mapFragments.mjs'
import { pinnacleKeysTarget } from './targets/pinnacleKeys.mjs'
import { breachstoneTarget } from './targets/breachstone.mjs'
import { wombgiftsTarget } from './targets/wombgifts.mjs'
import { omensTarget } from './targets/omens.mjs'
import { augmentsTarget } from './targets/augments.mjs'
import { ultimatumTarget } from './targets/ultimatum.mjs'
import { essenceTarget } from './targets/essence.mjs'
import { sekhemasTarget } from './targets/sekhemas.mjs'
import { templeTarget } from './targets/temple.mjs'
import { lineageTarget } from './targets/lineage.mjs'

// ==========================================
// 2. ІМПОРТ ЦІЛЕЙ ДЛЯ ЕКІПІРОВКИ
// ==========================================
import { amuletsTarget } from './targets/amulets.mjs'
import { ringsTarget } from './targets/rings.mjs'
import { beltsTarget } from './targets/belts.mjs'
import { helmetsTarget } from './targets/helmets.mjs'
import { glovesTarget } from './targets/gloves.mjs'
import { bootsTarget } from './targets/boots.mjs'
import { bodyArmourTarget } from './targets/body.mjs'
import { shieldTarget } from './targets/shield.mjs'
import { focusTarget } from './targets/focus.mjs'
import { flasksTarget } from './targets/flasks.mjs'
import { wandsTarget } from './targets/wands.mjs'
import { twoHMacesTarget } from './targets/twoHMace.mjs'
import { oneHMacesTarget } from './targets/oneHMace.mjs'
import { bowsTarget } from './targets/bows.mjs'
import { quiversTarget } from './targets/quivers.mjs'
import { stavesTarget } from './targets/staves.mjs'
import { quarterstavesTarget } from './targets/quarterstaves.mjs'
import { talismansTarget } from './targets/talismans.mjs'
import { spearsTarget } from './targets/spears.mjs'
import { sceptresTarget } from './targets/sceptres.mjs'
import { crossbowsTarget } from './targets/crossbows.mjs'
import { oneHSwordsTarget } from './targets/oneHSwords.mjs'
import { twoHSwordsTarget } from './targets/twoHSwords.mjs'
import { oneHAxesTarget } from './targets/oneHAxes.mjs'
import { twoHAxesTarget } from './targets/twoHAxes.mjs'
import { clawsTarget } from './targets/Claws.mjs'
import { daggersTarget } from './targets/daggers.mjs'
import { flailsTarget } from './targets/flails.mjs'
import { trapsTarget } from './targets/traps.mjs'
import { bucklersTarget } from './targets/bucklers.mjs'
import { charmsTarget } from './targets/charms.mjs'
import { tabletsTarget } from './targets/tablets.mjs'
import { waystonesTarget } from './targets/waystones.mjs'
import { uncutSkillGemsTarget } from './targets/uncutSkillGems.mjs'
import { uncutSpiritGemsTarget } from './targets/uncutSpiritGems.mjs'

// ==========================================
// 3. ЗБИРАННЯ В ОДИН МАСИВ ДЛЯ ЦИКЛУ
// ==========================================
const SCRAPE_TARGETS = [
  /*currencyTarget, 
  expeditionLogbookTarget,
  mapFragmentsTarget,
  pinnacleKeysTarget,
  breachstoneTarget,
  wombgiftsTarget,
  omensTarget,
  augmentsTarget,
  ultimatumTarget,
  essenceTarget,
  sekhemasTarget,
  templeTarget,
  lineageTarget,
  amuletsTarget, */
  ringsTarget,
  /*beltsTarget,
  helmetsTarget,
  glovesTarget,
  bootsTarget,
  bodyArmourTarget,
  shieldTarget,
  focusTarget,
  flasksTarget,
  wandsTarget,
  oneHMacesTarget,
  twoHMacesTarget,
  bowsTarget,
  quiversTarget,
  stavesTarget,
  quarterstavesTarget,
  talismansTarget,
  spearsTarget,
  sceptresTarget,
  crossbowsTarget,
  oneHSwordsTarget,
  twoHSwordsTarget,
  oneHAxesTarget,
  twoHAxesTarget,
  clawsTarget,
  daggersTarget,
  flailsTarget,
  trapsTarget,
  bucklersTarget,
  charmsTarget,
  tabletsTarget,
  waystonesTarget,
  uncutSkillGemsTarget,
  uncutSpiritGemsTarget*/
]

async function fetchItemTooltip(hoverUrl, targetConfig) {
  if (!hoverUrl) return null
  try {
    const fullUrl = hoverUrl.startsWith('http')
      ? hoverUrl
      : `${CONFIG.baseUrl}${hoverUrl.startsWith('/') ? '' : '/'}${hoverUrl}`
    const response = await fetch(fullUrl, {
      headers: CONFIG.headers,
      signal: AbortSignal.timeout(7000)
    })
    if (!response.ok) return null

    const html = await response.text()
    const $h = cheerio.load(html)

    const tooltipImg =
      $h('.itemboximage img, .item_format img, .icon img').first().attr('src') ||
      $h('img[src*="item/"]').first().attr('src') ||
      ''
    $h('.d-none, [style*="display:none"]').remove()
    const isUniqueItem = $h('.unique, .text-unique, [style*="#af6025"]').length > 0

    const descList = []
    const defaultSelectors = '.explicitMod, .implicitMod, .property, .flex-grow-1, .descrText'
    const currentSelectors = targetConfig.selectors || defaultSelectors
    $h(currentSelectors).each((_, el) => {
      if ($h(el).parents(currentSelectors).length > 0) return
      const $el = $h(el).clone()
      $el.find('.default').remove()
      $el.children('div').has('a[data-hover]').remove()
      $el.find('br').replaceWith('\n')
      $el.find('a').each((_, a) => {
        $h(a).replaceWith(` ${$h(a).text()} `)
      })
      let text = $el
        .text()
        .replace(/[ \t]+/g, ' ')
        .replace(/\n[ \t]+/g, '\n')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n\s*\n/g, '\n')
        .trim()

      if (text) {
        const unwantedPrefixes = ['Breachstones']

        for (const prefix of unwantedPrefixes) {
          const regex = new RegExp(`^${prefix}\\s*\\n?`, 'i')
          text = text.replace(regex, '').trim()
        }
      }

      if (text && !text.toLowerCase().includes('stack size')) {
        if (!descList.some((existing) => existing.includes(text) || text.includes(existing))) {
          descList.push(text)
        }
      }
    })

    let description = descList.join('\n').trim()
    if (!description) description = extractFallbackDescription($h)
    description = targetConfig.formatDescriptionFn(description, targetConfig)
    const instructions = $h('i, em, .text-muted i, .instruction, .flavourText, .descrText')
      .first()
      .text()
      .replace(/\s+/g, ' ')
      .trim()

    return {
      description: description || undefined,
      instructions: instructions || undefined,
      fallbackIcon: tooltipImg || undefined,
      isUnique: isUniqueItem
    }
  } catch (err) {
    console.error(`Помилка завантаження опису для ${hoverUrl}:`, err.message)
    return null
  }
}

async function scrapeItemClass(targetConfig) {
  const { url, categoryId, folder, getGroup } = targetConfig
  const items = []
  const targetDir = path.resolve(path.join(CONFIG.assetsBaseDir, folder))
  fs.mkdirSync(targetDir, { recursive: true })

  const $ = await fetchPage(url)

  const containerSelector = targetConfig.containerSelector || 'body'
  const rawLinks = $(containerSelector)
    .find('a[data-hover]')
    .not('.KeywordPopups')
    .filter((_, el) => {
      const hover = $(el).attr('data-hover') || ''
      const href = $(el).attr('href') || ''
      const text = $(el).text().trim()
      if (
        /passivetree|passiveskill|subtree|keystone|notable|MonsterTooltip|NpcTooltip|SkillTooltip|GemTooltip|BuffTooltip|SpellTooltip|ascendancy/i.test(
          hover + href
        )
      ) {
        return false
      }
      return (
        text.length > 0 &&
        (hover.includes('BaseItemTypes') ||
          hover.includes('UniqueArmours') ||
          hover.includes('UniqueWeapons') ||
          hover.includes('UniqueItems') ||
          hover.includes('UniqueFlasks') ||
          hover.includes('Omen') ||
          href.includes('Omen_') ||
          href.includes('/us/'))
      )
    })
    .toArray()

  const seenUrls = new Set()
  const itemLinks = rawLinks.filter((el) => {
    const uniqueKey = targetConfig.useMergeVariations
      ? $(el).attr('data-hover') || $(el).attr('href') || $(el).text().trim()
      : $(el).attr('href') || $(el).text().trim() || $(el).attr('data-hover')

    if (!uniqueKey || seenUrls.has(uniqueKey)) return false
    seenUrls.add(uniqueKey)
    return true
  })

  console.log(`Знайдено цільових посилань: ${itemLinks.length}`)
  let processedCount = 0

  for (const el of itemLinks) {
    const $el = $(el)
    let name = $el.text().trim()
    if (!name) continue
    name = name
      .split('\n')[0]
      .replace(/Stack Size.*$/i, '')
      .trim()

    if (targetConfig.filterItem && !targetConfig.filterItem(name)) continue

    const resolvedCategoryId =
      typeof targetConfig.getCategoryId === 'function'
        ? targetConfig.getCategoryId(name)
        : categoryId
    processedCount++
    process.stdout.write(
      `\r[${resolvedCategoryId}] Обробка (${processedCount}/${itemLinks.length}): ${name}...      `
    )

    let tooltipData = await fetchItemTooltip($el.attr('data-hover'), targetConfig)
    await sleep(CONFIG.delays.betweenItems)

    if (!tooltipData?.description) {
      const $card = $el.closest('.col, tr, .d-flex')
      if ($card.length) {
        const fallbackSelectors = `.descrText, ${targetConfig.selectors}`
        const $mods = $card.find(fallbackSelectors)
        if ($mods.length) {
          const lines = []
          $mods.each((_, elem) => {
            const clone = $(elem).clone()
            clone.find('br').replaceWith(' ')
            const txt = clone.text().replace(/\s+/g, ' ').trim()
            if (txt && txt.length > 3 && !lines.includes(txt)) lines.push(txt)
          })
          if (lines.length > 0) {
            const inlineText = targetConfig.formatDescriptionFn(lines.join('\n'), targetConfig)
            if (inlineText && inlineText.length > 5) {
              tooltipData = tooltipData || {}
              tooltipData.description = inlineText
            }
          }
        }
      }
    }

    if (targetConfig.filterItem && !targetConfig.filterItem(name, tooltipData?.description))
      continue

    const existingItem = items.find((i) => i.name === name)

    if (existingItem && targetConfig.useMergeVariations) {
      if (tooltipData?.description) {
        const currentDesc = existingItem.tooltip?.description || ''
        existingItem.tooltip = existingItem.tooltip || {}
        existingItem.tooltip.description = mergeVariations(currentDesc, tooltipData.description)
      }
      continue
    }

    let finalId = name
    if (existingItem && !targetConfig.useMergeVariations) {
      let counter = 1
      while (items.some((i) => i.id === finalId)) {
        finalId = `${name}_${counter}`
        counter++
      }
    }

    let imgSrc = resolveImageSource($el, tooltipData)
    if (imgSrc && /SkillIcons|SpellIcons/i.test(imgSrc)) imgSrc = null
    if (!imgSrc || /site|logo/i.test(imgSrc)) {
      imgSrc = await fetchItemPageImage($el.attr('href'), name)
      await sleep(CONFIG.delays.betweenItems)
    }
    if (imgSrc && /SkillIcons|SpellIcons/i.test(imgSrc)) {
      const fallbackImg = $el
        .closest('tr, .col, .d-flex, td')
        .find('img:not([src*="SkillIcons"]):not([src*="SpellIcons"])')
        .first()
        .attr('src')
      if (fallbackImg) imgSrc = fallbackImg
    }

    let localPath = ''
    if (imgSrc && !/site|logo/i.test(imgSrc)) {
      localPath = await downloadImage(
        imgSrc.startsWith('http')
          ? imgSrc
          : `${CONFIG.baseUrl}${imgSrc.startsWith('/') ? '' : '/'}${imgSrc}`,
        name,
        folder
      )
    }

    let itemWidth = targetConfig.width || 1
    let itemHeight = targetConfig.height || 1

    if (typeof targetConfig.getDimensions === 'function') {
      const customSize = targetConfig.getDimensions(name, tooltipData?.description)
      if (customSize) {
        itemWidth = customSize.width || itemWidth
        itemHeight = customSize.height || itemHeight
      }
    }

    const isUnique =
      $el.attr('class')?.toLowerCase().includes('unique') ||
      $el.attr('style')?.toLowerCase().includes('#af6025') ||
      (tooltipData && tooltipData.isUnique) ||
      false

    items.push({
      id: finalId,
      name: name,
      categoryId: resolvedCategoryId,
      group: getGroup ? getGroup(name, tooltipData?.description, isUnique) : 'Basic',
      iconUrl: localPath,
      width: itemWidth,
      height: itemHeight,
      tooltip:
        tooltipData && (tooltipData.description || tooltipData.instructions)
          ? { description: tooltipData.description, instructions: tooltipData.instructions }
          : undefined
    })
  }
  console.log(
    `\n[${categoryId || targetConfig.getCategoryId?.('Dynamic')}] Успішно опрацьовано предметів: ${items.length}`
  )
  return items
}

async function run() {
  try {
    let existingItems = []
    if (fs.existsSync(CONFIG.outputPath)) {
      try {
        existingItems = JSON.parse(fs.readFileSync(CONFIG.outputPath, 'utf-8').trim() || '[]')
      } catch {
        console.warn('⚠️ itemsDb.json некоректний. Починаємо заново.')
      }
    }

    const filteredExisting = existingItems
      .filter((item) => {
        const targetConf = SCRAPE_TARGETS.find(
          (t) =>
            t.categoryId === item.categoryId || t.getCategoryId?.(item.name) === item.categoryId
        )
        if (targetConf && targetConf.filterItem) {
          return targetConf.filterItem(item.name, item.tooltip?.description)
        }
        return true
      })
      .map((item) => {
        if (item.tooltip?.description) {
          const targetConf = SCRAPE_TARGETS.find(
            (t) =>
              t.categoryId === item.categoryId || t.getCategoryId?.(item.name) === item.categoryId
          )
          if (targetConf && targetConf.formatDescriptionFn) {
            const cleanDesc = targetConf.formatDescriptionFn(item.tooltip.description, targetConf)
            if (cleanDesc) item.tooltip.description = cleanDesc
            else delete item.tooltip.description
          }
        }
        if (item.tooltip && !item.tooltip.description && !item.tooltip.instructions)
          delete item.tooltip
        return item
      })

    const itemsMap = new Map(filteredExisting.map((item) => [item.id, item]))

    for (const target of SCRAPE_TARGETS) {
      const targetItems = await scrapeItemClass(target)
      for (const item of targetItems) itemsMap.set(item.id, item)
      await sleep(CONFIG.delays.betweenTargets)
    }

    const allItems = Array.from(itemsMap.values())
    fs.mkdirSync(path.dirname(CONFIG.outputPath), { recursive: true })
    fs.writeFileSync(CONFIG.outputPath, JSON.stringify(allItems, null, 2), 'utf-8')

    console.log(`\nВсього збережено: ${allItems.length} предметів у ${CONFIG.outputPath}`)
  } catch (error) {
    console.error('Помилка парсингу:', error)
  }
}

run()
