const arIntFormat = new Intl.NumberFormat('ar-EG');
const arDecimalFormat = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 1 });
const arTwoDecimalsFormat = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 2 });

export function formatArNumber(value: number): string {
  return arIntFormat.format(value);
}

export function formatArDecimal(value: number, maxFractionDigits: 1 | 2 = 1): string {
  return maxFractionDigits === 2 ? arTwoDecimalsFormat.format(value) : arDecimalFormat.format(value);
}

export function formatArPercent(value: number): string {
  return `${arIntFormat.format(value)}٪`;
}

export function formatArDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  return new Date(year, month - 1, day).toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatArDateTime(isoString: string): string {
  const time = Date.parse(isoString);
  if (!Number.isFinite(time)) return isoString;
  return new Date(time).toLocaleString('ar-EG');
}

export function formatCoords(coords: readonly [number, number], digits = 5): string {
  return `${coords[0].toFixed(digits)}, ${coords[1].toFixed(digits)}`;
}

export function formatPhotoSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${arDecimalFormat.format(bytes / (1024 * 1024))} ميجابايت`;
  }
  return `${arIntFormat.format(Math.max(1, Math.round(bytes / 1024)))} كيلوبايت`;
}

export function isValidEntryDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function todayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function normalizeArabicText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}
