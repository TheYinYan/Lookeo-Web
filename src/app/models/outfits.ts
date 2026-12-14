export interface OutfitItem {
  id: number;
  type: string;
  category: string;
  color: string[];
  season: string[];
  style: string[];
  imgUrl: string[];
  favorite: boolean;
  notes: string | null;
  position: number;
}

export interface Outfit {
  id: number;
  name: string;
  description: string | null;
  favorite: boolean;
  createdAt: string;
  items: OutfitItem[];
}

export interface CreateOutfitPayload {
  name: string;
  itemIds: number[];
}

export interface UpdateOutfitPayload {
  name?: string;
  itemIds?: number[];
  // description?: string;
  // favorite?: boolean;
}
