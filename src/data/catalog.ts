import type { FlowerDefinition, GreeneryDefinition, WrapDefinition } from '../types/bouquet';

export const MIN_FLOWERS = 6;
export const MAX_FLOWERS = 10;
export const MAX_NOTE_LENGTH = 280;

export const FLOWERS: FlowerDefinition[] = [
  {
    id: 'rose',
    name: 'Rose',
    meaning: 'Deep affection',
    primaryColor: '#B83344',
    secondaryColor: '#D95665',
    accentColor: '#7A1B27',
    scale: 1.0,
  },
  {
    id: 'peony',
    name: 'Peony',
    meaning: 'Warm romance',
    primaryColor: '#E89AB0',
    secondaryColor: '#F5C4D2',
    accentColor: '#C56481',
    scale: 1.08,
  },
  {
    id: 'sunflower',
    name: 'Sunflower',
    meaning: 'Pure radiance',
    primaryColor: '#E5A823',
    secondaryColor: '#F5CA4B',
    accentColor: '#4A2E1B',
    scale: 1.12,
  },
  {
    id: 'tulip',
    name: 'Tulip',
    meaning: 'Quiet devotion',
    primaryColor: '#C9442E',
    secondaryColor: '#E46A4C',
    accentColor: '#8B2618',
    scale: 0.96,
  },
  {
    id: 'daisy',
    name: 'Daisy',
    meaning: 'New beginnings',
    primaryColor: '#F7F4ED',
    secondaryColor: '#E8E0D1',
    accentColor: '#E0A628',
    scale: 0.92,
  },
  {
    id: 'ranunculus',
    name: 'Ranunculus',
    meaning: 'Radiant charm',
    primaryColor: '#ECC145',
    secondaryColor: '#F7DA7A',
    accentColor: '#BA851C',
    scale: 1.02,
  },
  {
    id: 'dahlia',
    name: 'Dahlia',
    meaning: 'Lasting grace',
    primaryColor: '#7B1E2E',
    secondaryColor: '#A33245',
    accentColor: '#4E0E1A',
    scale: 1.06,
  },
  {
    id: 'hibiscus',
    name: 'Hibiscus',
    meaning: 'Delicate beauty',
    primaryColor: '#D34436',
    secondaryColor: '#EB6D5C',
    accentColor: '#F3C754',
    scale: 1.08,
  },
  {
    id: 'lotus',
    name: 'Lotus',
    meaning: 'Serene strength',
    primaryColor: '#DF8CA7',
    secondaryColor: '#F4C6D5',
    accentColor: '#E6B847',
    scale: 1.04,
  },
  {
    id: 'orchid',
    name: 'Orchid',
    meaning: 'Rare elegance',
    primaryColor: '#C46894',
    secondaryColor: '#E8B6CE',
    accentColor: '#7A2952',
    scale: 1.0,
  },
  {
    id: 'poppy',
    name: 'Poppy',
    meaning: 'Fond memory',
    primaryColor: '#D94B38',
    secondaryColor: '#F0755F',
    accentColor: '#2B2523',
    scale: 1.0,
  },
  {
    id: 'anemone',
    name: 'Anemone',
    meaning: 'Sincere hope',
    primaryColor: '#F5F2EB',
    secondaryColor: '#E3DFD6',
    accentColor: '#1E2538',
    scale: 1.0,
  },
];

export const FLOWER_MAP: Record<string, FlowerDefinition> = Object.fromEntries(
  FLOWERS.map((f) => [f.id, f])
);

export const GREENERIES: GreeneryDefinition[] = [
  {
    id: 'classic',
    name: 'Classic',
    description: 'Garden ruscus, baby’s breath & winter berries',
    leafColor: '#3B5939',
    accentColor: '#B83939',
  },
  {
    id: 'eucalyptus',
    name: 'Eucalyptus',
    description: 'Silvery blue-green seeded leaves',
    leafColor: '#5B7C70',
    accentColor: '#8CA79B',
  },
  {
    id: 'fern',
    name: 'Woodland Fern',
    description: 'Airy feathered emerald fronds',
    leafColor: '#486B43',
    accentColor: '#7A9C6A',
  },
  {
    id: 'olive',
    name: 'Olive Branch',
    description: 'Slender Mediterranean sage sprigs',
    leafColor: '#667554',
    accentColor: '#98A482',
  },
];

export const WRAPS: WrapDefinition[] = [
  {
    id: 'kraft',
    name: 'Kraft Paper',
    description: 'Warm artisanal butcher paper',
    outerColor: '#CBB18D',
    innerColor: '#DEC9AA',
    foldColor: '#AD906B',
    ribbonColor: '#7E5E43',
  },
  {
    id: 'sage',
    name: 'Sage Linen',
    description: 'Soft botanical matte green',
    outerColor: '#9EAE91',
    innerColor: '#BDC9B1',
    foldColor: '#7A8D6E',
    ribbonColor: '#EFECE6',
  },
  {
    id: 'blush',
    name: 'Blush Parchment',
    description: 'Delicate rose-tinted tissue wrap',
    outerColor: '#E6C7C2',
    innerColor: '#F2DDD9',
    foldColor: '#CDA59E',
    ribbonColor: '#9E3B42',
  },
  {
    id: 'charcoal',
    name: 'Charcoal Silk',
    description: 'Editorial matte slate paper',
    outerColor: '#3C3A38',
    innerColor: '#585451',
    foldColor: '#262423',
    ribbonColor: '#D9C5A7',
  },
];

export const NOTE_PROMPTS = [
  'Thinking of you today and wishing you a calm, bright week ahead.',
  'Happy birthday to someone who makes every room warmer just by being in it.',
  'Thank you for always showing up with kindness. These are for you.',
  'No special occasion—just wanted to send a little beauty to your day.',
];
