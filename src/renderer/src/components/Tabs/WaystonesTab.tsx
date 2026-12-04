import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import { useItemsDbStore } from '../../Store/useItemsDbStore'
import { ItemRecord } from '../../types/Item'
import { StashSection } from './StashSection'
import './TabStyle.css'

export const WaystonesTab: React.FC = () => {
  const selection = useStashSlotSelection()
  const items = useItemsDbStore((s) => s.items) as ItemRecord[]

  const Waystones = useMemo(
    () => items.filter((i) => i.categoryId === 'Waystone' && i.group === 'Base'),
    [items]
  )

  return (
    <div className="tab-container">
      <StashSection title="Waystones" items={Waystones} selection={selection} />
    </div>
  )
}
