import React from 'react'
import { Slot } from '../Stash/Slot'
import { ItemRecord } from '../../types/Item'
import { getItemIconUrl, getTierBadge } from './itemHelper'
import { useSearchQuery } from '../../context/SearchContext'
import { StashSlotSelection } from '../../hooks/useStashSlotSelection'

interface StashSectionProps {
  title?: string
  items: ItemRecord[]
  selection: StashSlotSelection
  showTierBadges?: boolean
}

export const StashSection: React.FC<StashSectionProps> = ({
  title,
  items,
  selection,
  showTierBadges = false
}) => {
  const searchQuery = useSearchQuery()

  if (!items || items.length === 0) return null

  // Перевіряємо, чи це унікальна категорія (за назвою або групою предметів)
  const isUniqueSection = Boolean(
    title?.toLowerCase().includes('unique') ||
    items.some((i) => i.group?.toLowerCase().includes('unique'))
  )

  const cleanQuery = searchQuery.trim().toLowerCase()

  return (
    <div className={title ? `section ${isUniqueSection ? 'section--unique' : ''}` : ''}>
      {title && (
        <h3 className={`section-title ${isUniqueSection ? 'section-title--unique' : ''}`}>
          {title}
        </h3>
      )}
      <div className="tab-grid">
        {items.map((item) => {
          const itemName = (item.name || item.id || '').toLowerCase()

          // Предмет підходить, якщо рядок пошуку порожній або назва містить запит
          const matchesSearch = !cleanQuery || itemName.includes(cleanQuery)

          // Приховуємо/затемнюємо, якщо слот прихований користувачем АБО не пройшов фільтр пошуку
          const isHidden = selection.checkIsHidden(item.id) || !matchesSearch

          return (
            <Slot
              key={item.id}
              id={item.id}
              group={item.group}
              categoryId={item.categoryId}
              width={item.width ?? 1}
              height={item.height ?? 1}
              tier={showTierBadges ? getTierBadge(item.name) : undefined}
              iconUrl={getItemIconUrl(item.id, item.categoryId, item.group, item.iconUrl)}
              tooltip={item.tooltip}
              isSelected={selection.selectedItem === item.id}
              isSameTier={selection.checkIsSameTag(item.id)}
              isHidden={isHidden}
              onClick={selection.handleSlotClick}
            />
          )
        })}
      </div>
    </div>
  )
}
