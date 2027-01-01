import fs from 'fs'
import path from 'path'
import * as cheerio from 'cheerio'
import {
  CONFIG,
  sleep,
  normalizeAssetUrl,
  extractFallbackDescription,
  resolveImageSource,
  downloadImage,
  fetchPage,
  fetchItemPageImage
} from './utils.mjs'
import { mergeVariations } from './textUtils.mjs'

if (process.env.POE2_DB_FILE) {
  CONFIG.outputPath = process.env.POE2_DB_FILE
}
if (process.env.POE2_ASSETS_DIR) {
  CONFIG.assetsBaseDir = process.env.POE2_ASSETS_DIR
}

function sendProgress(payload) {
  if (process.parentPort?.postMessage) {
    process.parentPort.postMessage(payload)
  } else if (typeof process.send === 'function') {
    process.send(payload)
  }
}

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
import { conquerorsTarget } from './targets/conquerors.mjs'
import { vaultKeysTarget } from './targets/vaultKeys.mjs'
import { uncutSupportGemsTarget } from './targets/uncutSupportGems.mjs'
import { jewelsTarget } from './targets/jewels.mjs'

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
  amuletsTarget,
  ringsTarget,
  beltsTarget,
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
  uncutSpiritGemsTarget,
  uncutSupportGemsTarget,*/
  conquerorsTarget,
 /* vaultKeysTarget,
  jewelsTarget*/
]

function isGemTargetConfig(targetConfig) {
  return (
    Boolean(targetConfig.allowGems) ||
    /gem|lineage/i.test(
      `${targetConfig.folder || ''} ${targetConfig.url || ''} ${targetConfig.categoryId || ''}`
    )
  )
}

async function fetchItemTooltip(hoverUrl, targetConfig) {
  if (!hoverUrl) return null
  try {
    const fullUrl = hoverUrl.startsWith('http')
      ? hoverUrl
      : hoverUrl.startsWith('//')
        ? `https:${hoverUrl}`
        : hoverUrl.startsWith('?')
          ? `${CONFIG.baseUrl}/us/hover${hoverUrl}`
          : `${CONFIG.baseUrl}${hoverUrl.startsWith('/') ? '' : '/'}${hoverUrl}`
    const response = await fetch(fullUrl, {
      headers: CONFIG.headers,
      signal: AbortSignal.timeout(7000)
    })
    if (!response.ok) return null

    const html = await response.text()
    const $h = cheerio.load(html)

    const allowGems = isGemTargetConfig(targetConfig)
    const rawPopupText = $h.text()
    if (/\bAscendancy:\s/i.test(rawPopupText)) {
      return { skip: true }
    }
    if (!allowGems && $h('.GemPopup, .gemPopup').length > 0) {
      return { skip: true }
    }

    const $tooltipImgEl = $h(
      '.itemboximage img, .newItemPopup img, .item_format img, .icon img'
    ).first().length
      ? $h('.itemboximage img, .newItemPopup img, .item_format img, .icon img').first()
      : $h('img[src*="2DItems"], img[data-src*="2DItems"], img[src*="item/"]').first()
    const rawTooltipSrc = $tooltipImgEl.attr('src') || ''
    const lazyTooltipSrc =
      $tooltipImgEl.attr('data-src') || $tooltipImgEl.attr('data-lazy-src') || ''
    const tooltipImg =
      !rawTooltipSrc || rawTooltipSrc.startsWith('data:image') ? lazyTooltipSrc : rawTooltipSrc

    $h('.d-none, [style*="display:none"]').remove()
    const isUniqueItem =
      $h('.unique, .text-unique, .UniquePopup, .uniqueName, .uniqueItem, [style*="#af6025"]')
        .length > 0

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

async function scrapeItemClass(targetConfig, targetIndex, totalTargets) {
  const { url, categoryId, folder, getGroup } = targetConfig
  const items = []
  const targetDir = path.resolve(path.join(CONFIG.assetsBaseDir, folder))
  fs.mkdirSync(targetDir, { recursive: true })

  const targetLabel = categoryId || folder || url
  sendProgress({
    type: 'progress',
    category: targetLabel,
    categoryIndex: targetIndex + 1,
    totalCategories: totalTargets,
    percent: (targetIndex / Math.max(totalTargets, 1)) * 100
  })

  const $ = await fetchPage(url)
  const allowGems = isGemTargetConfig(targetConfig)

  let $scope = $(targetConfig.containerSelector || 'body')
  if (!targetConfig.containerSelector) {
    const $itemTabs = $('.tab-pane').filter((_, el) => {
      const id = $(el).attr('id') || ''
      return /(?:Item|Unique)$/i.test(id)
    })
    if ($itemTabs.length > 0) {
      $scope = $itemTabs
    }
  }

  const rawLinks = $scope
    .find(targetConfig.linkSelector || 'a[data-hover]')
    .not('.KeywordPopups')
    .filter((_, el) => {
      const $el = $(el)
      const hover = $el.attr('data-hover') || ''
      const href = $el.attr('href') || ''
      const text = $el.text().trim()
      const aClass = ($el.attr('class') || '').toLowerCase()
      if (!text) return false

      if (targetConfig.linkSelector) return true

      // Ігноруємо вкладки-референси та посилання всередині описів/модів/вимог
      if ($el.closest('.tab-pane[id$="Ref"]').length > 0) return false
      if (
        $el.closest('.explicitMod, .implicitMod, .descrText, .requirements, .property, .flavourText')
          .length > 0
      ) {
        return false
      }

      // Відсіюємо скіли та камені для не-гем категорій
      if (!allowGems && /\bgem(?:item|_red|_green|_blue|_white)\b/.test(aClass)) {
        return false
      }

      if (
        /passivetree|passiveskill|subtree|keystone|notable|MonsterTooltip|NpcTooltip|SkillTooltip|GemTooltip|BuffTooltip|SpellTooltip|ascendancy/i.test(
          hover + href
        )
      ) {
        return false
      }

      if (hover.startsWith('?')) {
        if (!aClass) return true
        return /item|unique|currency|omen/i.test(aClass) || (allowGems && /\bgem/i.test(aClass))
      }

      return (
        /baseitemtypes|uniquearmours|uniqueweapons|uniqueitems|uniqueflasks|omen/i.test(hover) ||
        /omen_|\/us\//i.test(href)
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

    const percent =
      ((targetIndex + processedCount / Math.max(itemLinks.length, 1)) /
        Math.max(totalTargets, 1)) *
      100
    sendProgress({
      type: 'progress',
      category: resolvedCategoryId || targetLabel,
      categoryIndex: targetIndex + 1,
      totalCategories: totalTargets,
      itemName: name,
      itemIndex: processedCount,
      totalItems: itemLinks.length,
      percent
    })

    process.stdout.write(
      `\r[${resolvedCategoryId}] Обробка (${processedCount}/${itemLinks.length}): ${name}...      `
    )

    let tooltipData = await fetchItemTooltip($el.attr('data-hover'), targetConfig)
    await sleep(CONFIG.delays.betweenItems)

    if (tooltipData?.skip) continue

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

    let imgSrc = targetConfig.skipCardImage
      ? tooltipData?.fallbackIcon || ''
      : resolveImageSource($el, tooltipData)
    if (imgSrc && /SkillIcons|SpellIcons/i.test(imgSrc)) imgSrc = null
    if (!imgSrc || /site|logo/i.test(imgSrc)) {
      imgSrc = await fetchItemPageImage($el.attr('href'), name)
      await sleep(CONFIG.delays.betweenItems)
    }
    if (imgSrc && /SkillIcons|SpellIcons/i.test(imgSrc)) {
      const $fallbackImg = $el
        .closest('tr, .col, .d-flex, td')
        .find('img:not([src*="SkillIcons"]):not([src*="SpellIcons"])')
        .first()
      const rawFallback = $fallbackImg.attr('src') || ''
      const lazyFallback = $fallbackImg.attr('data-src') || $fallbackImg.attr('data-lazy-src') || ''
      const fallbackImg =
        !rawFallback || rawFallback.startsWith('data:image') ? lazyFallback : rawFallback
      if (fallbackImg) imgSrc = fallbackImg
    }

    let localPath = ''
    if (imgSrc && !/site|logo/i.test(imgSrc)) {
      localPath = await downloadImage(normalizeAssetUrl(imgSrc), name, folder)
    }

    if (!localPath) {
      console.warn('\n⚠️ NO ICON:', name, {
        href: $el.attr('href'),
        hover: $el.attr('data-hover')?.slice(0, 60),
        resolvedImgSrc: imgSrc
      })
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

    const prevIconsById = new Map(
      filteredExisting.filter((item) => item.iconUrl).map((item) => [item.id, item.iconUrl])
    )
    const itemsMap = new Map(filteredExisting.map((item) => [item.id, item]))

    const freshlyScraped = []
    const scrapedScopes = []
    const totalTargets = SCRAPE_TARGETS.length

    for (let i = 0; i < totalTargets; i++) {
      const target = SCRAPE_TARGETS[i]
      const targetItems = await scrapeItemClass(target, i, totalTargets)
      if (targetItems.length > 0) {
        const categories = new Set(
          [target.categoryId, ...targetItems.map((item) => item.categoryId)].filter(Boolean)
        )
        const folderPrefix = target.folder ? `assets/img/${target.folder}/` : null
        scrapedScopes.push({ categories, folderPrefix })
        freshlyScraped.push(...targetItems)
      }
      await sleep(CONFIG.delays.betweenTargets)
    }

    for (const [id, item] of itemsMap.entries()) {
      const shouldReplace = scrapedScopes.some(
        ({ categories, folderPrefix }) =>
          categories.has(item.categoryId) &&
          (!folderPrefix || !item.iconUrl || item.iconUrl.startsWith(folderPrefix))
      )
      if (shouldReplace) {
        itemsMap.delete(id)
      }
    }

    for (const item of freshlyScraped) {
      if (!item.iconUrl && prevIconsById.has(item.id)) {
        item.iconUrl = prevIconsById.get(item.id)
      }
      itemsMap.set(item.id, item)
    }

    const allItems = Array.from(itemsMap.values())
    fs.mkdirSync(path.dirname(CONFIG.outputPath), { recursive: true })
    const tmpPath = `${CONFIG.outputPath}.tmp`
    fs.writeFileSync(tmpPath, JSON.stringify(allItems, null, 2), 'utf-8')
    fs.renameSync(tmpPath, CONFIG.outputPath)

    sendProgress({ type: 'progress', message: 'Готово', percent: 100 })
    console.log(`\nВсього збережено: ${allItems.length} предметів у ${CONFIG.outputPath}`)
    await sleep(100)
    process.exit(0)
  } catch (error) {
    console.error('Помилка парсингу:', error)
    await sleep(100)
    process.exit(1)
  }
}

run()
