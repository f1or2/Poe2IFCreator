export const getTierBadge = (name: string): string | undefined => {
  const lower = name.toLowerCase();
  if (lower.startsWith('perfect')) return 'III';
  if (lower.startsWith('greater')) return 'II';
  return undefined;
};

interface FolderRule {
  folder: string;
  cat?: string;
  group?: string;
}

const FOLDER_RULES: FolderRule[] = [
  // 1. Специфічні збіги за двома параметрами (найвищий пріоритет)
  { cat: 'augment', group: 'temple', folder: 'temple' },

  // 2. Збіги лише за категорією
  { cat: 'incubator', folder: 'temple' },
  { cat: 'fragment', folder: 'mapFragments' },
  { cat: 'ring', folder: 'rings' },
  { cat: 'breachstone', folder: 'breachstone' },
  { cat: 'wombgift', folder: 'wombgifts' },
  { cat: 'omen', folder: 'omens' },
  { cat: 'augment', folder: 'augments' },
  { cat: 'expedition logbook', folder: 'expedition_logbook' },
  { cat: 'pinnacle', folder: 'pinnacleKeys' },
  { cat: 'map', folder: 'map' },
  { cat: 'essence', folder: 'essence' },
  { cat: 'sekhema', folder: 'sekhema' },
  { cat: 'currency', folder: 'currency' },
  { cat: 'lineage', folder: 'lineage' },
  { cat: 'amulet', folder: 'amulets' },
  { cat: 'belt', folder: 'belts' },
  { cat: 'helmet', folder: 'helmets' },
  { cat: 'glove', folder: 'gloves' },
  { cat: 'boot', folder: 'boots' },

];

export const getItemIconUrl = (id: string, categoryId: string, group?: string): string => {
  const fileName = id.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
  const cat = categoryId.toLowerCase();
  const grp = (group || '').toLowerCase();

  const matched = FOLDER_RULES.find((rule) => {
    const matchCat = !rule.cat || cat.includes(rule.cat);
    const matchGroup = !rule.group || grp === rule.group;
    return matchCat && matchGroup;
  });

  const folder = matched ? matched.folder : 'currency';

  return new URL(`../../assets/img/${folder}/${fileName}.webp`, import.meta.url).href;
};