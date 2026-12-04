import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import { useItemsDbStore } from '../../Store/useItemsDbStore'
import { StashSection } from './StashSection'
import './TabStyle.css'

export const LineageTab: React.FC = () => {
  const selection = useStashSlotSelection()
  const items = useItemsDbStore((s) => s.items)

  const lineageSupport = useMemo(
    () => items.filter((i) => i.categoryId === 'Lineage' && i.group === 'Lineage'),
    [items]
  )

  return (
    <div className="tab-container">
      <StashSection title="Lineage Support" items={lineageSupport} selection={selection} />
    </div>
  )
}
