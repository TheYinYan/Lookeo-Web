export interface Item {
  id: number;
  type: string;
  color: string[];
  season: string[];
  style: string[];
  imgUrl: string[];
  notes: string;
  createdAt?: string;
}

export type CreateItemPayload = Omit<Item, 'id' | 'createdAt'>;
export type UpdateItemPayload = Partial<CreateItemPayload>;
