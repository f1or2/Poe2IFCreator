import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ItemTooltip, ItemTooltipData } from '../ItemToolTip/ItemTooltip'
import './Slot.css'

interface SlotProps {
  id: string
  group?: string
  categoryId?: string
  width?: number
  height?: number
  tier?: string
  iconUrl?: string
  isSelected?: boolean
  isSameTier?: boolean
  isHidden?: boolean
  tooltip?: ItemTooltipData
  onClick?: (id: string, e: React.MouseEvent<HTMLDivElement>) => void
}

export const Slot = React.memo<SlotProps>(
  ({
    id,
    width,
    height,
    tier,
    iconUrl,
    isSelected,
    isSameTier,
    isHidden,
    tooltip,
    group,
    categoryId,
    onClick
  }) => {
    const { t } = useTranslation()
    const [isHovered, setIsHovered] = useState(false)
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

    const classes = [
      'item-slot',
      isSelected ? 'selected' : '',
      isSameTier ? 'same-tier' : '',
      isHidden ? 'is-hidden-item' : ''
    ]
      .filter(Boolean)
      .join(' ')

    const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
      if (onClick) {
        onClick(id, e)
      }
    }

    const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
      setMousePos({ x: e.clientX, y: e.clientY })
      setIsHovered(true)
    }

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      setMousePos({ x: e.clientX, y: e.clientY })
    }

    const handleMouseLeave = () => {
      setIsHovered(false)
    }

    return (
      <>
        <div
          className={classes}
          onClick={handleClick}
          onMouseEnter={handleMouseEnter}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            gridColumn: width && width > 1 ? `span ${width}` : undefined,
            gridRow: height && height > 1 ? `span ${height}` : undefined
          }}
        >
          {iconUrl && <img src={iconUrl} alt={id} className="item-slot-icon" />}
          {tier && <span className="item-slot-tier">{tier}</span>}
          {isHidden && (
            <span className="item-hidden-indicator" title={t('slot.hiddenTooltip')}>
              🙈
            </span>
          )}
        </div>

        {isHovered && (
          <ItemTooltip
            name={id}
            group={group}
            categoryId={categoryId}
            tooltip={tooltip}
            mousePos={mousePos}
          />
        )}
      </>
    )
  }
)
