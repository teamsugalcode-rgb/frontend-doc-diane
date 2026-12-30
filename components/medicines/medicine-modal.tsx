'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Modal } from '@/components/ui/modal';
import { apiError, medicinesApi } from '@/lib/resources';
import type { Medicine, MedicineInput } from '@/types';

const FIELDS: Array<{ key: keyof MedicineInput; label: string; max: number; required?: boolean; wide?: boolean }> = [
  { key: 'itemCode', label: 'Item code', max: 50, required: true },
  { key: 'itemAbbrev', label: 'Item abbreviation', max: 100 },
  { key: 'itemDesc', label: 'Item description', max: 255, required: true, wide: true },
  { key: 'generic', label: 'Generic', max: 100 },
  { key: 'brand', label: 'Brand name', max: 100 },
  { key: 'unit', label: 'Unit', max: 50 },
  { key: 'bigUnit', label: 'Big unit', max: 50 },
];

/** Add a medicine, or edit one when `medicine` is given. Mount it only while open. */
export function MedicineModal({ medicine, onClose }: { medicine?: Medicine; onClose: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState(
    () => Object.fromEntries(FIELDS.map((f) => [f.key, medicine?.[f.key] ?? ''])) as Record<keyof MedicineInput, string>,
  );

  const save = useMutation({
    mutationFn: () => {
      const data = Object.fromEntries(FIELDS.map((f) => [f.key, form[f.key].trim() || null])) as unknown as MedicineInput;
      return medicine ? medicinesApi.update(medicine.id, data) : medicinesApi.create(data);
    },
    onSuccess: () => {
      toast.success(medicine ? 'Medicine updated' : 'Medicine added');
      qc.invalidateQueries({ queryKey: ['medicines'] });
      onClose();
    },
    onError: (e) => toast.error(apiError(e, 'Failed to save medicine')),
  });

  return (
    <Modal open onClose={onClose} title={medicine ? 'Edit medicine' : 'New medicine'}>
      <form
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate();
        }}
      >
        {FIELDS.map((f, i) => (
          <div key={f.key} className={f.wide ? 'sm:col-span-2' : ''}>
            <label className="label" htmlFor={`m-${f.key}`}>{f.label}</label>
            <input
              id={`m-${f.key}`}
              className="input"
              value={form[f.key]}
              onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.value }))}
              maxLength={f.max}
              required={f.required}
              autoFocus={i === 0}
            />
          </div>
        ))}
        <div className="flex gap-2 pt-2 sm:col-span-2">
          <button type="button" className="btn-outline flex-1" onClick={onClose} disabled={save.isPending}>Cancel</button>
          <button type="submit" className="btn-accent flex-1" disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save medicine'}</button>
        </div>
      </form>
    </Modal>
  );
}
