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
  description?: string;
  season: string[];
  style: string[];
  favorite: boolean;
  imageUrl?: string;
  createdAt: string;
  items: OutfitItem[];
}

export interface CreateOutfitPayload {
  name: string;
  description: string;
  season: string[];
  style: string[];
  favorite: boolean;
  imageUrl?: string;
  itemIds: number[];
}

export type UpdateOutfitPayload = Partial<CreateOutfitPayload>;
