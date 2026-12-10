// Momentos rules: when a moment happens, what can be saved and the order shown. Stands in for the API's moments service.

export const MAX_MOMENT_PHOTOS = 6;

/** Today counts as upcoming. Dates are ISO "AAAA-MM-DD", so they compare as text. */
export const momentWhen = (date, todayIso) => (date >= todayIso ? 'upcoming' : 'past');
export const whenLabel = (when) => (when === 'upcoming' ? 'Vai acontecer' : 'Já aconteceu');

const YOUTUBE_HOSTS = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'];

/** Only https YouTube addresses: the site shows them as a plain link and requests nothing from them. */
export function isYouTubeUrl(url) {
  const raw = String(url ?? '').trim();
  if (!/^https:\/\//i.test(raw)) return false;
  try {
    const u = new URL(raw);
    return !u.username && !u.password && YOUTUBE_HOSTS.includes(u.hostname);
  } catch {
    return false;
  }
}

const isDate = (iso) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso ?? ''))) return false;
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(iso);
};

/** [{ field, message }] in screen order; empty = can be saved. Photo descriptions are required once published. */
export function validateMoment(m) {
  const errors = [];
  const add = (field, message) => errors.push({ field, message });
  if (!isDate(m.date)) add('date', 'Informe a data do momento.');
  if (!String(m.title ?? '').trim()) add('title', 'Dê um título ao momento.');
  const video = String(m.video ?? '').trim();
  if (video && !isYouTubeUrl(video)) add('video', 'Cole um endereço do YouTube que comece com https://');
  if (m.published) {
    (m.photos ?? []).forEach((ph, i) => {
      if (!String(ph.alt ?? '').trim()) add(`photo-${i}`, `Descreva a foto ${i + 1}.`);
    });
  }
  return errors;
}

/** Upcoming first (soonest first), then past (newest first). */
export function sortMoments(list, todayIso) {
  const upcoming = list.filter((m) => momentWhen(m.date, todayIso) === 'upcoming').sort((a, b) => a.date.localeCompare(b.date));
  const past = list.filter((m) => momentWhen(m.date, todayIso) === 'past').sort((a, b) => b.date.localeCompare(a.date));
  return [...upcoming, ...past];
}

/** The three newest published moments by date, upcoming ones included. */
export const latestMoments = (list, max = 3) => list
  .filter((m) => m.published)
  .sort((a, b) => b.date.localeCompare(a.date))
  .slice(0, max);
