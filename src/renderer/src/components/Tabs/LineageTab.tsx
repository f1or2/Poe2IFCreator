import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import itemsData from '../../../../data/itemsDb.json'
import { ItemRecord } from '../../types/Item'
import { StashSection } from './StashSection'
import './TabStyle.css'

export const LineageTab: React.FC = () => {
  const selection = useStashSlotSelection()
  const items = itemsData as ItemRecord[]

  const lineageSupport = useMemo(
    () => items.filter((i) => i.categoryId === 'Lineage' && i.group === 'Lineage'),
    []
  )

  return (
    <div className="tab-container">
      <StashSection title="Lineage Support" items={lineageSupport} selection={selection} />
    </div>
  )
}
