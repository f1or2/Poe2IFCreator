import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import { useItemsDbStore } from '../../Store/useItemsDbStore'
import { StashSection } from './StashSection'
import './TabStyle.css'

export const RitualTab: React.FC = () => {
  const selection = useStashSlotSelection()
  const items = useItemsDbStore((s) => s.items)

  const ritualOmens = useMemo(
    () => items.filter((i) => i.categoryId === 'Omen' && i.group === 'Ritual'),
    [items]
  )

  const ritualFragment = useMemo(
    () =>
      items.filter(
        (i) =>
          (i.categoryId === 'Currency' ||
            i.categoryId === 'Map Fragments' ||
            i.categoryId === 'Pinnacle Keys') &&
          i.group === 'Ritual'
      ),
    [items]
  )

  return (
    <div className="tab-container">
      <StashSection title="Ritual Omens" items={ritualOmens} selection={selection} />
      <StashSection title="Ritual Fragments" items={ritualFragment} selection={selection} />
    </div>
  )
}
