import { 
  removeClassPrefixes, 
} from '../textUtils.mjs';

const SELECTORS = [
  '.explicitMod', '.implicitMod', '.requirements', '.property',
].join(', ');

const BAN_KEYWORDS = [
  'dnt-unused',
  'runeforged',
  'runemastered',
  'alloy',
  'carved mischief',
  'essence',

];

const CUSTOM_SIZES = {};

function formatDescription(text, targetConfig) {
  if (!text) return '';
  
  const autoPrefix = targetConfig.url.split('/').pop().replace(/_/g, ' ');
  const prefixesToClean = targetConfig.classPrefixes || [autoPrefix, targetConfig.categoryId];
  
  text = removeClassPrefixes(text, prefixesToClean);
  text = text.replace(/[ \t]{2,}/g, ' '); 
  text = text.replace(/\n\s*\n+/g, '\n'); 
  
  return text.trim();
}

export const shieldTarget = {
  url: '/us/Shields', 
  categoryId: 'Shield', 
  folder: 'shields',
  useMergeVariations: false,
  formatDescriptionFn: formatDescription,
  selectors: SELECTORS,

    classPrefixes: [
    'Shield',
    'Ezomyte Shield',
    'Vaal Shield',
  ],


  getDimensions: (name = '') => {
    const lowerName = name.toLowerCase();
    if (CUSTOM_SIZES[lowerName]) {
      return CUSTOM_SIZES[lowerName];
    }
    return { width: 2, height: 3 };
  },

  filterItem: (name = '', description = '') => {
    const lowerName = name.trim().toLowerCase();
    const lowerDesc = (description || '').toLowerCase();
    if (lowerDesc.includes('gender:') || lowerDesc.includes('gender :')) return false;
    if (lowerName.includes('distilled')) return false;
    const strictBans = ['paranoia', 'despair', 'isolation', 'ire', 'guilt', 'contempt','disgust', 'suffering', 'envy', 'fear',];
    const hasStrictBan = strictBans.some(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'i');
      return regex.test(lowerName); 
    });
    
    if (hasStrictBan) return false;
    if (BAN_KEYWORDS.some(kw => lowerName.includes(kw) || lowerDesc.includes(kw))) return false;
    return true;
  },

  getGroup: (name = '', description = '', isUnique = false) => {
    if (isUnique) return 'Unique';
    return 'Base';
  }
};