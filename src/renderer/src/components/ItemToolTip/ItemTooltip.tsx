import React, { useLayoutEffect, useEffect, useRef, useCallback } from 'react'
import { createPortal } from 'react-dom'
import './ItemTooltip.css'
import { HIGHLIGHT_REGEX, getLabelColor } from './TooltipConfigs'

export interface ItemTooltipData {
  description?: string
}

export interface ItemTooltipProps {
  name: string
  group?: string
  categoryId?: string
  isUnique?: boolean
  tooltip?: ItemTooltipData
  mousePos: { x: number; y: number }
}

// ============================================================================
// КОМПОНЕНТ ФОРМАТУВАННЯ
// ============================================================================
interface FormattedTooltipProps {
  text: string
  isUnique: boolean
  categoryId?: string
}

const FormattedTooltipDescriptionComponent: React.FC<FormattedTooltipProps> = ({ text }) => {
  // 1. Склеюємо Requires, ТІЛЬКИ якщо наступний рядок починається з цифри атрибута (наприклад "7 Str, 7 Dex")
  const normalizedText = text.replace(
    /(Requires:[^\n]+)\n\s*([0-9]+\s*(?:Str|Dex|Int)\b[^\n]*)/gi,
    '$1, $2'
  )

  // 2. Розбиваємо текст на секції Bonded
  const splitByBonded = normalizedText.split(/(?=Bonded\s*:)/i)

  const mainText = splitByBonded[0]?.trim()
  const bondedText =
    splitByBonded.length > 1
      ? splitByBonded
          .slice(1)
          .join(' ')
          .replace(/Bonded\s*:/i, '')
          .trim()
      : null

  // Функція для рендерингу одного рядка тексту
  const renderLine = (line: string, index: number, isBondedSection: boolean): React.ReactNode => {
    const trimmedLine = line.trim()
    if (!trimmedLine) return null

    const isRequires = trimmedLine.startsWith('Requires:')
    const isVarMarker = trimmedLine.startsWith('🔹')
    const isVariation = trimmedLine.startsWith('•')
    const isBaseProperty =
      /^(Armour|Evasion Rating|Energy Shield|Block Chance|Physical Damage|Fire Damage|Cold Damage|Lightning Damage|Chaos Damage|Critical Hit Chance|Attacks per Second|Reload Time):/i.test(
        trimmedLine
      )

    // СПЕЦІАЛЬНИЙ РЕНДЕР ДЛЯ РЯДКА REQUIRES (з кольорами атрибутів)
    if (isRequires) {
      const parts = trimmedLine.split(/(Str|Dex|Int)/g)
      const formattedRequires = parts.map((part, i) => {
        if (part === 'Str')
          return (
            <span key={i} style={{ color: '#d15353' }}>
              {part}
            </span>
          )
        if (part === 'Dex')
          return (
            <span key={i} style={{ color: '#74b254' }}>
              {part}
            </span>
          )
        if (part === 'Int')
          return (
            <span key={i} style={{ color: '#3a62a7' }}>
              {part}
            </span>
          )
        return <React.Fragment key={i}>{part}</React.Fragment>
      })
      return (
        <div
          key={index}
          style={{ color: 'rgba(255, 255, 255, 0.35)', fontSize: '1.0em', whiteSpace: 'pre-line' }}
        >
          {formattedRequires}
        </div>
      )
    }

    // СПЕЦІАЛЬНИЙ РЕНДЕР ДЛЯ БАЗОВИХ ВЛАСТИВОСТЕЙ (Armour, Evasion, Shield тощо)
    const basePropertyMatch = trimmedLine.match(
      /^(Armour|Evasion Rating|Energy Shield|Block Chance|Spirit|Physical Damage|Fire Damage|Cold Damage|Lightning Damage|Chaos Damage|Critical Hit Chance|Attacks per Second|Reload Time)\s*:\s*([+-]?(?:\(?\s*\d+(?:\.\d+)?\s*[—–-]\s*\d+(?:\.\d+)?\s*\)?|\d+(?:\.\d+)?)\s*%?)$/i
    )

    if (basePropertyMatch) {
      const [, label, value] = basePropertyMatch
      return (
        <div key={index} style={{ fontSize: '1.0em', whiteSpace: 'pre-line' }}>
          <span style={{ color: '#e5a93c', fontWeight: 600 }}>{label}: </span>
          <span style={{ color: '#ffffff' }}>{value}</span>
        </div>
      )
    }

    // ЛОГІКА ДЛЯ ВСІХ ІНШИХ РЯДКІВ
    let textColor: string | undefined = undefined
    if (isVarMarker) textColor = '#a38d6d'
    else if (isBaseProperty) textColor = '#8888ff'

    // Функція підсвічування ключових слів в межах рядка
    const renderLineWithHighlight = (str: string): React.ReactNode => {
      if (!str) return str
      const parts = str.split(HIGHLIGHT_REGEX)
      if (parts.length === 1) return str

      return parts.map((part, i) => {
        if (i % 2 === 1) {
          return (
            <span
              key={i}
              style={{ color: getLabelColor(part), fontWeight: 600, marginRight: '4px' }}
            >
              {part}
            </span>
          )
        }
        return <React.Fragment key={i}>{part}</React.Fragment>
      })
    }

    return (
      <div
        key={index}
        style={{
          color: textColor,
          fontSize: isBaseProperty ? '1.0em' : undefined,
          fontStyle: isBondedSection ? 'italic' : 'normal',
          marginLeft: isVariation ? '12px' : '0px',
          marginTop: isVarMarker ? '10px' : '0px',
          fontWeight: isVarMarker ? 'bold' : 'normal',
          opacity: isVariation ? 0.9 : 1,
          filter: isBondedSection ? 'brightness(0.85)' : 'none',
          whiteSpace: 'pre-line'
        }}
      >
        {renderLineWithHighlight(trimmedLine)}
      </div>
    )
  }

  return (
    <div className="tooltip-description-text">
      {mainText && (
        <div className="poe-tooltip-intro">
          {mainText.split('\n').map((line, idx) => renderLine(line, idx, false))}
        </div>
      )}

      {bondedText && (
        <div
          className="poe-tooltip-bonded-section"
          style={{
            marginTop: '12px',
            paddingTop: '10px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            opacity: 0.7
          }}
        >
          <div
            className="poe-tooltip-bonded-title"
            style={{
              color: '#e5a93c',
              textAlign: 'center',
              marginBottom: '6px',
              fontWeight: 'bold'
            }}
          >
            Bonded:
          </div>

          <div className="poe-tooltip-intro">
            {bondedText.split('\n').map((line, idx) => renderLine(line, idx, true))}
          </div>
        </div>
      )}
    </div>
  )
}

export const FormattedTooltipDescription = React.memo(FormattedTooltipDescriptionComponent)

// ============================================================================
// ГОЛОВНИЙ КОМПОНЕНТ
// ============================================================================
export const ItemTooltip: React.FC<ItemTooltipProps> = ({
  name,
  group,
  categoryId,
  isUnique,
  tooltip,
  mousePos
}) => {
  const tooltipRef = useRef<HTMLDivElement>(null)
  const isItemUnique = isUnique ?? (group ? group.toLowerCase().includes('unique') : false)

  const updatePosition = useCallback((clientX: number, clientY: number): void => {
    const el = tooltipRef.current
    if (!el) return

    const { offsetWidth, offsetHeight } = el
    const padding = 12

    let targetX = clientX + 16
    let targetY = clientY + 16

    if (targetX + offsetWidth > window.innerWidth - padding) {
      targetX = clientX - offsetWidth - 12
    }
    if (targetY + offsetHeight > window.innerHeight - padding) {
      targetY = window.innerHeight - offsetHeight - padding
    }
    if (targetY < padding) targetY = padding

    el.style.left = `${targetX}px`
    el.style.top = `${targetY}px`
  }, [])

  useLayoutEffect(() => {
    updatePosition(mousePos.x, mousePos.y)
  }, [mousePos, updatePosition])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent): void => {
      updatePosition(e.clientX, e.clientY)
    }

    const handleWheel = (e: WheelEvent): void => {
      const scrollableBody = tooltipRef.current?.querySelector('.poe-item-tooltip-body')

      if (scrollableBody) {
        const canScroll = scrollableBody.scrollHeight > scrollableBody.clientHeight
        if (canScroll) {
          e.preventDefault()
          scrollableBody.scrollTop += e.deltaY
        }
      }
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('wheel', handleWheel, { passive: false })
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('wheel', handleWheel)
    }
  }, [updatePosition])

  if (typeof document === 'undefined') return null

  return createPortal(
    <div
      ref={tooltipRef}
      className={`poe-item-tooltip ${isItemUnique ? 'poe-item-tooltip--unique' : ''}`}
      style={{
        left: `${mousePos.x + 16}px`,
        top: `${mousePos.y + 16}px`
      }}
    >
      <div className="poe-item-tooltip-header">
        <span className="poe-item-tooltip-title">{name}</span>
      </div>

      {tooltip?.description && (
        <div className="poe-item-tooltip-body">
          <FormattedTooltipDescription
            text={tooltip.description}
            isUnique={isItemUnique}
            categoryId={categoryId}
          />
        </div>
      )}
    </div>,
    document.body
  )
}
