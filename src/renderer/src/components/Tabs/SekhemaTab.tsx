import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import { useItemsDbStore } from '../../Store/useItemsDbStore'
import { StashSection } from './StashSection'
import { ItemRecord } from '../../types/Item'
import './TabStyle.css'

// Пріоритет розміщення:
// 1-3: Високі вертикальні (Vase 1x4, Amphora 1x3, Urn 1x2)
// 4: Квадратна скринька (Coffer 2x2)
// 5-7: Горизонтальні (Incense 4x1, Tapestry 3x1, Seal 2x1)
const RELIC_SORT_ORDER: Record<string, number> = {
  vase: 1,
  amphora: 2,
  urn: 3,
  coffer: 4,
  incense: 5,
  tapestry: 6,
  seal: 7
}

function sortRelics(a: ItemRecord, b: ItemRecord): number {
  const getOrder = (name: string): number => {
    const lower = name.toLowerCase()
    for (const [key, order] of Object.entries(RELIC_SORT_ORDER)) {
      if (lower.includes(key)) return order
    }
    return 99
  }

  const orderDiff = getOrder(a.name) - getOrder(b.name)
  if (orderDiff !== 0) return orderDiff
  return a.name.localeCompare(b.name)
}

const GEM_ORDER: Record<string, number> = {
  ruby: 1,
  sapphire: 2,
  emerald: 3,
  diamond: 4
}

function sortJewels(a: ItemRecord, b: ItemRecord): number {
  const nameA = (a.name || a.id).toLowerCase()
  const nameB = (b.name || b.id).toLowerCase()

  // 0 — звичайний джевел, 1 — Time-lost
  const isTimeLostA = nameA.includes('time-lost') ? 1 : 0
  const isTimeLostB = nameB.includes('time-lost') ? 1 : 0

  // 1. Спочатку йдуть звичайні, потім Time-lost
  if (isTimeLostA !== isTimeLostB) {
    return isTimeLostA - isTimeLostB
  }

  // Визначаємо ранг кольору (Ruby -> Sapphire -> Emerald -> Diamond)
  const getGemRank = (name: string): number => {
    for (const [gem, rank] of Object.entries(GEM_ORDER)) {
      if (name.includes(gem)) return rank
    }
    return 99
  }

  const rankA = getGemRank(nameA)
  const rankB = getGemRank(nameB)

  // 2. Сортуємо за кольором каменя
  if (rankA !== rankB) {
    return rankA - rankB
  }

  return nameA.localeCompare(nameB)
}

export const SekhemaTab: React.FC = () => {
  const selection = useStashSlotSelection()
  const items = useItemsDbStore((s) => s.items)

  const SekhemaRelic = useMemo(
    () => items.filter((i) => i.categoryId === 'Sekhema' && i.group === 'Relic').sort(sortRelics),
    [items]
  )

  const SekhemaJewel = useMemo(
    () => items.filter((i) => i.categoryId === 'Sekhema' && i.group === 'Jewel').sort(sortJewels),
    [items]
  )

  const SekhemaMap = useMemo(
    () => items.filter((i) => i.categoryId === 'Sekhema' && i.group === 'Map'),
    [items]
  )

  const SekhemaUniqueRelic = useMemo(
    () =>
      items
        .filter((i) => i.categoryId === 'Sekhema' && i.group === 'Unique Relic')
        .sort(sortRelics),
    [items]
  )

  return (
    <div className="tab-container">
      <StashSection title="Sekhema Relics" items={SekhemaRelic} selection={selection} />
      <StashSection title="Sekhema Jewels" items={SekhemaJewel} selection={selection} />
      <StashSection title="Sekhema Maps" items={SekhemaMap} selection={selection} />
      <StashSection
        title="Sekhema Unique Relics"
        items={SekhemaUniqueRelic}
        selection={selection}
      />
    </div>
  )
}
