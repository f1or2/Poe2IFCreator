import { 
  removeClassPrefixes 
} from '../textUtils.mjs';

const SELECTORS = [
  '.explicitMod', '.implicitMod'
].join(', ');

const BAN_KEYWORDS = [
  'dnt-unused'
];


const CUSTOM_SIZES = {
};

function formatDescription(text, targetConfig) {
  if (!text) return '';
  
  const autoPrefix = targetConfig.url.split('/').pop().replace(/_/g, ' ');
  const prefixesToClean = targetConfig.classPrefixes || [autoPrefix, targetConfig.categoryId];
  
  text = removeClassPrefixes(text, prefixesToClean);
  
  return text.trim();
}

export const ultimatumTarget = {
  url: '/us/The_Trial_of_Chaos', 
  categoryId: 'Map', 
  folder: 'map',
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

  filterItem: (name = '', description = '') => {
    const lowerName = name.trim().toLowerCase();
    const lowerDesc = description.toLowerCase();
    if (lowerName !== 'inscribed ultimatum') return false;
    if (BAN_KEYWORDS.some(kw => lowerName.includes(kw.toLowerCase()) || lowerDesc.includes(kw.toLowerCase()))) return false;
    
    return true;
  },

  getGroup: () => 'Ultimatum'
};