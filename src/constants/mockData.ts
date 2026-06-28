import { Worker, Category } from '../types';

export const CATEGORIES: Category[] = [
  { id: '1', name: 'Mestri', icon: 'Hammer' },
  { id: '2', name: 'Daily Workers', icon: 'Users' },
  { id: '3', name: 'Contractors', icon: 'HardHat' },
  { id: '4', name: 'Electricians', icon: 'Zap' },
  { id: '5', name: 'Plumbers', icon: 'Droplets' },
  { id: '6', name: 'Carpenters', icon: 'Axe' },
  { id: '7', name: 'Painters', icon: 'Paintbrush' },
];

export const MOCK_WORKERS: Worker[] = [
  {
    id: 'w1',
    name: 'Rajesh Kumar',
    role: 'Mestri (Mason)',
    experience: 8,
    rating: 4.8,
    reviewsCount: 124,
    pricePerDay: 800,
    location: 'Madhapur, Hyderabad',
    photo: 'https://images.unsplash.com/photo-1540560485458-3470b4752ef1?w=400&h=400&fit=crop',
    skills: ['Brick Work', 'Plastering', 'Flooring'],
    gallery: [
      'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800&q=80',
      'https://images.unsplash.com/photo-1503387762-592dee58c160?w=800&q=80'
    ],
    availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    isFeatured: true,
    latitude: 17.4483,
    longitude: 78.3814
  },
  {
    id: 'w2',
    name: 'Amit Singh',
    role: 'Electrician',
    experience: 5,
    rating: 4.5,
    reviewsCount: 89,
    pricePerDay: 600,
    location: 'Kondapur, Hyderabad',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
    skills: ['Wiring', 'Appliance Repair', 'Lighting'],
    gallery: [
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&q=80'
    ],
    availability: ['Mon', 'Wed', 'Fri', 'Sat'],
    latitude: 17.4622,
    longitude: 78.3697
  },
  {
    id: 'w3',
    name: 'Sunita Devi',
    role: 'Daily Worker',
    experience: 3,
    rating: 4.2,
    reviewsCount: 45,
    pricePerDay: 450,
    location: 'Gachibowli, Hyderabad',
    photo: 'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=400&h=400&fit=crop',
    skills: ['Cleaning', 'Lifting', 'Mixing'],
    gallery: [],
    availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    latitude: 17.4401,
    longitude: 78.3489
  },
  {
    id: 'w4',
    name: 'Vikram Lal',
    role: 'Plumber',
    experience: 6,
    rating: 4.6,
    reviewsCount: 67,
    pricePerDay: 550,
    location: 'Jubilee Hills, Hyderabad',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop',
    skills: ['Pipe Fixing', 'Leakage Repair', 'Drain Cleaning'],
    gallery: [],
    availability: ['Tue', 'Thu', 'Sat', 'Sun'],
    latitude: 17.4325,
    longitude: 78.4075
  },
  {
    id: 'w5',
    name: 'Ramesh Prasad',
    role: 'Painter',
    experience: 7,
    rating: 4.7,
    reviewsCount: 92,
    pricePerDay: 700,
    location: 'Hitech City, Hyderabad',
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
    skills: ['Wall Painting', 'Waterproofing', 'Wall Putty'],
    gallery: [],
    availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    latitude: 17.4504,
    longitude: 78.3758
  },
  {
    id: 'w6',
    name: 'Pooja Sharma',
    role: 'Daily Worker',
    experience: 2,
    rating: 4.4,
    reviewsCount: 28,
    pricePerDay: 400,
    location: 'Kothaguda, Hyderabad',
    photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop',
    skills: ['Brick Carrying', 'Site Cleanup', 'Mixing'],
    gallery: [],
    availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    latitude: 17.4585,
    longitude: 78.3721
  },
  {
    id: 'w7',
    name: 'Sanjay Jha',
    role: 'Carpenter',
    experience: 9,
    rating: 4.9,
    reviewsCount: 153,
    pricePerDay: 750,
    location: 'Banjara Hills, Hyderabad',
    photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop',
    skills: ['Furniture Repair', 'Modular Kitchen', 'Door Fitting'],
    gallery: [],
    availability: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    latitude: 17.4165,
    longitude: 78.4347
  }
];
