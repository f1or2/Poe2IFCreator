// ============================================================================
// БАЗОВІ СЛОВНИКИ ТА КОЛЬОРИ
// ============================================================================
export const BASE_CATEGORIES = [
  'One Handed Melee Weapon', 'Two Handed Melee Weapon', 'One Hand Mace', 'Two Hand Mace',
  'Martial Weapon', 'Caster Weapon', 'Melee Weapon', 'All Equipment', 'Body Armour',
  'Energy Shield', 'Evasion Rating', 'Runic Ward', 'Quarterstaff', 'Jewellery',
  'Equipment', 'Talisman', 'Buckler', 'Sceptre', 'Helmet', 'Shield', 'Quiver',
  'Amulet', 'Armour', 'Weapon', 'Staff', 'Gloves', 'Boots', 'Ring', 'Bow',
  'Wand', 'Belt', 'Foci', 'Spear', 'Focus', 'Crossbow', 'Grants Skill',
  'Quarterstaves', 'Staves'
];

const itemSlotWord = `(?:${BASE_CATEGORIES.join('|')})s?`;
const combinedCategoryPattern = `(?:${itemSlotWord}(?:\\s*,?\\s*(?:or|and)\\s+|\\s*,\\s*)*)+:`;

export const KEYWORDS = [
  '(?:Ruby|Sapphire|Emerald|Diamond) (?:Prefix|Suffix):',
  'Limited to:',
  combinedCategoryPattern,
  '[-+]\\d+ (?:Prefix|Suffix) Modifiers? allowed',
];

export const KEYWORD_REGEX = new RegExp(`(${KEYWORDS.join('|')})`, 'gi');

export const getLabelColor = (label: string) => {
  const lower = label.toLowerCase();
  if (lower.includes('ruby')) return '#ff5555';     
  if (lower.includes('sapphire')) return '#4da6ff'; 
  if (lower.includes('emerald')) return '#44dd77';  
  if (lower.includes('diamond')) return '#e0e0ff';  
  return '#e5a93c'; 
};

// ============================================================================
// НАЛАШТУВАННЯ ПЕРЕНОСІВ
// ============================================================================
export interface TooltipFormatConfig {
  splitKeywordsRegex?: RegExp;
  splitPatterns: RegExp[];
}

// КОНФІГ ДЛЯ ЕКІПІРОВКИ
const EQUIP_SPLIT_KEYWORDS = [
  'Gain', 'You', 'Enemies', 'Adds', 'Life Regeneration', 'Leech',
  'Allies', 'Ignites?', 'Bleeding', 'Left ring slot', 'Right ring slot',
  'Projectiles', 'Reflects', 'Skills', 'All Damage', 'Regenerate',
  'Wind Skills', 'Curses', 'Minions', 'Using',  'Spells', 'This item',
  'Inflict', 'Damage Penetrates', 'Blind', 'Critical hits', 'Trigger',
  'All Mage', 'Legacy of Mages Legacy', 'Flasks gain', 'Runic Ward', 'Take',
  'Lightning Damage of Enemies'
];

const EQUIP_DONT_SPLIT = [
  'Gain', 'Adds', 'Regenerate', 'Lose', 'Deal', 'Deals', 'Take', 'Takes', 
  'Grant', 'Grants', 'with', 'and', 'or', 'to', 'of', 'from', 'by', 'in', 
  'between', 'per', 'for', 'Leech', 'Extra', 'is', 'you', 'Skills', 
  'Allies in your Presence', 'Enemies in your Presence', 'on', 'Hitting', 
  'against', 'intimidate', 'poison', 'slain', 'flasks', 'ignites', 
  'other', 'bleeding', 'have', 'has', 'Revive', 'Wind', 'your', 'nearby', 
  'Elemental', 'Melee', 'Bow', 'Attack', 'Spell', 'chain', 'inflict',
  'Can', 'can', 'Cannot', 'cannot', 'enemies', 'curses', 'around',
  'while', 'shock', 'hit', 'ignite', 'increased', 'reduced', 'blackflame',
  'withered', 'when', 'chilled', 'legacy', "mage's", 'maximum',
].join('|');

export const EQUIPMENT_CONFIG: TooltipFormatConfig = {
  splitKeywordsRegex: new RegExp(`(?<=[a-zA-Z%\\d\\]])(?<!\\b(?:${EQUIP_DONT_SPLIT})\\b)\\s+(?=(?:${EQUIP_SPLIT_KEYWORDS.join('|')})\\b)`, 'gi'),
  splitPatterns: [
    new RegExp(`(?<=[a-zA-Z%\\]])(?<!\\b(?:${EQUIP_DONT_SPLIT})\\b)\\s+(?=[+-]\\(?\\d|\\([+-]?\\d)`, 'gi'),
    new RegExp(`(?<!\\b(?:${EQUIP_DONT_SPLIT})\\b)\\s+(?=\\d+% (?:increased|reduced|chance|of|more|less))`, 'gi'),
    new RegExp(`(?<=[a-zA-Z%\\]])(?<!\\b(?:${EQUIP_DONT_SPLIT})\\b)\\s+(?=\\d+ (?:Physical|Fire|Cold|Lightning|Chaos) Damage)`, 'gi'),
    new RegExp(`(?<=[a-zA-Z%\\d\\]])\\s+(?=Left ring slot|Right ring slot)`, 'gi'),
    new RegExp(`(?<=[a-zA-Z%\\d\\]])\\s+(?=All Damage)`, 'gi'),
    new RegExp(`(?<=[a-zA-Z%\\d\\]])\\s+(?=\\[)`, 'g'),
    new RegExp(`(?<=[a-zA-Z%\\d\\]])\\s+(?=Withered)`, 'gi'),
    new RegExp(`(?<=[a-zA-Z%\\d\\]])\\s+(?=Legacy of Mages)`, 'gi'),
    new RegExp(`(?<=[a-zA-Z\\d\\)])\\s+(?=Has Charm Slots)`, 'gi'),
    new RegExp(`(?<=[a-zA-Z\\)])\\s+(?=Has 2 Augment)`, 'gi'),
    new RegExp(`(?<=[a-zA-Z%\\d\\]])(?<!\\bagainst\\b)\\s+(?=You have\\b)`, 'gi'),
    new RegExp(`(?<=[a-zA-Z\\]])(?<!\\b(?:have|has|gain|gains|grant|grants|get|gets)\\b)\\s+(?=\\(\\d+[—-]\\d+\\)%\\s+(?:increased|reduced|chance|more|less))`, 'gi'),
    new RegExp(`(?<=[a-zA-Z\\d\\)])\\s+(?=Has \\d+ Jewel Socket)`, 'gi'),
    new RegExp(`(?<=[a-zA-Z%\\d\\]])\\s+(?=Hits against\\b)`, 'gi'),
    new RegExp(`(?<=[a-zA-Z%\\d\\]])\\s+(?=Wind Skills\\b)`, 'gi'),

  ]
};




// КОНФІГ ДЛЯ ВАЛЮТИ
const CURRENCY_SPLIT_KEYWORDS = ['Removes', 'Augments', 'Reforges', 'Upgrades', 'Corrupts', 'Modifies', 'Desecrates'];
const CURRENCY_DONT_SPLIT = 'with|a|an|the|of|to|and|way|either|or';

export const CURRENCY_CONFIG: TooltipFormatConfig = {
  splitKeywordsRegex: new RegExp(`(?<=[a-zA-Z%\\d\\]])(?<!\\b(?:${CURRENCY_DONT_SPLIT})\\b)\\s+(?=(?:${CURRENCY_SPLIT_KEYWORDS.join('|')})\\b)`, 'gi'),
  splitPatterns: [] 
};



// КОНФІГ ДЛЯ АУГМЕНТІВ
const AUGMENT_SPLIT_KEYWORDS: string[] = [

];

const AUGMENT_DONT_SPLIT = [

].join('|');

export const AUGMENT_CONFIG: TooltipFormatConfig = {
  splitKeywordsRegex: AUGMENT_SPLIT_KEYWORDS.length > 0 
    ? new RegExp(`(?<=[a-zA-Z%\\d\\]])(?<!\\b(?:${AUGMENT_DONT_SPLIT})\\b)\\s+(?=(?:${AUGMENT_SPLIT_KEYWORDS.join('|')})\\b)`, 'gi')
    : undefined,
  splitPatterns: [
    new RegExp(`(?<=[a-zA-Z%\\]])(?<!\\b(?:${AUGMENT_DONT_SPLIT})\\b)\\s+(?=[+-]\\(?\\d|\\([+-]?\\d)`, 'gi'),
    new RegExp(`(?<!\\b(?:${AUGMENT_DONT_SPLIT})\\b)\\s+(?=\\d+% (?:increased|reduced|chance|of|more|less))`, 'gi'),
    new RegExp(`(?<=[a-zA-Z%\\]])(?<!\\b(?:${AUGMENT_DONT_SPLIT})\\b)\\s+(?=\\d+ (?:Physical|Fire|Cold|Lightning|Chaos) Damage)`, 'gi')
  ]
};


// КОНФІГ ДЛЯ Сапортів
const LINEAGE_SPLIT_KEYWORDS = [
  'Supported', 'Minions', 'Totems', 'Gain', 'Lose', 'Enemies', 
  'Explosion', 'Deals', 'Inflicts', 'Trigger', 'Limit', 'Grants', 
  'Buff duration', 'Requires:', 'Support Requirements:', 'You Recoup', 'Counts',
  'Maximum',
];

const LINEAGE_DONT_SPLIT = [
  'with', 'a', 'an', 'the', 'of', 'to', 'and', 'or', 'by', 'from', 'for', 'Skills', 'Gain', 'take', 'Break',
  'Cost', 'have', 'deal', 'on', 'casting', 'when', 'Sacrifice', 'between', 'allied', 'regenerate', 'Supported',
  'Recoup', 'Chain', 'final', 'require', 'Lose', 'around', 'get', 'Spells', 'grant', 'using', 'Blind', 'Ignite',
  'additional', 'every',
].join('|');

export const LINEAGE_CONFIG: TooltipFormatConfig = {
  splitKeywordsRegex: new RegExp(`(?<=[a-z\\d%\\]\\)])(?<!\\b(?:${LINEAGE_DONT_SPLIT || 'dnt-unused'})\\b)(?<!\\bup to \\d+)(?<!\\bup to \\d+%)\\s+(?=(?:${LINEAGE_SPLIT_KEYWORDS.join('|')})\\b)`, 'g'),
  splitPatterns: [
    new RegExp(`(?<=[a-z])\\s+(?=All Tasalio's)`, 'gi'),
    new RegExp(`(?<=[a-z])\\s+(?=Tasalio's Rhythm stacks)`, 'gi'),
    new RegExp(`(?<=[a-z])\\s+(?=All Wildshards)`, 'gi'),
    new RegExp(`(?<=[a-zA-Z\\d\\]])(?<!\\b(?:${LINEAGE_DONT_SPLIT})\\b)\\s+(?=\\d+% (?:of|increased|reduced|chance|more|less|Surpassing))`, 'gi'),
    new RegExp(`(?<=[a-z\\d%\\]\\)])\\s+(?=(?:Physical|Fire|Cold|Lightning|Chaos) Damage from)`, 'gi'),
    new RegExp(`(?<=[a-zA-Z\\d%\\]\\)])\\s+(?=Skills Triggered by)`, 'gi'),
    new RegExp(`(?<=[a-zA-Z\\d%\\]\\)])(?<!\\b(?:${LINEAGE_DONT_SPLIT})\\b)\\s+(?=[+-]\\d+)`, 'gi'),
    new RegExp(`(?<=Weapon Set I|Weapon Set II)\\s+(?=Supported)`, 'g'),
    new RegExp(`(?<=Skills)\\s+(?=Supported)`, 'g'),
    new RegExp(`(?<=Offerings)\\s+(?=Spells)`, 'g'),
    new RegExp(`(?<=[a-z\\d%\\]\\)])(?<!\\bLimit \\d+)\\s+(?=Fractured Mimic)`, 'gi'),
    new RegExp(`(?<=[a-zA-Z\\d%\\]\\)])\\s+(?=Companions from Supported)`, 'gi'),
    new RegExp(`(?<=[a-z\\d%\\]\\)])\\s+(?=Fully Broken Armour)`, 'gi'),
    new RegExp(`(?<=[a-z\\d%\\]\\)])\\s+(?=Returning Projectiles)`, 'gi'),
    new RegExp(`(?<=[a-z\\d%\\]\\)])\\s+(?=Hits against targets)`, 'gi'),

  ]
};

// Пустий конфіг
const Empty_SPLIT_KEYWORDS = [];
const Empty_DONT_SPLIT = '';

export const Empty_CONFIG: TooltipFormatConfig = {
  splitKeywordsRegex: new RegExp(`(?<=[a-zA-Z%\\d\\]])(?<!\\b(?:${Empty_DONT_SPLIT})\\b)\\s+(?=(?:${Empty_SPLIT_KEYWORDS.join('|')})\\b)`, 'gi'),
  splitPatterns: [] 
};


export function getConfigForCategory(categoryId?: string): TooltipFormatConfig {
  if (categoryId == 'Currency') return CURRENCY_CONFIG;
  if (categoryId === 'Augment') return AUGMENT_CONFIG;
  if (categoryId === 'Lineage') return LINEAGE_CONFIG;
  if (categoryId === 'Amulet') return EQUIPMENT_CONFIG;
  if (categoryId === 'Ring') return EQUIPMENT_CONFIG;
  if (categoryId === 'Belt') return EQUIPMENT_CONFIG;
  if (categoryId === 'Helmet') return EQUIPMENT_CONFIG;
  return Empty_CONFIG;
}