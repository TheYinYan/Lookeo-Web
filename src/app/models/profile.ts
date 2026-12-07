export interface ProfileUser {
  id: number;
  name: string;
  email: string;
  imageUrl?: string;
  createdAt?: string;
}

export type UpdateProfilePayload = {
  name?: string;
  email?: string;
}
