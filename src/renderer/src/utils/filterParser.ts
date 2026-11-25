import {
  ItemStyle,
  FilterTag,
  FilterCondition,
  MinimapColor,
  MinimapShape,
  EffectColor,
  ComparisonOp
} from '../Store/useStore'

const detectCategory = (section: string, blockText: string, items: string[]): string => {
  const lowerSec = section.toLowerCase()
  const lowerBlock = blockText.toLowerCase()

  if (lowerSec.includes('currency')) return 'Currency'
  if (lowerSec.includes('fragment') || lowerSec.includes('splinter') || lowerSec.includes('scarab'))
    return 'Fragment'
  if (lowerSec.includes('divination')) return 'Divination'
  if (lowerSec.includes('map') || lowerSec.includes('waystone')) return 'Maps'
  if (lowerSec.includes('gem')) return 'Gem'
  if (lowerSec.includes('unique')) return 'Unique'
  if (
    lowerSec.includes('delirium') ||
    lowerSec.includes('distillation') ||
    lowerSec.includes('essence') ||
    lowerSec.includes('omen') ||
    lowerSec.includes('ritual') ||
    lowerSec.includes('expedition')
  )
    return 'Mechanics'

  const classMatch = blockText.match(/Class\s+(?:==\s*)?"?([^"\n]+)"?/i)
  if (classMatch) {
    const cls = classMatch[1].toLowerCase()
    if (cls.includes('currency')) return 'Currency'
    if (cls.includes('map') || cls.includes('waystone')) return 'Maps'
    if (cls.includes('gem')) return 'Gem'
    if (cls.includes('divination')) return 'Divination'
    if (cls.includes('flask')) return 'Flasks'
    if (cls.includes('jewel')) return 'Jewels'
  }

  const joinedItems = items.join(' ').toLowerCase()
  if (/orb|scroll|bauble|chisel|prism|mirror|shard|scrap|whetstone/.test(joinedItems))
    return 'Currency'
  if (/splinter|fragment|scarab|breachstone|offering/.test(joinedItems)) return 'Fragment'
  if (/catalyst|essence|oil|distillation|omen|tattoo/.test(joinedItems)) return 'Mechanics'
  if (/waystone|map/.test(joinedItems)) return 'Maps'
  if (/socket|leveling|gear|armour|weapon/.test(lowerBlock)) return 'Equipment'

  return section && section !== 'General' ? section : 'Other'
}

export const parseFilterText = (
  text: string
): { styles: Record<string, ItemStyle>; tags: Record<string, FilterTag> } => {
  const newStyles: Record<string, ItemStyle> = {}
  const newTags: Record<string, FilterTag> = {}

  const normalizedText = text.replace(/\r\n/g, '\n')
  const lines = normalizedText.split('\n')

  let currentBlockLines: string[] = []
  let pendingComments: string[] = []
  let blockCounter = 1
  let currentSection = 'General'

  const processBlock = (blockLines: string[], comments: string[], section: string): void => {
    if (blockLines.length === 0) return

    const blockText = blockLines.join('\n')
    const firstLine = blockLines[0].trim()
    const isHide = /^Hide\b/i.test(firstLine)

    const parsedStyle: ItemStyle = { hidden: isHide }

    const tc = blockText.match(/SetTextColor\s+(\d+)\s+(\d+)\s+(\d+)(?:\s+(\d+))?/i)
    if (tc) parsedStyle.textColor = { r: +tc[1], g: +tc[2], b: +tc[3], a: tc[4] ? +tc[4] : 255 }

    const bg = blockText.match(/SetBackgroundColor\s+(\d+)\s+(\d+)\s+(\d+)(?:\s+(\d+))?/i)
    if (bg)
      parsedStyle.backgroundColor = { r: +bg[1], g: +bg[2], b: +bg[3], a: bg[4] ? +bg[4] : 255 }

    const bc = blockText.match(/SetBorderColor\s+(\d+)\s+(\d+)\s+(\d+)(?:\s+(\d+))?/i)
    if (bc) parsedStyle.borderColor = { r: +bc[1], g: +bc[2], b: +bc[3], a: bc[4] ? +bc[4] : 255 }

    const fs = blockText.match(/SetFontSize\s+(\d+)/i)
    if (fs) parsedStyle.fontSize = +fs[1]

    const mi = blockText.match(/MinimapIcon\s+(\d+)\s+([a-zA-Z]+)\s+([a-zA-Z]+)/i)
    if (mi)
      parsedStyle.minimapIcon = {
        size: +mi[1] as 0 | 1 | 2,
        color: mi[2] as MinimapColor,
        shape: mi[3] as MinimapShape
      }

    const pe = blockText.match(/PlayEffect\s+([a-zA-Z]+)(?:\s+(Temp))?/i)
    if (pe) parsedStyle.playEffect = { color: pe[1] as EffectColor, temp: !!pe[2] }

    const pas = blockText.match(/PlayAlertSound\s+(\d+)(?:\s+(\d+))?/i)
    if (pas) parsedStyle.alertSound = { id: +pas[1], volume: pas[2] ? +pas[2] : 300 }

    const cas = blockText.match(
      /(CustomAlertSoundOptional|CustomAlertSound)\s+"([^"]+)"(?:\s+(\d+))?/i
    )
    if (cas) {
      parsedStyle.customSound = {
        optional: cas[1].toLowerCase() === 'customalertsoundoptional',
        soundFile: cas[2],
        volume: cas[3] ? +cas[3] : 300
      }
    }

    if (/DisableDropSound/i.test(blockText)) {
      parsedStyle.enableDropSound = false
    } else if (/EnableDropSound/i.test(blockText)) {
      parsedStyle.enableDropSound = true
    }

    const conditions: FilterCondition[] = []
    const areaRegex = /AreaLevel\s*(<=|>=|==|<|>)\s*(\d+)/gi
    let areaMatch
    while ((areaMatch = areaRegex.exec(blockText)) !== null) {
      conditions.push({
        id: `cond_area_${Date.now()}_${Math.random()}`,
        type: 'AreaLevel',
        operator: areaMatch[1] as ComparisonOp,
        value: +areaMatch[2]
      })
    }

    const stackRegex = /StackSize\s*(<=|>=|==|<|>)\s*(\d+)/gi
    let stackMatch
    while ((stackMatch = stackRegex.exec(blockText)) !== null) {
      conditions.push({
        id: `cond_stack_${Date.now()}_${Math.random()}`,
        type: 'StackSize',
        operator: stackMatch[1] as ComparisonOp,
        value: +stackMatch[2]
      })
    }

    const baseTypeLine = blockLines.find((l) => /^\s*BaseType\b/i.test(l))
    let items: string[] = []
    if (baseTypeLine) {
      const cleaned = baseTypeLine.replace(/^\s*BaseType\s*(?:==)?\s*/i, '')
      const quoted = cleaned.match(/"([^"]+)"/g)
      if (quoted) {
        items = quoted.map((q) => q.replace(/"/g, ''))
      } else if (cleaned.trim()) {
        items = [cleaned.trim().replace(/"/g, '')]
      }
    }

    if (items.length === 0) return

    let tierTag = ''
    let typeTag = ''

    const allMetaSources = [firstLine, ...comments]
    for (const line of allMetaSources) {
      const tMatch = line.match(/\$tier->([a-zA-Z0-9_-]+)/i)
      if (tMatch && !tierTag) tierTag = tMatch[1]

      const typeMatch = line.match(/\$type->([a-zA-Z0-9_-]+)/i)
      if (typeMatch && !typeTag) typeTag = typeMatch[1]
    }

    const category = detectCategory(section, blockText, items)

    let tagName = ''
    if (tierTag) {
      tagName = `[${category}] Tag: ${tierTag}`
    } else {
      for (let i = comments.length - 1; i >= 0; i--) {
        const c = comments[i]
        const waypointMatch = c.match(/"([^"]+)"/)
        if (waypointMatch && waypointMatch[1]) {
          tagName = `[${category}] ${waypointMatch[1].trim()}`
          break
        }
        const bracketsMatch = c.match(/\[\[\d+\]\]\s*(.*)/)
        if (bracketsMatch && bracketsMatch[1]) {
          tagName = `[${category}] ${bracketsMatch[1].replace(/={3,}/g, '').trim()}`
          break
        }
      }
    }

    if (!tagName) {
      tagName = items.length > 1 ? `[${category}] Група ${blockCounter++}` : items[0]
    }

    if (items.length > 1 || (items.length === 1 && (tierTag || tagName.includes(':')))) {
      const tagId = `tag_${Date.now()}_${blockCounter++}`
      newTags[tagId] = {
        id: tagId,
        name: tagName,
        category,
        items,
        style: parsedStyle
      }
    } else {
      const itemName = items[0]
      if (!newStyles[itemName]) newStyles[itemName] = { rules: [] }

      if (conditions.length > 0) {
        if (!newStyles[itemName].rules) newStyles[itemName].rules = []
        newStyles[itemName].rules!.push({
          id: `rule_${Date.now()}_${Math.random()}`,
          name: 'Умова',
          conditions,
          style: parsedStyle
        })
      } else {
        newStyles[itemName] = { ...newStyles[itemName], ...parsedStyle }
      }
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i]
    const trimmed = rawLine.trim()

    if (!trimmed) continue

    if (trimmed.startsWith('#')) {
      const sectionMatch =
        trimmed.match(/\[\[\d+\]\]\s*([^=#]+)/) || trimmed.match(/={3,}\s*([^=#]+?)\s*={3,}/)
      if (sectionMatch && sectionMatch[1]) {
        currentSection = sectionMatch[1].trim()
      }

      if (currentBlockLines.length === 0) {
        pendingComments.push(trimmed)
      }
      continue
    }

    if (/^(?:Show|Hide)\b/i.test(trimmed)) {
      if (currentBlockLines.length > 0) {
        processBlock(currentBlockLines, pendingComments, currentSection)
        currentBlockLines = []
        pendingComments = []
      }
    }

    currentBlockLines.push(rawLine)
  }

  if (currentBlockLines.length > 0) {
    processBlock(currentBlockLines, pendingComments, currentSection)
  }

  return { styles: newStyles, tags: newTags }
}
