import { removeClassPrefixes } from '../textUtils.mjs';

const SELECTORS = [
  '.explicitMod', '.implicitMod', '.requirements', '.property',
].join(', ');

export const flasksTarget = {
  url: '/us/Flasks', 
  categoryId: 'Flask', 
  folder: 'flasks',
  useMergeVariations: false,
  containerSelector: '#Flask, #FlaskUnique', 

  formatDescriptionFn: (text, targetConfig) => {
    if (!text) return '';
    text = removeClassPrefixes(text, ['Flask', 'Life Flask', 'Mana Flask']);
    text = text.replace(/[ \t]{2,}/g, ' '); 
    text = text.replace(/\n\s*\n+/g, '\n'); 
    return text.trim();
  },
  
  selectors: SELECTORS,

  getDimensions: () => {
    return { width: 1, height: 2 }; // Більшість колб мають розмір 1x2
  },

  filterItem: (name = '', description = '') => {
    const lowerDesc = (description || '').toLowerCase();
    if (lowerDesc.includes('gender:')) return false;
    return true;
  },

  getGroup: (name = '', description = '', isUnique = false) => {
    if (isUnique) return 'Unique';
    return 'Base';
  }
};