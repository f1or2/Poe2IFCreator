import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import itemsData from '../../../../data/itemsDb.json'
import { ItemRecord } from '../../types/Item'
import { StashSection } from './StashSection'
import './TabStyle.css'

export const TempleTab: React.FC = () => {
  const selection = useStashSlotSelection()
  const items = itemsData as ItemRecord[]

  const TempleCurrency = useMemo(
    () => items.filter((i) => i.categoryId === 'Currency' && i.group === 'Temple'),
    []
  )
  const TempleAugment = useMemo(
    () => items.filter((i) => i.categoryId === 'Augment' && i.group === 'Temple'),
    []
  )
  const TempleIncubator = useMemo(
    () => items.filter((i) => i.categoryId === 'Incubator' && i.group === 'Temple'),
    []
  )

  return (
    <div className="tab-container">
      <StashSection title="Temple Currency" items={TempleCurrency} selection={selection} />
      <StashSection title="Temple Augments" items={TempleAugment} selection={selection} />
      <StashSection title="Temple Incubators" items={TempleIncubator} selection={selection} />
    </div>
  )
}
