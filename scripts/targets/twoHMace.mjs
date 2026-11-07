import { removeClassPrefixes } from '../textUtils.mjs';

const SELECTORS = [
  '.explicitMod', '.implicitMod', '.requirements', '.property',
].join(', ');

const BAN_KEYWORDS = [
  'dnt-unused',
  'runeforged',
  'runemastered',
];

export const twoHMacesTarget = {
  url: '/us/Two_Hand_Maces', 
  categoryId: 'Two Hand Mace', 
  folder: 'two_hand_maces',
  useMergeVariations: false,
  containerSelector: '#TwoHandMacesItem, #TwoHandMacesUnique', 

  formatDescriptionFn: (text, targetConfig) => {
    if (!text) return '';
    text = removeClassPrefixes(text, ['Two Hand Maces', 'Ezomyte Two Hand Maces', 'Kalguuran Two Hand Maces', 'Vaal Two Hand Maces']);
    text = text.replace(/[ \t]{2,}/g, ' '); 
    text = text.replace(/\n\s*\n+/g, '\n'); 
    return text.trim();
  },
  
  selectors: SELECTORS,

  getDimensions: () => {
    return { width: 2, height: 4 }; 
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