import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import itemsData from '../../../../data/itemsDb.json'
import { ItemRecord } from '../../types/Item'
import { StashSection } from './StashSection'
import './TabStyle.css'

export const RitualTab: React.FC = () => {
  const selection = useStashSlotSelection()
  const items = itemsData as ItemRecord[]

  const ritualOmens = useMemo(
    () => items.filter((i) => i.categoryId === 'Omen' && i.group === 'Ritual'),
    []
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
    []
  )

  return (
    <div className="tab-container">
      <StashSection title="Ritual Omens" items={ritualOmens} selection={selection} />
      <StashSection title="Ritual Fragments" items={ritualFragment} selection={selection} />
    </div>
  )
}
