import { ItemStyle, FilterTag, Color } from '../Store/useStore'

export const rgbToHex = (r: number, g: number, b: number): string => {
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)
}

export const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      }
    : { r: 255, g: 255, b: 255 }
}

export const toRgbaString = (
  color?: Color,
  defaultColor = { r: 255, g: 255, b: 255, a: 255 }
): string => {
  const c = color || defaultColor
  const alpha = (c.a ?? 255) / 255
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${alpha})`
}

const DEFAULT_COLOR: Color = { r: 255, g: 255, b: 255, a: 255 }

const generateStyleCommands = (style: ItemStyle): string => {
  let text = ''

  // Перевіряємо, чи користувач налаштовував хоча б один із кольорів
  const hasCustomColor = Boolean(style.textColor || style.backgroundColor || style.borderColor)

  if (hasCustomColor) {
    const textColor = style.textColor ?? DEFAULT_COLOR
    const backgroundColor = style.backgroundColor ?? DEFAULT_COLOR
    const borderColor = style.borderColor ?? DEFAULT_COLOR

    text += `    SetTextColor ${textColor.r} ${textColor.g} ${textColor.b} ${textColor.a ?? 255}\n`
    text += `    SetBackgroundColor ${backgroundColor.r} ${backgroundColor.g} ${backgroundColor.b} ${backgroundColor.a ?? 255}\n`
    text += `    SetBorderColor ${borderColor.r} ${borderColor.g} ${borderColor.b} ${borderColor.a ?? 255}\n`
  }

  const fontSize = style.fontSize ?? 32
  text += `    SetFontSize ${fontSize}\n`

  if (style.minimapIcon) {
    text += `    MinimapIcon ${style.minimapIcon.size} ${style.minimapIcon.color} ${style.minimapIcon.shape}\n`
  }
  if (style.playEffect) {
    text += `    PlayEffect ${style.playEffect.color}${style.playEffect.temp ? ' Temp' : ''}\n`
  }
  if (style.alertSound) {
    text += `    PlayAlertSound ${style.alertSound.id} ${style.alertSound.volume}\n`
  }
  if (style.customSound) {
    const directive = style.customSound.optional ? 'CustomAlertSoundOptional' : 'CustomAlertSound'
    text += `    ${directive} "${style.customSound.soundFile}" ${style.customSound.volume}\n`
  }
  if (style.enableDropSound === false) {
    text += `    DisableDropSound True\n`
  } else if (style.enableDropSound === true) {
    text += `    EnableDropSound True\n`
  }
  return text
}

export const generateFilterText = (
  styles: Record<string, ItemStyle>,
  tags: Record<string, FilterTag> = {}
): string => {
  let text = ''

  // 1. Спочатку Тіри / Теги
  Object.values(tags).forEach((tags) => {
    if (!tags.items || tags.items.length === 0) return

    text += `# =========================================\n`
    text += `# [[${tags.name}]]\n`
    text += `# =========================================\n`

    const baseTypesString = tags.items.map((item) => `"${item}"`).join(' ')

    if (tags.style.rules && tags.style.rules.length > 0) {
      tags.style.rules.forEach((rule) => {
        const isHide = rule.style.hidden !== undefined ? rule.style.hidden : tags.style.hidden
        text += `${isHide ? 'Hide' : 'Show'}\n`
        text += `    BaseType ${baseTypesString}\n`
        rule.conditions.forEach((cond) => {
          text += `    ${cond.type} ${cond.operator} ${cond.value}\n`
        })
        text += generateStyleCommands({ ...tags.style, ...rule.style })
        text += '\n'
      })
    }

    text += `${tags.style.hidden ? 'Hide' : 'Show'}\n`
    text += `    BaseType ${baseTypesString}\n`
    text += generateStyleCommands(tags.style)
    text += '\n'
  })

  // 2. Потім одиночні предмети
  const individualEntries = Object.entries(styles)
  if (individualEntries.length > 0) {
    text += `# =========================================\n`
    text += `# Індивідуальні налаштування предметів\n`
    text += `# =========================================\n`

    individualEntries.forEach(([itemName, baseStyle]) => {
      if (baseStyle.rules && baseStyle.rules.length > 0) {
        baseStyle.rules.forEach((rule) => {
          const isHide = rule.style.hidden !== undefined ? rule.style.hidden : baseStyle.hidden
          text += `${isHide ? 'Hide' : 'Show'}\n    BaseType == "${itemName}"\n`
          rule.conditions.forEach((cond) => {
            text += `    ${cond.type} ${cond.operator} ${cond.value}\n`
          })
          text += generateStyleCommands({ ...baseStyle, ...rule.style })
          text += '\n'
        })
      }

      text += `${baseStyle.hidden ? 'Hide' : 'Show'}\n    BaseType == "${itemName}"\n`
      text += generateStyleCommands(baseStyle)
      text += '\n'
    })
  }

  return text
}
