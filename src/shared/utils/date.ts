const SPANISH_MONTHS: Record<string, string> = {
  ene: '01',
  feb: '02',
  mar: '03',
  abr: '04',
  may: '05',
  jun: '06',
  jul: '07',
  ago: '08',
  sep: '09',
  oct: '10',
  nov: '11',
  dic: '12',
};

/** Normaliza una fecha ISO (YYYY-MM-DD) o corta española ('12 Dic. 25') a YYYY-MM-DD. */
export function normalizeToIsoDate(rawDate: string): string {
  const trimmed = rawDate.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;

  const match = trimmed.match(/^(\d{1,2})\s+([A-Za-z]{3})\.?\s+(\d{2,4})$/i);
  if (match) {
    const day = match[1].padStart(2, '0');
    const month = SPANISH_MONTHS[match[2].toLowerCase()] ?? '01';
    const year = match[3].length === 2 ? `20${match[3]}` : match[3];
    return `${year}-${month}-${day}`;
  }

  return trimmed;
}

/** Calcula la fecha de vencimiento sumando exactamente 1 año calendario (YYYY-MM-DD). */
export function addOneCalendarYear(isoDate: string): string {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate;
  const year = Number(match[1]) + 1;
  const month = match[2];
  const day = match[3];
  if (month === '02' && day === '29') {
    const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    return `${year}-02-${isLeap ? '29' : '28'}`;
  }
  return `${year}-${month}-${day}`;
}
