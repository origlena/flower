import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import type { BouquetGift } from './src/types/bouquet';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'bouquets.json');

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

function loadBouquets(): BouquetGift[] {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      const seeded = buildSeedBouquets();
      fs.writeFileSync(DATA_FILE, JSON.stringify(seeded, null, 2), 'utf8');
      return seeded;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as BouquetGift[];
    }
  } catch (err) {
    console.error('Failed to read bouquets store:', err);
  }
  return buildSeedBouquets();
}

function saveBouquets(list: BouquetGift[]): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf8');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/bouquets', (_req, res) => {
    const bouquets = loadBouquets().sort(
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
    const stems = Array.isArray(body.stems) ? body.stems : [];
    if (stems.length < 6 || stems.length > 10) {
      res.status(400).json({ error: 'A bouquet must contain between 6 and 10 flowers.' });
      return;
    }
    if (!body.note?.recipientName?.trim() || !body.note?.message?.trim()) {
      res.status(400).json({ error: 'Recipient name and note message are required.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const mode = body.delivery?.mode === 'scheduled' ? 'scheduled' : 'now';
    const scheduledAtIso =
      mode === 'scheduled' && typeof body.scheduledAtIso === 'string' && !Number.isNaN(new Date(body.scheduledAtIso).getTime())
        ? body.scheduledAtIso
        : nowIso;

    const newBouquet: BouquetGift = {
      id: `pp-${crypto.randomBytes(4).toString('hex')}`,
      stems: stems.map((s: { uid?: string; flowerId: string }, idx: number) => ({
        uid: typeof s.uid === 'string' ? s.uid : `stem-${idx}`,
        flowerId: s.flowerId as BouquetGift['stems'][number]['flowerId'],
      })),
      greenery: body.greenery ?? 'classic',
      wrap: body.wrap ?? 'kraft',
      shuffleSeed: typeof body.shuffleSeed === 'number' ? body.shuffleSeed : 1,
      arrangementStyle: body.arrangementStyle ?? 'classic-dome',
      note: {
        recipientName: String(body.note.recipientName).trim().slice(0, 60),
        message: String(body.note.message).trim().slice(0, 280),
        senderName: body.note.isAnonymous ? '' : String(body.note.senderName ?? '').trim().slice(0, 60),
        isAnonymous: Boolean(body.note.isAnonymous),
      },
      delivery: {
        mode,
        scheduledDate: String(body.delivery?.scheduledDate ?? ''),
        scheduledTime: String(body.delivery?.scheduledTime ?? ''),
        recipientEmail: String(body.delivery?.recipientEmail ?? '').trim(),
        timezone: String(body.delivery?.timezone ?? 'Local Time'),
      },
      scheduledAtIso,
      createdAtIso: nowIso,
    };

    const existing = loadBouquets();
    saveBouquets([newBouquet, ...existing]);
    res.status(201).json({ bouquet: newBouquet });
  });

  app.patch('/api/bouquets/:id/schedule', (req, res) => {
    const bouquets = loadBouquets();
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
        scheduledDate: mode === 'now' ? '' : String(scheduledDate ?? ''),
        scheduledTime: mode === 'now' ? '' : String(scheduledTime ?? ''),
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

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PetalPost server listening on http://localhost:${PORT}`);
  });
}

startServer();
