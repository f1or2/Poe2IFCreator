export const CURRENCY_LAYOUT = {

  leftBlock: [
    'Orb of Transmutation', 'Greater Orb of Transmutation', 'Perfect Orb of Transmutation',
    'Orb of Augmentation', 'Greater Orb of Augmentation', 'Perfect Orb of Augmentation',
    'Regal Orb', 'Greater Regal Orb', 'Perfect Regal Orb',
    'Exalted Orb', 'Greater Exalted Orb', 'Perfect Exalted Orb',
    'Chaos Orb', 'Greater Chaos Orb', 'Perfect Chaos Orb'
  ],

  centerGrid: ['Orb of Alchemy', 'Vaal Orb', 'Orb of Annulment', 'Orb of Chance', 'Fracturing Orb', 'Divine Orb'],

  rightBlock: [
    "Lesser Jeweller's Orb", "Greater Jeweller's Orb", "Perfect Jeweller's Orb",
    null, null, "Artificer's Orb",
    "Arcanist's Etcher", "Armourer's Scrap", "Blacksmith's Whetstone",
    null, "Glassblower's Bauble", "Gemcutter's Prism",
    null, null, "Scroll of Wisdom"
  ],

  bottomSlots: [
    { id: 'Transmutation Shard', col: 4 },
    { id: 'Regal Shard', col: 5 },
    { id: 'Chance Shard', col: 7 },
    { id: "Artificer's Shard", col: 8 }
  ]
  
};

export const FRAGMENTS_LAYOUT = {
  // 3 верхні слота
 CrisisFragment: ['Ancient Crisis Fragment', 'Faded Crisis Fragment', 'Weathered Crisis Fragment'],

 // 2 центральні слота(1 - звичайний, 2 - великий)
 PrecursorFragments: ['Origin Spark', 'Origin Cradle'],

 // 3 ліві слота (бріч) (1-2 - звичайні, 3 - великий)

  BreachFragments: ['Breachstone Splinter', 'Breachstone', 'Breachlord Sac'],

  // 2 праві слота (2 великих (експедиція))

  ExpeditionFragments: ['Shattered Triskelion', 'The Triskelion Reforged'],

  // 3  ліві передостанні слота (1,3 - звичайні, 2 - продовгуватий(висота як у звичайного, а довжина як у великого))

  RitualFragments: ['An Audience with the King', 'Head of the King', 'Call of the Shadows'],

  // 3 центральні передостанні слота (звичайні)

  DeliriumFragments: ['Simulacrum Splinter', 'Simulacrum', "Raven's Reflection"],

  // 1 правий передостанній слот (звичайний)

  AbbyssalFragments: ["Kulemak's Invitation"],

  // 3 нижні слота (звичайні)

  UltimatumFragments: ['Deadly Fate', 'Cowardly Fate', 'Victorious Fate'],
};