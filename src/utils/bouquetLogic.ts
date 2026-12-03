import { FLOWER_MAP, MAX_FLOWERS, MAX_NOTE_LENGTH, MIN_FLOWERS } from '../data/catalog';
import type {
  BouquetNote,
  BouquetStem,
  CountdownParts,
  DeliverySchedule,
  FlowerId,
  PlacedFlower,
  ValidationResult,
} from '../types/bouquet';

export function canAddFlower(stems: BouquetStem[]): boolean {
  return stems.length < MAX_FLOWERS;
}

export function canProceedFromFlowers(stems: BouquetStem[]): boolean {
  return stems.length >= MIN_FLOWERS && stems.length <= MAX_FLOWERS;
}

export function flowersRemainingToMin(stems: BouquetStem[]): number {
  return Math.max(0, MIN_FLOWERS - stems.length);
}

export function addFlowerStem(stems: BouquetStem[], flowerId: FlowerId, uid: string): BouquetStem[] {
  if (!canAddFlower(stems)) return stems;
  return [...stems, { uid, flowerId }];
}

export function removeFlowerStemByUid(stems: BouquetStem[], uid: string): BouquetStem[] {
  return stems.filter((s) => s.uid !== uid);
}

export function removeLastFlowerOfType(stems: BouquetStem[], flowerId: FlowerId): BouquetStem[] {
  for (let i = stems.length - 1; i >= 0; i--) {
    if (stems[i].flowerId === flowerId) {
      return [...stems.slice(0, i), ...stems.slice(i + 1)];
    }
  }
  return stems;
}

export function countFlowersByType(stems: BouquetStem[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const stem of stems) {
    counts[stem.flowerId] = (counts[stem.flowerId] ?? 0) + 1;
  }
  return counts;
}

// Deterministic Mulberry32 PRNG so shuffled bouquets render identically for sender & recipient
export function createSeededRng(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pre-balanced floristry anchor slots inside a 420x500 real wrapped bouquet canvas
// Tightly nested in the upper paper pocket so blooms overlap lushly like a hand-tied florist bouquet
const DOME_SLOTS: Array<{ x: number; y: number; rot: number; scale: number; z: number }> = [
  { x: 164, y: 152, rot: -14, scale: 0.96, z: 18 },
  { x: 256, y: 154, rot: 14, scale: 0.96, z: 19 },
  { x: 210, y: 136, rot: -3, scale: 1.02, z: 20 },
  { x: 130, y: 196, rot: -22, scale: 0.98, z: 23 },
  { x: 290, y: 196, rot: 22, scale: 0.98, z: 24 },
  { x: 210, y: 188, rot: 4, scale: 1.12, z: 28 },
  { x: 162, y: 228, rot: -12, scale: 1.06, z: 31 },
  { x: 258, y: 228, rot: 12, scale: 1.06, z: 32 },
  { x: 210, y: 246, rot: -4, scale: 1.08, z: 36 },
  { x: 244, y: 174, rot: 9, scale: 0.94, z: 25 },
];

const WILD_SLOTS: Array<{ x: number; y: number; rot: number; scale: number; z: number }> = [
  { x: 148, y: 138, rot: -20, scale: 0.94, z: 18 },
  { x: 270, y: 146, rot: 18, scale: 0.96, z: 19 },
  { x: 206, y: 120, rot: 5, scale: 1.0, z: 20 },
  { x: 118, y: 192, rot: -28, scale: 0.98, z: 23 },
  { x: 300, y: 188, rot: 26, scale: 0.96, z: 24 },
  { x: 188, y: 182, rot: -8, scale: 1.12, z: 28 },
  { x: 248, y: 202, rot: 12, scale: 1.06, z: 30 },
  { x: 152, y: 232, rot: -16, scale: 1.02, z: 33 },
  { x: 218, y: 246, rot: 6, scale: 1.04, z: 36 },
  { x: 278, y: 228, rot: 20, scale: 0.92, z: 31 },
];

const CASCADE_SLOTS: Array<{ x: number; y: number; rot: number; scale: number; z: number }> = [
  { x: 180, y: 130, rot: -10, scale: 0.94, z: 18 },
  { x: 240, y: 132, rot: 10, scale: 0.94, z: 19 },
  { x: 144, y: 172, rot: -18, scale: 0.98, z: 22 },
  { x: 276, y: 174, rot: 18, scale: 0.98, z: 23 },
  { x: 210, y: 172, rot: 0, scale: 1.1, z: 28 },
  { x: 172, y: 212, rot: -12, scale: 1.04, z: 31 },
  { x: 248, y: 212, rot: 12, scale: 1.04, z: 32 },
  { x: 210, y: 238, rot: -4, scale: 1.06, z: 36 },
  { x: 184, y: 266, rot: -10, scale: 0.94, z: 38 },
  { x: 236, y: 264, rot: 10, scale: 0.94, z: 39 },
];

export function computeBouquetLayout(
  stems: BouquetStem[],
  shuffleSeed: number,
  arrangementStyle: 'classic-dome' | 'wild-garden' | 'cascade' = 'classic-dome'
): PlacedFlower[] {
  if (stems.length === 0) return [];

  const rng = createSeededRng(shuffleSeed);
  const baseSlots =
    arrangementStyle === 'wild-garden'
      ? WILD_SLOTS
      : arrangementStyle === 'cascade'
        ? CASCADE_SLOTS
        : DOME_SLOTS;

  // Pick a balanced subset of slots for the current stem count, then deterministically permute flower assignment
  const activeSlots = baseSlots.slice(0, stems.length);
  const shuffledStems = [...stems];
  for (let i = shuffledStems.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffledStems[i], shuffledStems[j]] = [shuffledStems[j], shuffledStems[i]];
  }

  return shuffledStems.map((stem, index) => {
    const slot = activeSlots[index] ?? baseSlots[index % baseSlots.length];
    const flowerDef = FLOWER_MAP[stem.flowerId];
    const jitterX = (rng() - 0.5) * 14;
    const jitterY = (rng() - 0.5) * 10;
    const jitterRot = (rng() - 0.5) * 18;
    return {
      uid: stem.uid,
      flowerId: stem.flowerId,
      x: Math.round((slot.x + jitterX) * 10) / 10,
      y: Math.round((slot.y + jitterY) * 10) / 10,
      rotation: Math.round((slot.rot + jitterRot) * 10) / 10,
      scale: Math.round(slot.scale * (flowerDef?.scale ?? 1) * 100) / 100,
      zIndex: slot.z,
    };
  });
}

export function validateNote(note: BouquetNote): ValidationResult {
  const errors: Record<string, string> = {};

  if (!note.recipientName.trim()) {
    errors.recipientName = 'Please enter who this bouquet is for.';
  } else if (note.recipientName.trim().length > 60) {
    errors.recipientName = 'Recipient name must be 60 characters or fewer.';
  }

  if (!note.message.trim()) {
    errors.message = 'Please write a short note to tuck into the bouquet.';
  } else if (note.message.length > MAX_NOTE_LENGTH) {
    errors.message = `Note must be ${MAX_NOTE_LENGTH} characters or fewer.`;
  }

  if (!note.isAnonymous && !note.senderName.trim()) {
    errors.senderName = 'Add your name or choose to send anonymously.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function combineDateAndTimeToIso(dateStr: string, timeStr: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr) || !/^\d{2}:\d{2}$/.test(timeStr)) {
    return null;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = timeStr.split(':').map(Number);
  const dt = new Date(year, month - 1, day, hour, minute, 0, 0);
  if (Number.isNaN(dt.getTime())) return null;
  return dt.toISOString();
}

export function validateSchedule(
  schedule: DeliverySchedule,
  nowMs: number = Date.now()
): ValidationResult {
  const errors: Record<string, string> = {};

  if (schedule.recipientEmail.trim()) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(schedule.recipientEmail.trim())) {
      errors.recipientEmail = 'Enter a valid email address or leave blank to copy link.';
    }
  }

  if (schedule.mode === 'scheduled') {
    if (!schedule.scheduledDate) {
      errors.scheduledDate = 'Choose a delivery date.';
    }
    if (!schedule.scheduledTime) {
      errors.scheduledTime = 'Choose a delivery time.';
    }
    if (schedule.scheduledDate && schedule.scheduledTime) {
      const iso = combineDateAndTimeToIso(schedule.scheduledDate, schedule.scheduledTime);
      if (!iso) {
        errors.scheduledDate = 'Please provide a valid date and time.';
      } else {
        const targetMs = new Date(iso).getTime();
        // Require at least 1 minute in the future
        if (targetMs < nowMs + 60_000) {
          errors.scheduledTime = 'Scheduled delivery must be in the future.';
        }
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function computeCountdown(targetIso: string, nowMs: number = Date.now()): CountdownParts {
  const targetMs = new Date(targetIso).getTime();
  if (Number.isNaN(targetMs) || targetMs <= nowMs) {
    return {
      isUnlocked: true,
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }
  const totalMs = targetMs - nowMs;
  const totalSeconds = Math.floor(totalMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    isUnlocked: false,
    totalMs,
    days,
    hours,
    minutes,
    seconds,
  };
}

export function getDefaultFutureSchedule(now: Date = new Date()): {
  scheduledDate: string;
  scheduledTime: string;
} {
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const yyyy = tomorrow.getFullYear();
  const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const dd = String(tomorrow.getDate()).padStart(2, '0');
  return {
    scheduledDate: `${yyyy}-${mm}-${dd}`,
    scheduledTime: '09:00',
  };
}

export function formatDeliveryTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Scheduled';
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}
