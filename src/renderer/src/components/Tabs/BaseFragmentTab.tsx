import React, { useMemo } from 'react'
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection'
import { useItemsDbStore } from '../../Store/useItemsDbStore'
import { StashSection } from './StashSection'
import './TabStyle.css'

export const BaseFragmentTab: React.FC = () => {
  const selection = useStashSlotSelection()
  const items = useItemsDbStore((s) => s.items)

  const { crisisFragments, originFragments, vaultKeys } = useMemo(() => {
    const crisis = items.filter(
      (i) => i.categoryId === 'Pinnacle Keys' && i.group === 'The Arbiter of Ash'
    )
    const origin = items.filter(
      (i) => i.categoryId === 'Pinnacle Keys' && i.group === 'The Arbiter of Divinity'
    )
    const keys = items.filter((i) => i.categoryId === 'Vault Keys' && i.group === 'Vault Keys')

    const originOrder = ['origin core', 'origin cradle', 'origin spark']

    const sortedOrigin = [...origin].sort((a, b) => {
      const nameA = (a.name || '').toLowerCase()
      const nameB = (b.name || '').toLowerCase()
      const indexA = originOrder.indexOf(nameA)
      const indexB = originOrder.indexOf(nameB)
      const weightA = indexA === -1 ? 999 : indexA
      const weightB = indexB === -1 ? 999 : indexB

      return weightA - weightB
    })

    return {
      crisisFragments: crisis,
      originFragments: sortedOrigin,
      vaultKeys: keys
    }
  }, [items])

  return (
    <div className="tab-container">
      <StashSection title="Crisis Fragments" items={crisisFragments} selection={selection} />
      <StashSection title="Origin Fragments" items={originFragments} selection={selection} />
      <StashSection title="Vault Keys" items={vaultKeys} selection={selection} />
    </div>
  )
}
