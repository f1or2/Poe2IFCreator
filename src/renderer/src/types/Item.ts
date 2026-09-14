export interface ItemTooltipData {
  description?: string;
  instructions?: string;
}

export interface ItemRecord {
  id: string;
  name: string;
  categoryId: string;
  group: string;
  iconUrl: string;
  width?: number;
  height?: number;
  tooltip?: ItemTooltipData;
}