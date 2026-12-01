export interface Item {
  id: number;
  type: string;
  category: string;
  color: string[];
  season: string[];
  style: string[];
  imgUrl: string[];
  notes: string;
  createdAt?: string;
  favorite: boolean;
}

export type CreateItemPayload = Omit<Item, 'id' | 'createdAt'>;
export type UpdateItemPayload = Partial<CreateItemPayload>;
