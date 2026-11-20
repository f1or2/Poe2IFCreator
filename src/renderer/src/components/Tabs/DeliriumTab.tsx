import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import itemsData from '../../../../data/itemsDb.json'
import { ItemRecord } from '../../types/Item'
import { StashSection } from './StashSection'
import './TabStyle.css'

export const DeliriumTab: React.FC = () => {
  const selection = useStashSlotSelection()
  const items = itemsData as ItemRecord[]

  const deliriumCurrency = useMemo(
    () =>
      items.filter(
        (i) => (i.categoryId === 'Currency' || i.categoryId === 'Augment') && i.group === 'Delirium'
      ),
    []
  )

  const deliriumFragment = useMemo(
    () => items.filter((i) => i.categoryId.includes('Map Fragment') && i.group === 'Delirium'),
    []
  )

  return (
    <div className="tab-container">
      <StashSection title="Delirium Currency" items={deliriumCurrency} selection={selection} />
      <StashSection title="Delirium Fragments" items={deliriumFragment} selection={selection} />
    </div>
  )
}
