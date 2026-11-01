import { 
  removeClassPrefixes 
} from '../textUtils.mjs';

const SELECTORS = [
  '.explicitMod', '.implicitMod'
].join(', ');

const BAN_KEYWORDS = [
  'dnt-unused', 'grand', 'against the darkness', 'sandstorm', 'temporalis'
];

// Ключі переведені в нижній регістр для коректної роботи getDimensions
const CUSTOM_SIZES = {
  'urn relic': { width: 1, height: 2 },
  'amphora relic': { width: 1, height: 3 },
  "the peacemaker's draught amphora relic": { width: 1, height: 3 },
  'vase relic': { width: 1, height: 4 },
  'the desperate alliance vase relic': { width: 1, height: 4 },
  'seal relic': { width: 2, height: 1 },
  'the changing seasons seal relic': { width: 2, height: 1 },
  'coffer relic': { width: 2, height: 2 },
  'tapestry relic': { width: 3, height: 1 },
  'the burden of leadership tapestry relic': { width: 3, height: 1 },
  'incense relic': { width: 4, height: 1 },
  'the last flame incense relic': { width: 4, height: 1 }
};

function formatDescription(text, targetConfig) {
  if (!text) return '';
  const autoPrefix = targetConfig.url.split('/').pop().replace(/_/g, ' ');
  const prefixesToClean = targetConfig.classPrefixes || [autoPrefix, targetConfig.categoryId];
  text = removeClassPrefixes(text, prefixesToClean);
  return text.trim();
}

export const sekhemasTarget = {
  url: '/us/Trial_of_the_Sekhemas', 
  categoryId: 'Sekhema', 
  folder: 'sekhema',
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

  // Повернуто до оригінальної логіки
  filterItem: (name = '') => {
    const lowerName = name.trim().toLowerCase();
    
    if (BAN_KEYWORDS.some(kw => lowerName.includes(kw))) return false;
    
    return (
      lowerName.includes('sapphire') || 
      lowerName.includes('ruby') || 
      lowerName.includes('emerald') || 
      lowerName.includes('diamond') || 
      lowerName.includes('barya') || 
      lowerName.includes('relic')
    );
  },

  getGroup: (name = '') => {
    const lowerName = name.toLowerCase();
    
    if (lowerName.includes('sapphire') || lowerName.includes('ruby') || lowerName.includes('emerald') || lowerName.includes('diamond')) {
      return 'Jewel';
    }
    if (lowerName.includes('barya')) return 'Map';
    if (lowerName.includes('relic') && !lowerName.includes('the')) return 'Relic';
    if (lowerName.includes('the')) return 'Unique Relic';
    
    return 'Sekhemas';
  }
};