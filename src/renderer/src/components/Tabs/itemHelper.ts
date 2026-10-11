export const getTierBadge = (name: string): string | undefined => {
  const lower = name.toLowerCase();
  if (lower.startsWith('perfect')) return 'III';
  if (lower.startsWith('greater')) return 'II';
  return undefined;
};

export const getItemIconUrl = (id: string, categoryId: string): string => {
  const fileName = id.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
  let folder = 'currency'; // Дефолт
  const cat = categoryId.toLowerCase();

  if (cat.includes('fragment')) folder = 'mapFragments';
  else if (cat.includes('ring')) folder = 'rings';
  else if (cat.includes('breachstone')) folder = 'breachstone';
  else if (cat.includes('wombgift')) folder = 'wombgifts';
  else if (cat === 'omen') folder = 'omens';
  else if (cat === 'augment') folder = 'augments';
  else if (cat === 'expedition logbook') folder = 'expedition_logbook';
  else if (cat === 'pinnacle keys') folder = 'pinnacleKeys';
  else if (cat === 'map') folder = 'map';
  else if (cat.includes('essence')) folder = 'essence';
  else if (cat.includes('sekhema')) folder = 'sekhema';

  return new URL(`../../assets/img/${folder}/${fileName}.webp`, import.meta.url).href;
};