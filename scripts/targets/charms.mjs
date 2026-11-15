import { removeClassPrefixes } from '../textUtils.mjs';

const SELECTORS = [
  '.explicitMod', '.implicitMod', '.requirements', '.property',
].join(', ');

const BAN_KEYWORDS = [
  'dnt-unused',
  'runeforged',
  'runemastered',
];

export const charmsTarget = {
  url: '/us/Charms', 
  categoryId: 'Charm', 
  folder: 'charms',
  useMergeVariations: false,
  containerSelector: '#CharmsItem, #CharmsUnique',
  formatDescriptionFn: (text, targetConfig) => {
    if (!text) return '';
    text = removeClassPrefixes(text, ['Charms', 'Ezomyte Charms', 'Vaal Charms']);
    text = text.replace(/[ \t]{2,}/g, ' '); 
    text = text.replace(/\n\s*\n+/g, '\n'); 
    return text.trim();
  },
  
  selectors: SELECTORS,

  getDimensions: () => {
    return { width: 1, height: 1 }; 
  },

  filterItem: (name = '', description = '') => {
    const lowerName = name.trim().toLowerCase();
    const lowerDesc = (description || '').toLowerCase();
    if (BAN_KEYWORDS.some(kw => lowerName.includes(kw) || lowerDesc.includes(kw))) return false;
    
    return true;
  },

  getGroup: (name = '', description = '', isUnique = false) => {
    if (isUnique) return 'Unique';
    return 'Base';
  }
};