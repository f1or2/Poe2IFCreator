import React, { useMemo } from 'react';
import { useStashSlotSelection } from '../../hooks/useStashSlotSelection';
import itemsData from '../../../../data/itemsDb.json';
import { ItemRecord } from '../../types/Item';
import { StashSection } from './StashSection';
import './TabStyle.css';

// Ключові слова для рун, які мають бути в самому кінці
const END_RUNES_KEYWORDS = [
  'seske',
  'mannan',
  'craiceann',
  'farrul',
  'fenumus',
  'assandra',
  'hestra',
  'saqawal',
  'thane',
  'greatwolf'
];

// Функція компаратора для сортування рун за сім'ями та тирами
const sortRunes = (aName: string, bName: string): number => {
  const parseRune = (rawName: string) => {
    const name = rawName.toLowerCase().trim();

    // 1. Руни зі спеціальними іменами
    const isEndRune = END_RUNES_KEYWORDS.some((kw) => name.includes(kw));
    if (isEndRune) {
      return {
        family: `zzzz_end_${name}`,
        tier: 20
      };
    }
    // 2. Руни типу "Rune of ..." поміщаємо перед кінцевими рунами
    if (name.startsWith('rune of')) {
      return {
        family: `zzzy_rune_of_${name}`,
        tier: 10
      };
    }
    // 3. Специфічні типи рун (Warding, Ancient)
    if (name.includes('warding')) {
      return { family: 'yyy_warding', tier: 5 };
    }
    if (name.includes('ancient')) {
      return { family: 'yyy_ancient', tier: 6 };
    }
    // 4. Стандартні тири: Lesser (1) -> Normal (2) -> Greater (3) -> Perfect (4)
    let tier = 2;
    let baseName = name;

    if (name.startsWith('lesser ')) {
      tier = 1;
      baseName = name.replace(/^lesser\s+/, '');
    } else if (name.startsWith('greater ')) {
      tier = 3;
      baseName = name.replace(/^greater\s+/, '');
    } else if (name.startsWith('perfect ')) {
      tier = 4;
      baseName = name.replace(/^perfect\s+/, '');
    }

    // Отримуємо спільну назву родини без слова "rune"
    const family = baseName.replace(/\s*rune$/, '').trim();

    return { family, tier };
  };

  const itemA = parseRune(aName);
  const itemB = parseRune(bName);

  // Спочатку групуємо за сім'єю
  if (itemA.family !== itemB.family) {
    return itemA.family.localeCompare(itemB.family);
  }

  // Всередині родини впорядковуємо за рівнем (Lesser -> Normal -> Greater -> Perfect)
  return itemA.tier - itemB.tier;
};

export const RunesTab: React.FC = () => {
  const selection = useStashSlotSelection();
  const items = itemsData as ItemRecord[];

  const runeItems = useMemo(() => {
    const filtered = items.filter(
      (i) => i.categoryId === 'Augment' && i.group === 'Rune'
    );

    return [...filtered].sort((a, b) => sortRunes(a.name, b.name));
  }, [items]);

  const idolItems = useMemo(() => items.filter((i) => i.categoryId === 'Augment' && i.group === 'Idol'), [])

  return (
    <div className="tab-container">
      <StashSection title="Runes" items={runeItems} selection={selection} showTierBadges={false} />
      <StashSection title="Idols" items={idolItems} selection={selection} showTierBadges={false} />
    </div>
  );
};