import { removeClassPrefixes } from '../textUtils.mjs';

const SELECTORS = [
  '.explicitMod', '.implicitMod', '.requirements', '.property',
].join(', ');

const BAN_KEYWORDS = [
  'dnt-unused',
  'runeforged',
  'runemastered',
];

const CUSTOM_SIZES = {
  'shrapnel trap': { width: 1, height: 3 },
  'incense trap': { width: 1, height: 3 },
  'dart trap': { width: 1, height: 3 },
  'coiled trap': { width: 1, height: 3 },
  'intricate trap': { width: 1, height: 3 },
};

export const trapsTarget = {
  url: '/us/Traps', 
  categoryId: 'Trap', 
  folder: 'traps',
  useMergeVariations: false,
  containerSelector: '#TrapsItem, #TrapsUnique', 

  formatDescriptionFn: (text, targetConfig) => {
    if (!text) return '';
    text = removeClassPrefixes(text, ['Traps', 'Ezomyte Traps', 'Kalguuran Traps', 'Vaal Traps']);
    text = text.replace(/[ \t]{2,}/g, ' '); 
    text = text.replace(/\n\s*\n+/g, '\n'); 
    return text.trim();
  },
  
  selectors: SELECTORS,

  getDimensions: (name = '') => {
    const lowerName = name.toLowerCase();
    
    // 1. Якщо пастка є в списку винятків, повертаємо її кастомний розмір
    if (CUSTOM_SIZES[lowerName]) {
      return CUSTOM_SIZES[lowerName];
    }
    // 2. Для всіх інших (круглих) пасток повертаємо дефолтний розмір
    return { width: 2, height: 2 }; 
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