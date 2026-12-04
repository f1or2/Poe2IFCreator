import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import { useItemsDbStore } from '../../Store/useItemsDbStore'
import { StashSection } from './StashSection'
import './TabStyle.css'

export const TempleTab: React.FC = () => {
  const selection = useStashSlotSelection()
  const items = useItemsDbStore((s) => s.items)

  const TempleCurrency = useMemo(
    () => items.filter((i) => i.categoryId === 'Currency' && i.group === 'Temple'),
    [items]
  )
  const TempleAugment = useMemo(
    () => items.filter((i) => i.categoryId === 'Augment' && i.group === 'Temple'),
    [items]
  )
  const TempleIncubator = useMemo(
    () => items.filter((i) => i.categoryId === 'Incubator' && i.group === 'Temple'),
    [items]
  )

  return (
    <div className="tab-container">
      <StashSection title="Temple Currency" items={TempleCurrency} selection={selection} />
      <StashSection title="Temple Augments" items={TempleAugment} selection={selection} />
      <StashSection title="Temple Incubators" items={TempleIncubator} selection={selection} />
    </div>
  )
}
