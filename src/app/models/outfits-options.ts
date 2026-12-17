export const OUTFITS_SEASONS = ['Primavera', 'Verano', 'Otoño', 'Invierno'] as const;
export const OUTFITS_STYLES = ['Casual', 'Formal', 'Deportivo'] as const;

export const DEFAULT_OUTFITS_IMAGE_URL = 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500'

export type OutfitSeason = (typeof OUTFITS_SEASONS)[number];
export type OutfitStyle = (typeof OUTFITS_STYLES)[number];

