import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import { useItemsDbStore } from '../../Store/useItemsDbStore'
import { StashSection } from './StashSection'
import './TabStyle.css'

export const UltimatumTab: React.FC = () => {
  const selection = useStashSlotSelection()
  const items = useItemsDbStore((s) => s.items)

  const ultimatumAugments = useMemo(
    () => items.filter((i) => i.categoryId === 'Augment' && i.group === 'Soul Core'),
    [items]
  )
  const ultimatumFragment = useMemo(
    () => items.filter((i) => i.categoryId === 'Map Fragments' && i.group === 'Ultimatum'),
    [items]
  )
  const ultimatumMap = useMemo(
    () => items.filter((i) => i.categoryId === 'Map' && i.group === 'Ultimatum'),
    [items]
  )

  return (
    <div className="tab-container">
      <StashSection title="Soul Core" items={ultimatumAugments} selection={selection} />
      <StashSection title="Ultimatum Fragment" items={ultimatumFragment} selection={selection} />
      <StashSection title="Ultimatum Map" items={ultimatumMap} selection={selection} />
    </div>
  )
}
