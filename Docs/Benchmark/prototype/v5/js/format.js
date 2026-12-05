// pt-BR formatting helpers. Dates are ISO "AAAA-MM-DD" read as UTC so they never shift a day.
// Target stack: CultureInfo("pt-BR") formatting in Proame.UI.

const KB = 1024;
const MB = 1024 * 1024;
const intKb = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const decMb = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const dayMonth = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const fullDate = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Bytes as pt-BR text, base 1024: 327680 → "320 KB", 1468006 → "1,4 MB"; below 1 KB → "1 KB". */
export function formatBytes(n) {
  if (n < MB) return `${intKb.format(Math.max(1, Math.round(n / KB)))} KB`;
  return `${decMb.format(n / MB)} MB`;
}

const asUtc = (iso) => new Date(`${iso}T00:00:00Z`);

/** "2026-03-14" → "14 de março". */
export function formatDayMonth(iso) {
  return dayMonth.format(asUtc(iso));
}

/** "2026-03-14" → "14 de março de 2026". */
export function formatFullDate(iso) {
  return fullDate.format(asUtc(iso));
}
