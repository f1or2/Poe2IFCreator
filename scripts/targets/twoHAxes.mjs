import { removeClassPrefixes } from '../textUtils.mjs';

const SELECTORS = [
  '.explicitMod', '.implicitMod', '.requirements', '.property',
].join(', ');

const BAN_KEYWORDS = [
  'dnt-unused',
  'runeforged',
  'runemastered',
];

export const twoHAxesTarget = {
  url: '/us/Two_Hand_Axes', 
  categoryId: 'Two Hand Axe', 
  folder: 'two_hand_axes',
  useMergeVariations: false,
  containerSelector: '#TwoHandAxesItem, #TwoHandAxesUnique', 

  formatDescriptionFn: (text, targetConfig) => {
    if (!text) return '';
    text = removeClassPrefixes(text, ['Two Hand Axes', 'Ezomyte Two Hand Axes', 'Kalguuran Two Hand Axes', 'Vaal Two Hand Axes']);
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