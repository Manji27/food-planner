/* Utilitaires de dates — semaine du lundi au dimanche. */

export const JOURS_FR = [
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
  "Dimanche",
];

function startOfWeek(d: Date): Date {
  const date = new Date(d);
  const day = (date.getDay() + 6) % 7; // 0 = lundi
  date.setDate(date.getDate() - day);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Les 7 dates ISO de la semaine contenant `ref` (lundi → dimanche). */
export function weekDates(ref: Date = new Date()): string[] {
  const monday = startOfWeek(ref);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return toIsoDate(d);
  });
}

/** Identifiant ISO de semaine, ex "2026-W27". */
export function weekId(ref: Date = new Date()): string {
  const d = new Date(
    Date.UTC(ref.getFullYear(), ref.getMonth(), ref.getDate()),
  );
  const dayNum = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - dayNum + 3);
  const firstThursday = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  const week =
    1 +
    Math.round(
      ((d.getTime() - firstThursday.getTime()) / 86400000 -
        3 +
        ((firstThursday.getUTCDay() + 6) % 7)) /
        7,
    );
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

/** Index du jour (0 = lundi) pour une date ISO, ou -1. */
export function jourIndex(isoDate: string, ref: Date = new Date()): number {
  return weekDates(ref).indexOf(isoDate);
}

export function labelJour(isoDate: string, ref: Date = new Date()): string {
  const i = jourIndex(isoDate, ref);
  return i >= 0 ? JOURS_FR[i] : isoDate;
}
