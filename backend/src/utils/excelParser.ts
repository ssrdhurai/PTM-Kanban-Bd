import * as XLSX from 'xlsx';

export interface ParsedInstitution {
  instName: string;
  instType: 'SCHOOL' | 'COLLEGE';
  anoCtName: string;
}

export interface ExcelParseResult {
  institutions: ParsedInstitution[];
  schoolsCount: number;
  collegesCount: number;
  skippedCount: number;
}

function normalizeHeader(h: string): string {
  return h.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function findColumnKey(keys: string[], candidates: string[]): string | undefined {
  for (const key of keys) {
    const norm = normalizeHeader(key);
    if (candidates.some((c) => norm === c || norm.includes(c))) {
      return key;
    }
  }
  return undefined;
}

function normalizeInstType(raw: string): 'SCHOOL' | 'COLLEGE' | null {
  const val = raw.trim().toLowerCase();
  if (!val) return null;
  if (val.includes('college') || val === 'jr college' || val === 'degree') {
    return 'COLLEGE';
  }
  if (val.includes('school') || val === 'hs' || val === 'zphs') {
    return 'SCHOOL';
  }
  return null;
}

/**
 * Parses an Excel buffer or file path containing 10T Battalion institution records.
 */
export function parseInstitutionsWorkbook(workbook: XLSX.WorkBook): ExcelParseResult {
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('Workbook contains no sheets.');
  }

  const worksheet = workbook.Sheets[firstSheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });

  if (rawRows.length === 0) {
    throw new Error('Spreadsheet is empty.');
  }

  const sampleKeys = Object.keys(rawRows[0]);
  const nameKey = findColumnKey(sampleKeys, ['instname', 'institutionname', 'nameofinstitution', 'institution']);
  const typeKey = findColumnKey(sampleKeys, ['schoolcollege', 'insttype', 'type', 'category']);
  const anoKey = findColumnKey(sampleKeys, ['anoctoname', 'anoct', 'nameofanoct', 'ano', 'cto']);

  if (!nameKey || !typeKey || !anoKey) {
    throw new Error(
      `Missing required columns. Found: [${sampleKeys.join(', ')}]. Expected Institution Name, Type (School/College), and ANO/CT Name.`
    );
  }

  const seen = new Map<string, ParsedInstitution>();
  let skippedCount = 0;

  for (const row of rawRows) {
    const instName = String(row[nameKey] ?? '').trim();
    const rawType = String(row[typeKey] ?? '').trim();
    const anoCtName = String(row[anoKey] ?? '').trim() || 'TBA';
    const instType = normalizeInstType(rawType);

    if (!instName || !instType) {
      skippedCount++;
      continue;
    }

    seen.set(instName, { instName, instType, anoCtName });
  }

  const institutions = Array.from(seen.values());
  const schoolsCount = institutions.filter((i) => i.instType === 'SCHOOL').length;
  const collegesCount = institutions.filter((i) => i.instType === 'COLLEGE').length;

  return {
    institutions,
    schoolsCount,
    collegesCount,
    skippedCount,
  };
}
