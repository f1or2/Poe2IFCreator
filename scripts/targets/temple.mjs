import { 
  removeClassPrefixes 
} from '../textUtils.mjs';

const SELECTORS = [
  '.explicitMod', '.implicitMod', '.requirements'
].join(', ');

const BAN_KEYWORDS = [
  'dnt-unused'
];

const CUSTOM_SIZES = {
};


function formatDescription(text, targetConfig) {
  if (!text) return '';
  
  const autoPrefix = targetConfig.url.split('/').pop().replace(/_/g, ' ');
  const prefixesToClean = targetConfig.classPrefixes || [autoPrefix, 'Temple'];
  
  text = removeClassPrefixes(text, prefixesToClean);
  
  return text.trim();
}

export const templeTarget = {
  url: '/us/Atziris_Temple', 
  folder: 'temple',
  useMergeVariations: false,
  formatDescriptionFn: formatDescription,
  selectors: SELECTORS,

  getDimensions: (name = '') => {
    const lowerName = name.toLowerCase();
    if (CUSTOM_SIZES[lowerName]) {
      return CUSTOM_SIZES[lowerName];
    }
    return null; 
  },

  filterItem: (name = '') => {
    const lowerName = name.trim().toLowerCase();
    
    if (BAN_KEYWORDS.some(kw => lowerName.includes(kw))) return false;
    return lowerName.includes('thesis') || lowerName.includes('siphoner');
  },

  getCategoryId: (name = '') => {
    const lower = name.trim().toLowerCase();
    if (lower.includes('thesis')) return 'Augment';
    if (lower.includes('siphoner')) return 'Incubator';
    return 'Augment';
  },

  getGroup: () => 'Temple'
};