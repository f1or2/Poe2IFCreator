import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import { useItemsDbStore } from '../../Store/useItemsDbStore'
import { StashSection } from './StashSection'
import './TabStyle.css'

export const AbyssalTab: React.FC = () => {
  const selection = useStashSlotSelection()
  const items = useItemsDbStore((s) => s.items)

  const abyssCurrency = useMemo(
    () => items.filter((i) => i.categoryId === 'Currency' && i.group === 'Abyssal'),
    [items]
  )
  const abyssOmens = useMemo(
    () => items.filter((i) => i.categoryId === 'Omen' && i.group === 'Abyssal'),
    [items]
  )
  const abyssAugment = useMemo(
    () => items.filter((i) => i.categoryId === 'Augment' && i.group === 'Abyssal'),
    [items]
  )
  const abyssFragment = useMemo(
    () => items.filter((i) => i.categoryId === 'Map Fragments' && i.group === 'Abyssal'),
    [items]
  )

  return (
    <div className="tab-container">
      <StashSection title="Abyss Currency" items={abyssCurrency} selection={selection} />
      <StashSection title="Abyss Omens" items={abyssOmens} selection={selection} />
      <StashSection title="Abyss Augments" items={abyssAugment} selection={selection} />
      <StashSection title="Abyss Fragments" items={abyssFragment} selection={selection} />
    </div>
  )
}
