import { 
  removeClassPrefixes, 
  removeSystemInstructions,
  cleanEngineStats,
  removeDuplicateStats,
  formatEquipBreaks
} from '../textUtils.mjs';

const SELECTORS = [
  '.explicitMod', '.implicitMod', '.requirements'
].join(', ');

const BAN_KEYWORDS = [
  'dnt-unused',
];

const CUSTOM_SIZES = {};

function formatDescription(text, targetConfig) {
  if (!text) return '';
  
  const autoPrefix = targetConfig.url.split('/').pop().replace(/_/g, ' ');
  const prefixesToClean = targetConfig.classPrefixes || [autoPrefix, targetConfig.categoryId];
  
  text = removeClassPrefixes(text, prefixesToClean);
  text = removeSystemInstructions(text);
  text = cleanEngineStats(text);
  text = removeDuplicateStats(text);
  
  text = text.replace(/\n?Support Requirements:\s*\+\d+\s+(?:Int|Str|Dex)/gi, '');
  text = text.replace(/[ \t]{2,}/g, ' '); 
  text = text.replace(/\n\s*\n+/g, '\n'); 
  
  text = formatEquipBreaks(text);
  
  return text.trim();
}

export const ringsTarget = {
  url: '/us/Rings', 
  categoryId: 'Ring', 
  folder: 'rings',
  useMergeVariations: true,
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
    const lowerDesc = (description || '').toLowerCase();
    
 
    if (BAN_KEYWORDS.some(kw => lowerName.includes(kw) || lowerDesc.includes(kw))) return false;
    const isBreach = lowerName.includes('breach') || 
                     lowerName.includes('oneiric') || 
                     lowerName.includes('mnemonic') || 
                     lowerName.includes('biostatic') || 
                     (lowerName.includes('grasping') && !lowerName.includes('pearl')) || 
                     lowerName.includes('kinetic') || 
                     lowerName.includes('vitalic');
                     
    if (!lowerName.includes('ring') && !lowerName.includes('hoop') && !lowerName.includes('signet') && !isBreach) {
      return false;
    }
    
    return true;
  },

  getGroup: (name = '', description = '', isUnique = false) => {
    if (isUnique) return 'Unique';
    
    const lowerName = name.toLowerCase();
    if (
      lowerName.includes('breach') || 
      lowerName.includes('oneiric') || 
      lowerName.includes('mnemonic') || 
      lowerName.includes('biostatic') || 
      (lowerName.includes('grasping') && !lowerName.includes('pearl')) || 
      lowerName.includes('kinetic') || 
      lowerName.includes('vitalic')
    ) {
      return 'Breach';
    }
    
    return 'Base';
  }
};