'use client';

import { useState } from 'react';
import { ComboInput } from '@/components/ui/combo-input';
import { Modal } from '@/components/ui/modal';
import { COMMON_UNITS, DURATION_UNITS, FREQUENCIES, formatSig } from '@/lib/sig';
import type { PrescriptionItem } from '@/types';

/** Quantity and directions for one medication. Mount it only while open. */
export function ItemModal({
  item,
  isNew,
  units,
  onSave,
  onClose,
}: {
  item: PrescriptionItem;
  isNew: boolean;
  /** Every unit used in the medicine list, for the Sig unit. */
  units: string[];
  onSave: (item: PrescriptionItem) => void;
  onClose: () => void;
}) {
  const [f, setF] = useState({
    description: item.description,
    brand: item.brand ?? '',
    quantity: String(item.quantity),
    unit: item.unit ?? '',
    sigQty: item.sigQty ? String(item.sigQty) : '',
    sigUnit: item.sigUnit ?? '',
    sigTimes: item.sigTimes ? String(item.sigTimes) : '',
    sigFrequency: item.sigFrequency ?? '',
    sigDuration: item.sigDuration ? String(item.sigDuration) : '',
    sigDurationUnit: item.sigDurationUnit ?? '',
    sigIndication: item.sigIndication ?? '',
    sigTimeOfDay: item.sigTimeOfDay ?? '',
  });
  const set = (key: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF((s) => ({ ...s, [key]: e.target.value }));

  const result: PrescriptionItem = {
    ...item,
    description: f.description.trim(),
    brand: f.brand.trim() || null,
    quantity: Number(f.quantity) || 0,
    unit: f.unit.trim() || null,
    sigQty: Number(f.sigQty) || 0,
    sigUnit: f.sigUnit.trim() || null,
    sigTimes: Number(f.sigTimes) || 0,
    sigFrequency: f.sigFrequency.trim() || null,
    sigDuration: Number(f.sigDuration) || 0,
    sigDurationUnit: f.sigDurationUnit || null,
    sigIndication: f.sigIndication.trim() || null,
    sigTimeOfDay: f.sigTimeOfDay.trim() || null,
  };
  const sig = formatSig(result);

  const missing =
    result.sigFrequency && !result.sigTimes
      ? `“${result.sigFrequency}” will not print until you enter how many times.`
      : result.sigTimes && !result.sigFrequency
        ? 'Choose how often (daily, weekly…).'
        : result.sigDuration && !result.sigDurationUnit
          ? 'Choose days, weeks or months.'
          : result.sigDurationUnit && !result.sigDuration
            ? `“${result.sigDurationUnit}” will not print until you enter how long.`
            : null;

  const unitChoices = [...new Set([item.unit, item.bigUnit, ...COMMON_UNITS].filter((u): u is string => !!u && u !== 'None'))];
  const sigUnitChoices = [...new Set([...COMMON_UNITS, ...units])].sort((a, b) => a.localeCompare(b));

  return (
    <Modal open onClose={onClose} title={isNew ? 'Add medication' : 'Edit medication'} width="max-w-2xl">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          onSave(result);
        }}
      >
        <div>
          <label className="label" htmlFor="i-desc">Medication</label>
          <textarea id="i-desc" className="input" rows={2} value={f.description} onChange={set('description')} required maxLength={500} />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="col-span-2">
            <label className="label" htmlFor="i-brand">Brand (optional)</label>
            <input id="i-brand" className="input" value={f.brand} onChange={set('brand')} maxLength={100} />
          </div>
          <div>
            <label className="label" htmlFor="i-qty">Quantity</label>
            <input id="i-qty" className="input" type="number" min={0} max={99999} step={1} value={f.quantity} onChange={set('quantity')} required autoFocus onFocus={(e) => e.target.select()} />
          </div>
          <div>
            <label className="label" htmlFor="i-unit">Unit</label>
            <ComboInput id="i-unit" value={f.unit} onChange={(unit) => setF((s) => ({ ...s, unit }))} options={unitChoices} maxLength={50} />
          </div>
        </div>

        <fieldset className="rounded-lg border border-line p-4">
          <legend className="px-1 text-sm font-semibold">Sig</legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="label" htmlFor="i-sigqty">Dose</label>
              <input id="i-sigqty" className="input" type="number" min={0} max={99999} step="any" value={f.sigQty} onChange={set('sigQty')} />
            </div>
            <div>
              <label className="label" htmlFor="i-sigunit">Dose unit</label>
              <ComboInput id="i-sigunit" value={f.sigUnit} onChange={(sigUnit) => setF((s) => ({ ...s, sigUnit }))} options={sigUnitChoices} maxLength={50} />
            </div>
            <div>
              <label className="label" htmlFor="i-times">Times (X)</label>
              <input id="i-times" className="input" type="number" min={0} max={99} step="any" value={f.sigTimes} onChange={set('sigTimes')} />
            </div>
            <div>
              <label className="label" htmlFor="i-freq">How often</label>
              <ComboInput id="i-freq" value={f.sigFrequency} onChange={(sigFrequency) => setF((s) => ({ ...s, sigFrequency }))} options={FREQUENCIES} maxLength={50} />
            </div>
            <div>
              <label className="label" htmlFor="i-dur">For</label>
              <input id="i-dur" className="input" type="number" min={0} max={999} step="any" value={f.sigDuration} onChange={set('sigDuration')} />
            </div>
            <div>
              <label className="label" htmlFor="i-durunit">Days / weeks</label>
              <select id="i-durunit" className="input" value={f.sigDurationUnit} onChange={set('sigDurationUnit')}>
                <option value="">—</option>
                {[...new Set([...DURATION_UNITS, ...(f.sigDurationUnit ? [f.sigDurationUnit] : [])])].map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label" htmlFor="i-time">Time</label>
              <input id="i-time" className="input" value={f.sigTimeOfDay} onChange={set('sigTimeOfDay')} maxLength={200} placeholder="e.g. 7am - 7pm" />
            </div>
            <div className="col-span-2 sm:col-span-4">
              <label className="label" htmlFor="i-ind">Indication/s</label>
              <input id="i-ind" className="input" value={f.sigIndication} onChange={set('sigIndication')} maxLength={200} placeholder="e.g. for fever, after meals" />
            </div>
          </div>
        </fieldset>

        <div className="rounded-lg bg-brand-50 px-4 py-3 text-sm" aria-live="polite">
          <span className="font-semibold">Will print: </span>
          <span className="italic">Sig: {sig || '—'}</span>
          {missing && <p className="mt-1 text-warn-700">{missing}</p>}
        </div>

        <div className="flex justify-end gap-2">
          <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-accent">{isNew ? 'Add' : 'Update'}</button>
        </div>
      </form>
    </Modal>
  );
}
