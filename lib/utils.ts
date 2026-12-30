import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat('en-PH').format(value);
}

/** Timestamp -> "Dec 30, 2026, 9:15 AM" in Philippine time. */
export function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Manila',
  }).format(new Date(value));
}

/** Calendar day from the API ('2026-12-30T00:00:00.000Z') -> 'YYYY-MM-DD', for date inputs. */
export function dayOf(value: string | null | undefined) {
  return value ? value.slice(0, 10) : '';
}

/** Calendar day -> "Dec 30, 2026". Never shifts with the time zone. */
export function formatDay(value: string | null | undefined) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-PH', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${dayOf(value)}T00:00:00Z`),
  );
}

/** 'YYYY-MM-DD' at the clinic (Asia/Manila). */
export function shopToday(offsetDays = 0) {
  return new Date(Date.now() + 8 * 3600_000 + offsetDays * 86400_000).toISOString().slice(0, 10);
}

/** Completed years between birthdate and a day (today by default). Null without a birthdate. */
export function ageOn(birthdate: string | null | undefined, on: string = shopToday()): number | null {
  const born = dayOf(birthdate);
  if (!born || on < born) return null;
  const years = Number(on.slice(0, 4)) - Number(born.slice(0, 4));
  return on.slice(5) < born.slice(5) ? years - 1 : years;
}

/** "Dela Cruz, Ana", as written on prescriptions. */
export function patientName(p: { lastName: string; firstName: string }) {
  return `${p.lastName}, ${p.firstName}`;
}
