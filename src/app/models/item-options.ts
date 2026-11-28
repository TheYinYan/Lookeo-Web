export const ITEM_TYPES = ['Camisa', 'Pantalón', 'Zapatos', 'Abrigo'] as const;
export const ITEMS_COLORS = ['Blanco', 'Negro', 'Azul', 'Rojo'] as const;
export const ITEMS_SEASONS = ['Primavera', 'Verano', 'Otoño', 'Invierno'] as const;
export const ITEMS_STYLES = ['Casual', 'Formal', 'Deportivo'] as const;

export const DEFAULT_ITEM_IMAGE_URL =
  'https://images.unsplash.com/photo-1782227286076-4f5153a8cdac?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D';

export const WARDROBE_CATEGORY_TABS = [
  { id: 'all', label: 'Todas las prendas', types: null },
  { id: 'tops', label: 'Parte superior', types: ['Camisa'] },
  { id: 'bottoms', label: 'Parte inferior', types: ['Pantalón'] },
  { id: 'shoes', label: 'Calzado', types: ['Zapatos'] },
  { id: 'coats', label: 'Abrigos', types: ['Abrigo'] },
] as const;

export type ItemType = (typeof ITEM_TYPES)[number];
export type ItemColor = (typeof ITEMS_COLORS)[number];
export type ItemSeason = (typeof ITEMS_SEASONS)[number];
export type ItemStyle = (typeof ITEMS_STYLES)[number];
