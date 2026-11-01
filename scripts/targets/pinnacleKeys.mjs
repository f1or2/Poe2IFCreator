import { 
  removeClassPrefixes 
} from '../textUtils.mjs';

const SELECTORS = [
  '.explicitMod', '.implicitMod',
].join(', ');

const BAN_KEYWORDS = [
  'dnt-unused', 'calamity'
];

const CUSTOM_SIZES = {
  'origin cradle': { width: 2, height: 2 },
  'origin core': { width: 2, height: 2 }
};

function formatDescription(text, targetConfig) {
  if (!text) return '';
  
  const autoPrefix = targetConfig.url.split('/').pop().replace(/_/g, ' ');
  const prefixesToClean = targetConfig.classPrefixes || [autoPrefix, targetConfig.categoryId];
  
  text = removeClassPrefixes(text, prefixesToClean);
  
  return text.trim();
}

export const pinnacleKeysTarget = {
  url: '/us/Pinnacle_Keys', 
  categoryId: 'Pinnacle Keys', 
  folder: 'pinnacleKeys',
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
    const lowerName = name.toLowerCase();
    const lowerDesc = description.toLowerCase();
    
    if (BAN_KEYWORDS.some(kw => lowerName.includes(kw.toLowerCase()) || lowerDesc.includes(kw.toLowerCase()))) return false;
    
    return true;
  },

  getGroup: (name = '') => {
    const lower = name.toLowerCase();
    if (lower.includes('crisis')) return 'The Arbiter of Ash';
    if (lower.includes('origin')) return 'The Arbiter of Divinity';
    if (lower.includes('call of the shadow')) return 'Ritual';
    return 'Pinnacle Keys';
  }
};