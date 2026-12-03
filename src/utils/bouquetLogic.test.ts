import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addFlowerStem,
  canAddFlower,
  canProceedFromFlowers,
  combineDateAndTimeToIso,
  computeBouquetLayout,
  computeCountdown,
  countFlowersByType,
  flowersRemainingToMin,
  removeFlowerStemByUid,
  removeLastFlowerOfType,
  validateNote,
  validateSchedule,
} from './bouquetLogic';
import type { BouquetStem } from '../types/bouquet';

test('flower selection enforces 6 to 10 stem bounds', () => {
  let stems: BouquetStem[] = [];
  assert.equal(canProceedFromFlowers(stems), false);
  assert.equal(flowersRemainingToMin(stems), 6);

  for (let i = 0; i < 6; i++) {
    stems = addFlowerStem(stems, 'rose', `s-${i}`);
  }
  assert.equal(stems.length, 6);
  assert.equal(canProceedFromFlowers(stems), true);
  assert.equal(flowersRemainingToMin(stems), 0);
  assert.equal(canAddFlower(stems), true);

  for (let i = 6; i < 12; i++) {
    stems = addFlowerStem(stems, 'peony', `s-${i}`);
  }
  assert.equal(stems.length, 10);
  assert.equal(canAddFlower(stems), false);

  const counts = countFlowersByType(stems);
  assert.equal(counts.rose, 6);
  assert.equal(counts.peony, 4);

  stems = removeLastFlowerOfType(stems, 'peony');
  assert.equal(stems.length, 9);
  stems = removeFlowerStemByUid(stems, 's-0');
  assert.equal(stems.length, 8);
});

test('computeBouquetLayout is deterministic per seed and changes when shuffled', () => {
  const stems: BouquetStem[] = [
    { uid: '1', flowerId: 'rose' },
    { uid: '2', flowerId: 'sunflower' },
    { uid: '3', flowerId: 'tulip' },
    { uid: '4', flowerId: 'peony' },
    { uid: '5', flowerId: 'daisy' },
    { uid: '6', flowerId: 'anemone' },
  ];

  const layoutA = computeBouquetLayout(stems, 42, 'classic-dome');
  const layoutB = computeBouquetLayout(stems, 42, 'classic-dome');
  const layoutC = computeBouquetLayout(stems, 99, 'classic-dome');

  assert.deepEqual(layoutA, layoutB);
  assert.equal(layoutA.length, 6);
  assert.notDeepEqual(layoutA, layoutC);
});

test('validateNote catches empty fields and respects anonymous mode', () => {
  const emptyRes = validateNote({
    recipientName: '',
    message: '',
    senderName: '',
    isAnonymous: false,
  });
  assert.equal(emptyRes.valid, false);
  assert.ok(emptyRes.errors.recipientName);
  assert.ok(emptyRes.errors.message);
  assert.ok(emptyRes.errors.senderName);

  const anonRes = validateNote({
    recipientName: 'Maya',
    message: 'Happy birthday!',
    senderName: '',
    isAnonymous: true,
  });
  assert.equal(anonRes.valid, true);
});

test('validateSchedule rejects past timestamps and accepts future schedules', () => {
  const nowMs = new Date('2026-12-03T10:00:00.000Z').getTime();

  const immediateRes = validateSchedule(
    {
      mode: 'now',
      scheduledDate: '',
      scheduledTime: '',
      recipientEmail: '',
      timezone: 'UTC',
    },
    nowMs
  );
  assert.equal(immediateRes.valid, true);

  const pastRes = validateSchedule(
    {
      mode: 'scheduled',
      scheduledDate: '2025-01-01',
      scheduledTime: '08:00',
      recipientEmail: 'maya@example.com',
      timezone: 'UTC',
    },
    nowMs
  );
  assert.equal(pastRes.valid, false);
  assert.ok(pastRes.errors.scheduledTime);

  const badEmailRes = validateSchedule(
    {
      mode: 'now',
      scheduledDate: '',
      scheduledTime: '',
      recipientEmail: 'not-an-email',
      timezone: 'UTC',
    },
    nowMs
  );
  assert.equal(badEmailRes.valid, false);
  assert.ok(badEmailRes.errors.recipientEmail);

  const futureRes = validateSchedule(
    {
      mode: 'scheduled',
      scheduledDate: '2027-02-14',
      scheduledTime: '09:30',
      recipientEmail: 'maya@example.com',
      timezone: 'UTC',
    },
    nowMs
  );
  assert.equal(futureRes.valid, true);
});

test('computeCountdown accurately breaks down remaining time and unlocks at target', () => {
  const targetIso = '2026-12-05T12:30:45.000Z';
  const beforeMs = new Date('2026-12-03T10:20:15.000Z').getTime();
  const parts = computeCountdown(targetIso, beforeMs);

  assert.equal(parts.isUnlocked, false);
  assert.equal(parts.days, 2);
  assert.equal(parts.hours, 2);
  assert.equal(parts.minutes, 10);
  assert.equal(parts.seconds, 30);

  const afterParts = computeCountdown(targetIso, new Date('2026-12-06T00:00:00.000Z').getTime());
  assert.equal(afterParts.isUnlocked, true);
  assert.equal(afterParts.totalMs, 0);

  assert.ok(combineDateAndTimeToIso('2026-12-25', '09:00'));
  assert.equal(combineDateAndTimeToIso('invalid', '09:00'), null);
});
