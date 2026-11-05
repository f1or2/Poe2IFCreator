import { 
  removeClassPrefixes, 
} from '../textUtils.mjs';

const SELECTORS = [
  '.explicitMod', '.implicitMod', '.requirements', '.property',
].join(', ');

const BAN_KEYWORDS = [
  'dnt-unused',
  "wildwood's gifts",
  'runeforged',
  'runemastered'
];

const CUSTOM_SIZES = {};

function formatDescription(text, targetConfig) {
  if (!text) return '';
  
  const autoPrefix = targetConfig.url.split('/').pop().replace(/_/g, ' ');
  const prefixesToClean = targetConfig.classPrefixes || [autoPrefix, targetConfig.categoryId];
  
  text = removeClassPrefixes(text, prefixesToClean);
  
  text = text.replace(/\n?Support Requirements:\s*\+\d+\s+(?:Int|Str|Dex)/gi, '');
  text = text.replace(/[ \t]{2,}/g, ' '); 
  text = text.replace(/\n\s*\n+/g, '\n'); 
  
  return text.trim();
}

export const helmetsTarget = {
  url: '/us/Helmets', 
  categoryId: 'Helmet', 
  folder: 'helmets',
  useMergeVariations: false,
  formatDescriptionFn: formatDescription,
  selectors: SELECTORS,
  classPrefixes: [
    'Helmets',
    'Ezomyte Helmets',
    'Vaal Helmets',
  ],

  getDimensions: (name = '') => {
    const lowerName = name.toLowerCase();
    if (CUSTOM_SIZES[lowerName]) {
      return CUSTOM_SIZES[lowerName];
    }
    return { width: 2, height: 2 };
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