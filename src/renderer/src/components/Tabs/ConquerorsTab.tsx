import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import { useItemsDbStore } from '../../Store/useItemsDbStore'
import { StashSection } from './StashSection'
import './TabStyle.css'

export const ConquerorsTab: React.FC = () => {
  const selection = useStashSlotSelection()
  const items = useItemsDbStore((s) => s.items)

  const conquerorsCurrency = useMemo(() => items.filter((i) => i.group === 'Conquerors'), [items])

  return (
    <div className="tab-container">
      <StashSection
        title="Conquerors of Wraeclast"
        items={conquerorsCurrency}
        selection={selection}
      />
    </div>
  )
}
