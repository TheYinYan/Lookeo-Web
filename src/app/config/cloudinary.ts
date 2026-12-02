export const CLOUDINARY = {
  cloudName: 'dvukjslv7',
  uploadPreset: 'lookeo_items',
  maxBytes: 10 * 1024 * 1024,
  acceptedTypes: ['image/jpeg', 'image/png'] as const,
};

export const CLOUDINARY_UPLOAD_URL =
  `https://api.cloudinary.com/v1_1/${CLOUDINARY.cloudName}/image/upload`;
