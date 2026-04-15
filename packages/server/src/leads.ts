import ExcelJS from 'exceljs';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export type Lead = {
  businessName: string;
  contactName: string;
  phone: string;
  email: string;
  streetAddress: string;
  city: string;
  state: 'GA' | 'SC';
  zip: string;
  tvCount: string;
  hasSundayTicket: 'yes' | 'no' | 'unsure';
  preferredTime: string;
  notes: string;
};

export type SavedLead = Lead & {
  id: string;
  submittedAt: string;
};

const DATA_DIR = path.resolve(__dirname, '../data');
const XLSX_PATH =
  process.env.LEADS_XLSX_PATH ?? path.join(DATA_DIR, 'leads.xlsx');
const SHEET_NAME = 'Leads';

type Column = {
  header: string;
  key: keyof SavedLead;
  width: number;
};

const COLUMNS: Column[] = [
  { header: 'Submitted At', key: 'submittedAt', width: 22 },
  { header: 'Lead ID', key: 'id', width: 38 },
  { header: 'Business Name', key: 'businessName', width: 28 },
  { header: 'Contact Name', key: 'contactName', width: 22 },
  { header: 'Phone', key: 'phone', width: 16 },
  { header: 'Email', key: 'email', width: 28 },
  { header: 'Street Address', key: 'streetAddress', width: 28 },
  { header: 'City', key: 'city', width: 18 },
  { header: 'State', key: 'state', width: 8 },
  { header: 'ZIP', key: 'zip', width: 10 },
  { header: '# of TVs', key: 'tvCount', width: 10 },
  { header: 'Sunday Ticket?', key: 'hasSundayTicket', width: 14 },
  { header: 'Preferred Time', key: 'preferredTime', width: 24 },
  { header: 'Notes', key: 'notes', width: 40 },
];

// Serialize writes so concurrent submissions don't corrupt the workbook.
let writeChain: Promise<unknown> = Promise.resolve();

export function appendLead(lead: Lead): Promise<SavedLead> {
  const next = writeChain.then(() => doAppend(lead));
  // Make sure a failed write doesn't poison the chain.
  writeChain = next.catch(() => undefined);
  return next;
}

async function doAppend(lead: Lead): Promise<SavedLead> {
  await fs.mkdir(path.dirname(XLSX_PATH), { recursive: true });

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Bigfoot Technologies';
  workbook.created = new Date();

  let sheet: ExcelJS.Worksheet;
  const exists = await fileExists(XLSX_PATH);
  if (exists) {
    await workbook.xlsx.readFile(XLSX_PATH);
    sheet =
      workbook.getWorksheet(SHEET_NAME) ?? createSheet(workbook);
  } else {
    sheet = createSheet(workbook);
  }

  const saved: SavedLead = {
    ...lead,
    id: randomUUID(),
    submittedAt: new Date().toISOString(),
  };

  // Add the row as an ordered array — exceljs drops column `key` metadata
  // when a workbook is re-loaded from disk, so keyed objects won't map.
  sheet.addRow(COLUMNS.map((c) => saved[c.key] ?? ''));

  await workbook.xlsx.writeFile(XLSX_PATH);
  return saved;
}

function createSheet(workbook: ExcelJS.Workbook): ExcelJS.Worksheet {
  const sheet = workbook.addWorksheet(SHEET_NAME, {
    views: [{ state: 'frozen', ySplit: 1 }],
  });
  sheet.columns = COLUMNS;
  const header = sheet.getRow(1);
  header.font = { bold: true, color: { argb: 'FF0B1220' } };
  header.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFF59E0B' },
  };
  header.alignment = { vertical: 'middle' };
  header.height = 22;
  sheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: COLUMNS.length },
  };
  return sheet;
}

async function fileExists(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}
