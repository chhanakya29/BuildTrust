export type Role = 'customer' | 'worker' | 'contractor';

export interface Worker {
  id: string;
  name: string;
  role: string;
  experience: number;
  rating: number;
  reviewsCount: number;
  pricePerDay: number;
  location: string;
  photo: string;
  skills: string[];
  gallery: string[];
  availability: string[];
  isFeatured?: boolean;
  latitude?: number;
  longitude?: number;
}

export interface Booking {
  id: string;
  workerId: string;
  workerName: string;
  date: string;
  duration: number;
  totalCost: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}
