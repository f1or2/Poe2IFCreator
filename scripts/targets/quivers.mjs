import { removeClassPrefixes } from '../textUtils.mjs';

const SELECTORS = [
  '.explicitMod', '.implicitMod', '.requirements', '.property',
].join(', ');

const BAN_KEYWORDS = [
  'dnt-unused',
  'runeforged',
  'runemastered',
];

export const quiversTarget = {
  url: '/us/Quivers', 
  categoryId: 'Quiver', 
  folder: 'quivers',
  useMergeVariations: false,
  containerSelector: '#QuiversItem, #QuiversUnique', 

  formatDescriptionFn: (text, targetConfig) => {
    if (!text) return '';
    text = removeClassPrefixes(text, ['Quivers', 'Vaal Quivers']);
    text = text.replace(/[ \t]{2,}/g, ' '); 
    text = text.replace(/\n\s*\n+/g, '\n'); 
    return text.trim();
  },
  
  selectors: SELECTORS,

  getDimensions: () => {
    return { width: 2, height: 3 }; 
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