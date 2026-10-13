import React, { useMemo } from 'react';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import itemsData from '../../../../data/itemsDb.json';
import { ItemRecord } from '../../types/Item';
import { StashSection } from './StashSection';
import './TabStyle.css';

// Визначаємо ранг тіру есенції
const getEssenceTierRank = (name: string): number => {
  const lower = name.toLowerCase();
  if (lower.startsWith('lesser')) return 1;
  if (lower.startsWith('greater')) return 3;
  if (lower.startsWith('perfect')) return 4;
  return 2; // Звичайна "Essence of..."
};

// Витягуємо базовий тип (наприклад, "the Body", щоб згрупувати всі 4 тіри разом)
const getEssenceFamily = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/^(lesser|greater|perfect)\s+/i, '')
    .replace(/^essence of\s+/i, '')
    .trim();
};

export const EssenceTab: React.FC = () => {
  const selection = useStashSlotSelection();
  const items = itemsData as ItemRecord[];

  const Essence = useMemo(() => {
    return items
      .filter((i) => i.categoryId === 'Currency' && i.group === 'Essence')
      .sort((a, b) => {
        const familyA = getEssenceFamily(a.name || a.id);
        const familyB = getEssenceFamily(b.name || b.id);

        // 1. Групуємо за назвою есенції (всі Body разом, всі Electricity разом тощо)
        const familyDiff = familyA.localeCompare(familyB);
        if (familyDiff !== 0) {
          return familyDiff;
        }

        // 2. Всередині групи вибудовуємо по черзі: Lesser -> Звичайна -> Greater -> Perfect
        return getEssenceTierRank(a.name || a.id) - getEssenceTierRank(b.name || b.id);
      });
  }, [items]);

  return (
    <div className="tab-container">
      <StashSection title="Essence" items={Essence} selection={selection} />
    </div>
  );
};