import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express from 'express';

type FlowerId =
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

type GreeneryId = 'classic' | 'eucalyptus' | 'fern' | 'olive';
type WrapId = 'kraft' | 'blush' | 'sage' | 'charcoal';

interface BouquetStem {
  uid: string;
  flowerId: FlowerId;
}

interface BouquetNote {
  recipientName: string;
  message: string;
  senderName: string;
  isAnonymous: boolean;
}

interface DeliverySchedule {
  mode: 'now' | 'scheduled';
  scheduledDate: string;
  scheduledTime: string;
  recipientEmail: string;
  timezone: string;
}

interface BouquetGift {
  id: string;
  stems: BouquetStem[];
  greenery: GreeneryId;
  wrap: WrapId;
  shuffleSeed: number;
  arrangementStyle: 'classic-dome' | 'wild-garden' | 'cascade';
  note: BouquetNote;
  delivery: DeliverySchedule;
  scheduledAtIso: string;
  createdAtIso: string;
}

const VALID_FLOWERS = new Set<string>([
  'rose',
  'peony',
  'sunflower',
  'tulip',
  'daisy',
  'ranunculus',
  'dahlia',
  'hibiscus',
  'lotus',
  'orchid',
  'poppy',
  'anemone',
]);

const VALID_GREENERIES = new Set<string>(['classic', 'eucalyptus', 'fern', 'olive']);
const VALID_WRAPS = new Set<string>(['kraft', 'blush', 'sage', 'charcoal']);
const VALID_STYLES = new Set<string>(['classic-dome', 'wild-garden', 'cascade']);

const PRIMARY_DATA_FILE = path.resolve(process.cwd(), '.data', 'bouquets.json');
const FALLBACK_DATA_FILE = path.join(os.tmpdir(), 'petalpost-bouquets.json');

let memoryStore: BouquetGift[] | null = null;
let activeDataFile = PRIMARY_DATA_FILE;

function buildSeedBouquets(): BouquetGift[] {
  const now = Date.now();
  const futureDate = new Date(now + 3 * 24 * 60 * 60 * 1000);
  const yyyy = futureDate.getFullYear();
  const mm = String(futureDate.getMonth() + 1).padStart(2, '0');
  const dd = String(futureDate.getDate()).padStart(2, '0');

  return [
    {
      id: 'dec-anniversary-01',
      stems: [
        { uid: 'seed-1', flowerId: 'sunflower' },
        { uid: 'seed-2', flowerId: 'hibiscus' },
        { uid: 'seed-3', flowerId: 'dahlia' },
        { uid: 'seed-4', flowerId: 'anemone' },
        { uid: 'seed-5', flowerId: 'peony' },
        { uid: 'seed-6', flowerId: 'ranunculus' },
        { uid: 'seed-7', flowerId: 'rose' },
      ],
      greenery: 'classic',
      wrap: 'sage',
      shuffleSeed: 1042,
      arrangementStyle: 'classic-dome',
      note: {
        recipientName: 'Elena',
        message:
          'Happy birthday to the person who makes every ordinary morning feel brighter. Saving these blooms for your special day.',
        senderName: 'Daniel',
        isAnonymous: false,
      },
      delivery: {
        mode: 'scheduled',
        scheduledDate: `${yyyy}-${mm}-${dd}`,
        scheduledTime: '09:00',
        recipientEmail: 'elena@example.com',
        timezone: 'Local Time',
      },
      scheduledAtIso: futureDate.toISOString(),
      createdAtIso: new Date(now - 3600_000).toISOString(),
    },
    {
      id: 'autumn-thanks-02',
      stems: [
        { uid: 'seed-b1', flowerId: 'peony' },
        { uid: 'seed-b2', flowerId: 'tulip' },
        { uid: 'seed-b3', flowerId: 'daisy' },
        { uid: 'seed-b4', flowerId: 'lotus' },
        { uid: 'seed-b5', flowerId: 'orchid' },
        { uid: 'seed-b6', flowerId: 'anemone' },
      ],
      greenery: 'eucalyptus',
      wrap: 'kraft',
      shuffleSeed: 2088,
      arrangementStyle: 'wild-garden',
      note: {
        recipientName: 'Clara',
        message:
          'Thank you for hosting such a lovely dinner last weekend. Here is a little bunch of your favorite stems.',
        senderName: 'Sam',
        isAnonymous: false,
      },
      delivery: {
        mode: 'now',
        scheduledDate: '',
        scheduledTime: '',
        recipientEmail: '',
        timezone: 'Local Time',
      },
      scheduledAtIso: new Date(now - 7200_000).toISOString(),
      createdAtIso: new Date(now - 7200_000).toISOString(),
    },
  ];
}

function tryWriteFile(filePath: string, data: BouquetGift[]): boolean {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch {
    return false;
  }
}

function loadBouquets(): BouquetGift[] {
  if (memoryStore) return memoryStore;

  for (const candidate of [PRIMARY_DATA_FILE, FALLBACK_DATA_FILE]) {
    try {
      if (fs.existsSync(candidate)) {
        const raw = fs.readFileSync(candidate, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          activeDataFile = candidate;
          memoryStore = parsed as BouquetGift[];
          return memoryStore;
        }
      }
    } catch {
      // Fall through to next candidate or seed store
    }
  }

  const seeded = buildSeedBouquets();
  if (tryWriteFile(PRIMARY_DATA_FILE, seeded)) {
    activeDataFile = PRIMARY_DATA_FILE;
  } else if (tryWriteFile(FALLBACK_DATA_FILE, seeded)) {
    activeDataFile = FALLBACK_DATA_FILE;
  }
  memoryStore = seeded;
  return memoryStore;
}

function saveBouquets(list: BouquetGift[]): void {
  memoryStore = list;
  if (!tryWriteFile(activeDataFile, list)) {
    if (activeDataFile !== FALLBACK_DATA_FILE && tryWriteFile(FALLBACK_DATA_FILE, list)) {
      activeDataFile = FALLBACK_DATA_FILE;
    }
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/bouquets', (_req, res) => {
    const bouquets = [...loadBouquets()].sort(
      (a, b) => new Date(b.createdAtIso).getTime() - new Date(a.createdAtIso).getTime()
    );
    res.json({ bouquets });
  });

  app.get('/api/bouquets/:id', (req, res) => {
    const bouquets = loadBouquets();
    const found = bouquets.find((b) => b.id === req.params.id);
    if (!found) {
      res.status(404).json({ error: 'Bouquet gift not found.' });
      return;
    }
    res.json({ bouquet: found });
  });

  app.post('/api/bouquets', (req, res) => {
    const body = req.body ?? {};
    const rawStems: unknown[] = Array.isArray(body.stems) ? body.stems : [];
    const stems: BouquetStem[] = rawStems
      .filter(
        (s: unknown): s is { uid?: string; flowerId: string } =>
          typeof s === 'object' &&
          s !== null &&
          typeof (s as { flowerId?: unknown }).flowerId === 'string' &&
          VALID_FLOWERS.has((s as { flowerId: string }).flowerId)
      )
      .map((s: { uid?: string; flowerId: string }, idx: number) => ({
        uid: typeof s.uid === 'string' && s.uid.trim() ? s.uid.slice(0, 64) : `stem-${idx}`,
        flowerId: s.flowerId as FlowerId,
      }));

    if (stems.length < 6 || stems.length > 10) {
      res.status(400).json({ error: 'A bouquet must contain between 6 and 10 valid flowers.' });
      return;
    }
    if (!body.note?.recipientName?.trim() || !body.note?.message?.trim()) {
      res.status(400).json({ error: 'Recipient name and note message are required.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const mode: 'now' | 'scheduled' = body.delivery?.mode === 'scheduled' ? 'scheduled' : 'now';
    const scheduledAtIso =
      mode === 'scheduled' &&
      typeof body.scheduledAtIso === 'string' &&
      !Number.isNaN(new Date(body.scheduledAtIso).getTime())
        ? body.scheduledAtIso
        : nowIso;

    const greenery: GreeneryId = VALID_GREENERIES.has(body.greenery) ? body.greenery : 'classic';
    const wrap: WrapId = VALID_WRAPS.has(body.wrap) ? body.wrap : 'kraft';
    const arrangementStyle: BouquetGift['arrangementStyle'] = VALID_STYLES.has(
      body.arrangementStyle
    )
      ? body.arrangementStyle
      : 'classic-dome';

    const newBouquet: BouquetGift = {
      id: `pp-${crypto.randomBytes(4).toString('hex')}`,
      stems,
      greenery,
      wrap,
      shuffleSeed:
        typeof body.shuffleSeed === 'number' && Number.isFinite(body.shuffleSeed)
          ? Math.floor(body.shuffleSeed)
          : 1,
      arrangementStyle,
      note: {
        recipientName: String(body.note.recipientName).trim().slice(0, 60),
        message: String(body.note.message).trim().slice(0, 280),
        senderName: body.note.isAnonymous
          ? ''
          : String(body.note.senderName ?? '').trim().slice(0, 60),
        isAnonymous: Boolean(body.note.isAnonymous),
      },
      delivery: {
        mode,
        scheduledDate: String(body.delivery?.scheduledDate ?? '').slice(0, 20),
        scheduledTime: String(body.delivery?.scheduledTime ?? '').slice(0, 10),
        recipientEmail: String(body.delivery?.recipientEmail ?? '').trim().slice(0, 120),
        timezone: String(body.delivery?.timezone ?? 'Local Time').slice(0, 64),
      },
      scheduledAtIso,
      createdAtIso: nowIso,
    };

    const existing = loadBouquets();
    saveBouquets([newBouquet, ...existing]);
    res.status(201).json({ bouquet: newBouquet });
  });

  app.patch('/api/bouquets/:id/schedule', (req, res) => {
    const bouquets = [...loadBouquets()];
    const idx = bouquets.findIndex((b) => b.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Bouquet gift not found.' });
      return;
    }
    const { scheduledDate, scheduledTime, scheduledAtIso, mode } = req.body ?? {};
    const targetIso =
      mode === 'now'
        ? new Date().toISOString()
        : typeof scheduledAtIso === 'string' && !Number.isNaN(new Date(scheduledAtIso).getTime())
          ? scheduledAtIso
          : null;

    if (!targetIso) {
      res.status(400).json({ error: 'Valid delivery date and time required.' });
      return;
    }

    const updated: BouquetGift = {
      ...bouquets[idx],
      delivery: {
        ...bouquets[idx].delivery,
        mode: mode === 'now' ? 'now' : 'scheduled',
        scheduledDate: mode === 'now' ? '' : String(scheduledDate ?? '').slice(0, 20),
        scheduledTime: mode === 'now' ? '' : String(scheduledTime ?? '').slice(0, 10),
      },
      scheduledAtIso: targetIso,
    };
    bouquets[idx] = updated;
    saveBouquets(bouquets);
    res.json({ bouquet: updated });
  });

  app.delete('/api/bouquets/:id', (req, res) => {
    const bouquets = loadBouquets();
    const next = bouquets.filter((b) => b.id !== req.params.id);
    if (next.length === bouquets.length) {
      res.status(404).json({ error: 'Bouquet gift not found.' });
      return;
    }
    saveBouquets(next);
    res.json({ deleted: true });
  });

  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath, { maxAge: '1h' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PetalPost server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PetalPost server:', err);
  process.exit(1);
});
