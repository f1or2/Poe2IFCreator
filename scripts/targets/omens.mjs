import { 
  removeClassPrefixes 
} from '../textUtils.mjs';

const SELECTORS = [
  '.explicitMod', '.implicitMod', 
].join(', ');

const BAN_KEYWORDS = [
  'homogenising',
  'dnt-unused',
  'recombination'
];

function formatDescription(text, targetConfig) {
  if (!text) return '';
  
  const autoPrefix = targetConfig.url.split('/').pop().replace(/_/g, ' ');
  const prefixesToClean = targetConfig.classPrefixes || [autoPrefix, targetConfig.categoryId];
  
  text = removeClassPrefixes(text, prefixesToClean);
  
  return text.trim();
}

export const omensTarget = {
  url: '/us/Omen', 
  categoryId: 'Omen', 
  folder: 'omens',
  useMergeVariations: false,
  formatDescriptionFn: formatDescription,
  selectors: SELECTORS,

  filterItem: (name = '', description = '') => {
    const lowerName = name.toLowerCase();
    const lowerDesc = description.toLowerCase();
    
    // Перевірка через новий масив з .toLowerCase()
    if (BAN_KEYWORDS.some(kw => lowerName.includes(kw.toLowerCase()) || lowerDesc.includes(kw.toLowerCase()))) return false;
    
    return true;
  },

  getGroup: (name = '', description = '') => {
    const lowerName = name.toLowerCase(); 
    const lowerDesc = description.toLowerCase();
    if (lowerDesc.includes('desecrat') || lowerName.includes('abyssal')) return 'Abyssal';
    if (lowerName.includes('saga')) return 'Expedition';
    return 'Ritual';
  }
};