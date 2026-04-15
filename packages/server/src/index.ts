import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { appendLead, type Lead } from './leads.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT ?? 3001);
const app = express();

app.use(cors());
app.use(express.json({ limit: '64kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/leads', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { lead, errors } = parseLead(req.body);
    if (errors.length > 0) {
      res.status(400).json({ error: errors.join(' ') });
      return;
    }

    const saved = await appendLead(lead);
    res.status(201).json({ ok: true, id: saved.id });
  } catch (err) {
    next(err);
  }
});

// Serve the built client in production (single-origin deployment).
const clientDist = path.resolve(__dirname, '../../client/dist');
app.use(express.static(clientDist));
app.get(/^\/(?!api\/).*/, (_req, res, next) => {
  res.sendFile(path.join(clientDist, 'index.html'), (err) => {
    if (err) next();
  });
});

app.use(
  (err: unknown, _req: Request, res: Response, _next: NextFunction): void => {
    console.error('[server] error:', err);
    res.status(500).json({ error: 'Internal server error' });
  },
);

app.listen(PORT, () => {
  console.log(`[server] Bigfoot audit server listening on :${PORT}`);
});

// ---------- validation ----------

const STATES = new Set(['GA', 'SC']);
const TICKET_STATUSES = new Set(['yes', 'no', 'unsure']);

function parseLead(body: unknown): { lead: Lead; errors: string[] } {
  const errors: string[] = [];
  const b = (body ?? {}) as Record<string, unknown>;

  const str = (key: string, max = 500) => {
    const v = typeof b[key] === 'string' ? (b[key] as string).trim() : '';
    return v.slice(0, max);
  };

  const businessName = str('businessName', 200);
  const contactName = str('contactName', 120);
  const phone = str('phone', 40);
  const email = str('email', 200);
  const streetAddress = str('streetAddress', 200);
  const city = str('city', 100);
  const stateRaw = str('state', 2).toUpperCase();
  const zip = str('zip', 10);
  const tvCount = str('tvCount', 10);
  const hasSundayTicket = str('hasSundayTicket', 10).toLowerCase();
  const preferredTime = str('preferredTime', 200);
  const notes = str('notes', 2000);

  if (!businessName) errors.push('Business name is required.');
  if (!contactName) errors.push('Contact name is required.');

  const phoneDigits = phone.replace(/\D/g, '');
  if (phoneDigits.length < 10) errors.push('Valid phone is required.');

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.push('Valid email is required.');

  if (!streetAddress) errors.push('Street address is required.');
  if (!city) errors.push('City is required.');
  if (!STATES.has(stateRaw)) errors.push('State must be GA or SC.');

  if (tvCount && !/^\d{1,4}$/.test(tvCount))
    errors.push('TV count must be a whole number.');

  const ticket = TICKET_STATUSES.has(hasSundayTicket)
    ? (hasSundayTicket as Lead['hasSundayTicket'])
    : 'unsure';

  const lead: Lead = {
    businessName,
    contactName,
    phone,
    email,
    streetAddress,
    city,
    state: (stateRaw as Lead['state']) || 'GA',
    zip,
    tvCount,
    hasSundayTicket: ticket,
    preferredTime,
    notes,
  };

  return { lead, errors };
}
