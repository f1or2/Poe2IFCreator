import { removeClassPrefixes } from '../textUtils.mjs';

const SELECTORS = [
  '.explicitMod', '.implicitMod', '.requirements', '.property',
].join(', ');

const BAN_KEYWORDS = [
  'dnt-unused',
  'runeforged',
  'runemastered',
];

export const oneHSwordsTarget = {
  url: '/us/One_Hand_Swords', 
  categoryId: 'One Hand Sword', 
  folder: 'one_hand_swords',
  useMergeVariations: false,
  containerSelector: '#OneHandSwordsItem, #OneHandSwordsUnique', 

  formatDescriptionFn: (text, targetConfig) => {
    if (!text) return '';
    text = removeClassPrefixes(text, ['One Hand Swords', 'Ezomyte One Hand Swords', 'Kalguuran One Hand Swords']);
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