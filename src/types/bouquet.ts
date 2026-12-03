export type FlowerId =
  | 'rose'
  | 'peony'
  | 'sunflower'
  | 'tulip'
  | 'daisy'
  | 'ranunculus'
  | 'dahlia'
  | 'hibiscus'
  | 'lotus'
  | 'orchid'
  | 'poppy'
  | 'anemone';

export type GreeneryId = 'classic' | 'eucalyptus' | 'fern' | 'olive';

export type WrapId = 'kraft' | 'blush' | 'sage' | 'charcoal';

export type DeliveryMode = 'now' | 'scheduled';

export type BuilderStep = 'flowers' | 'arrange' | 'note' | 'schedule' | 'confirmed';

export interface FlowerDefinition {
  id: FlowerId;
  name: string;
  meaning: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  scale: number;
}

export interface GreeneryDefinition {
  id: GreeneryId;
  name: string;
  description: string;
  leafColor: string;
  accentColor: string;
}

export interface WrapDefinition {
  id: WrapId;
  name: string;
  description: string;
  outerColor: string;
  innerColor: string;
  foldColor: string;
  ribbonColor: string;
}

export interface BouquetStem {
  uid: string;
  flowerId: FlowerId;
}

export interface PlacedFlower {
  uid: string;
  flowerId: FlowerId;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  zIndex: number;
}

export interface BouquetNote {
  recipientName: string;
  message: string;
  senderName: string;
  isAnonymous: boolean;
}

export interface DeliverySchedule {
  mode: DeliveryMode;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // HH:mm
  recipientEmail: string;
  timezone: string;
}

export interface BouquetGift {
  id: string;
  stems: BouquetStem[];
  greenery: GreeneryId;
  wrap: WrapId;
  shuffleSeed: number;
  arrangementStyle: 'classic-dome' | 'wild-garden' | 'cascade';
  note: BouquetNote;
  delivery: DeliverySchedule;
  scheduledAtIso: string; // ISO string for when gift unlocks/delivers
  createdAtIso: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export interface CountdownParts {
  isUnlocked: boolean;
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}
