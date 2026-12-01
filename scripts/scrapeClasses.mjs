import fs from 'fs'
import path from 'path'
import { CONFIG, sleep, fetchPage } from './utils.mjs'

const IGNORED_SECTIONS = new Set(['Microtransactions', 'Hideouts', 'Items'])
const IGNORED_LINKS = new Set([
  'Items',
  'Unique',
  'Cultivated',
  'Gem',
  'Flasks',
  'Hideouts',
  'Hideout Doodads',
  'Strongbox'
])

function normalizeHref(href) {
  if (!href) return null
  if (href.startsWith('http')) return href
  if (href.startsWith('/')) return href
  return `/us/${href}`
}

// Витягує точне значення поля "Class" (Item Filter) зі сторінки предмета
function extractFilterClass($page) {
  let result = null

  $page('div, td, th, span, label').each((_, el) => {
    if (result) return
    const $el = $page(el)
    const ownText = $el.clone().children().remove().end().text().replace(/\s+/g, ' ').trim()
    if (ownText !== 'Class') return

    const nextSiblingText = $el.next().text().replace(/\s+/g, ' ').trim()
    const parentNextText = $el.parent().next().text().replace(/\s+/g, ' ').trim()

    // На poe2db заголовок "Class" і саме значення часто лежать в одній комірці
    const parentText = $el
      .parent()
      .clone()
      .find('script, style')
      .remove()
      .end()
      .text()
      .replace(/\s+/g, ' ')
      .trim()
    const fromParent = parentText.startsWith('Class ')
      ? parentText.slice('Class '.length).trim()
      : ''

    for (const candidate of [nextSiblingText, fromParent, parentNextText]) {
      if (
        candidate &&
        candidate.length >= 2 &&
        candidate.length <= 40 &&
        !candidate.includes(':') &&
        !/^(Item Filter|Class)$/i.test(candidate)
      ) {
        result = candidate
        break
      }
    }
  })

  return result
}

async function resolveExactClassFromCategory(categoryUrl) {
  try {
    const $cat = await fetchPage(categoryUrl)
    const $scope = $cat('.tab-content, .table, main, .card-body').length
      ? $cat('.tab-content, .table, main, .card-body')
      : $cat('body')

    const isBadLink = (hover, href, text) =>
      !href ||
      !text ||
      href.startsWith('#') ||
      /Passive|Monster|Npc|Buff|Spell|Ascendancy|SkillTooltip/i.test(hover + href)

    const collectHrefs = ($links) => {
      const urls = []
      $links.each((_, el) => {
        const href = normalizeHref($cat(el).attr('href'))
        if (href && !urls.includes(href)) urls.push(href)
      })
      return urls
    }

    // 1. Пріоритет: тільки базові предмети (BaseItemTypes), без уніків
    const baseLinks = $scope
      .find('a[data-hover]')
      .not('.KeywordPopups, .unique, .text-unique')
      .filter((_, el) => {
        const hover = $cat(el).attr('data-hover') || ''
        const href = $cat(el).attr('href') || ''
        const text = $cat(el).text().trim()
        if (isBadLink(hover, href, text)) return false
        if (/Unique/i.test(hover)) return false
        return hover.includes('BaseItemTypes')
      })

    // 2. Фолбек: інші не-унікальні предмети (для Trial Coins, Pinnacle Keys, Gems тощо)
    const fallbackLinks = $scope
      .find('a[data-hover]')
      .not('.KeywordPopups, .unique, .text-unique')
      .filter((_, el) => {
        const hover = $cat(el).attr('data-hover') || ''
        const href = $cat(el).attr('href') || ''
        const text = $cat(el).text().trim()
        if (isBadLink(hover, href, text)) return false
        if (/Unique/i.test(hover)) return false
        return true
      })

    const candidates = [...collectHrefs(baseLinks), ...collectHrefs(fallbackLinks)].slice(0, 3)
    if (candidates.length === 0) return { exactClass: null, sampleHref: null }

    for (const sampleHref of candidates) {
      await sleep(CONFIG.delays.betweenItems)
      const $itemPage = await fetchPage(sampleHref)
      const exactClass = extractFilterClass($itemPage)
      if (exactClass) {
        return { exactClass, sampleHref }
      }
    }

    return { exactClass: null, sampleHref: candidates[0] }
  } catch (err) {
    console.warn(`\n⚠️ Не вдалося перевірити ${categoryUrl}:`, err.message)
    return { exactClass: null, sampleHref: null }
  }
}

async function run() {
  const $ = await fetchPage('/us/Items')
  const groups = []

  const $itemCard = $('.card')
    .filter((_, el) => $(el).find('.card-header').first().text().trim() === 'Item')
    .first()

  const $container = $itemCard.length ? $itemCard.find('.card-body').first() : $('body')

  $container.children('div, p, ul, li').each((_, row) => {
    const $row = $(row)
    const $links = $row.find('a[href]')
    if ($links.length === 0) return

    const withoutLinks = $row.clone()
    withoutLinks.find('a').remove()
    const sectionName = withoutLinks
      .text()
      .split('•')[0]
      .replace(/\s+/g, ' ')
      .trim()

    if (!sectionName || IGNORED_SECTIONS.has(sectionName)) return

    const entries = []
    $links.each((__, link) => {
      const label = $(link).text().replace(/\s+/g, ' ').trim()
      const href = normalizeHref($(link).attr('href'))
      if (!label || !href || IGNORED_LINKS.has(label)) return
      if (entries.some((e) => e.href === href)) return
      entries.push({ label, href })
    })

    if (entries.length > 0) {
      groups.push({ section: sectionName, entries })
    }
  })

  console.log(`Знайдено секцій: ${groups.length}`)

  const result = []
  const seenClasses = new Set()
  const skipped = []

  for (const group of groups) {
    const validClasses = []

    for (const entry of group.entries) {
      process.stdout.write(`\rПеревірка [${group.section}] ${entry.label}...                  `)
      const { exactClass, sampleHref } = await resolveExactClassFromCategory(entry.href)

      if (!exactClass) {
        skipped.push(`${entry.label} (Class не знайдено${sampleHref ? ` на ${sampleHref}` : ''})`)
      } else if (seenClasses.has(exactClass)) {
        skipped.push(`${entry.label} -> ${exactClass} (дублікат)`)
      } else {
        seenClasses.add(exactClass)
        validClasses.push({
          itemClass: exactClass,
          sourceUrl: entry.href,
          verified: true
        })
      }

      await sleep(CONFIG.delays.betweenItems)
    }

    if (validClasses.length > 0) {
      result.push({
        section: group.section,
        classes: validClasses
      })
    }
  }

  const outPath = path.resolve(path.dirname(CONFIG.outputPath), 'itemClasses.json')
  fs.writeFileSync(outPath, JSON.stringify(result, null, 2), 'utf-8')

  console.log(`\n\nГотово! Збережено ${seenClasses.size} валідних класів у ${outPath}`)
  if (skipped.length > 0) {
    console.log('\nПропущено:')
    skipped.forEach((line) => console.log(`  - ${line}`))
  }
}

run()