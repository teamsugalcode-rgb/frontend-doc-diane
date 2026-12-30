import type { PrescriptionItem } from '@/types';

export type SigFields = Pick<
  PrescriptionItem,
  'sigQty' | 'sigUnit' | 'sigTimes' | 'sigFrequency' | 'sigDuration' | 'sigDurationUnit' | 'sigIndication' | 'sigTimeOfDay'
>;

export const FREQUENCIES = ['daily', 'daily as needed', 'weekly', 'every other day'];
export const DURATION_UNITS = ['Day/s', 'Week/s', 'Month/s', 'Year/s'];
export const COMMON_UNITS = ['Pcs', 'Tablet', 'Cap', 'Bot'];

/**
 * Same wording as the desktop app: "1 Tablet 3X daily for 7 Day/s for pain (after meals)".
 * Frequency prints only with a "times" number, and the duration unit only with a duration.
 */
export function formatSig(s: SigFields) {
  return [
    s.sigQty > 0 ? s.sigQty : '',
    s.sigUnit,
    s.sigTimes > 0 ? `${s.sigTimes}X ${s.sigFrequency ?? ''}`.trim() : '',
    s.sigDuration > 0 ? `for ${s.sigDuration} ${s.sigDurationUnit ?? ''}`.trim() : '',
    s.sigIndication,
    s.sigTimeOfDay ? `(${s.sigTimeOfDay})` : '',
  ]
    .filter(Boolean)
    .join(' ');
}
