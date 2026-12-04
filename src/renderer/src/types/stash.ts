export type TabGroupId = 'general' | 'currency' | 'leagues' | 'trials' | 'endgame' | 'items'

export type TabId =
  | 'General'
  | 'Currency'
  | 'Conquerors'
  | 'Breach'
  | 'Abyss'
  | 'Ritual'
  | 'Delirium'
  | 'Expedition'
  | 'Runes'
  | 'Ultimatum'
  | 'Essence'
  | 'Sekhema'
  | 'Base Pinnacle Keys'
  | 'Temple'
  | 'Lineage'
  | 'Unique'
  | 'Base'
  | 'Waystone'
  | 'Uncut Gems'

export interface TabConfig {
  id: TabId
  label: string
  color: string
}

export interface TabGroupConfig {
  id: TabGroupId
  label: string
  color: string
  tabs: TabConfig[]
}
