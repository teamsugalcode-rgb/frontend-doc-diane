'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Printer, Save, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { ItemModal } from '@/components/prescriptions/item-modal';
import { SearchPicker } from '@/components/ui/search-picker';
import { apiError, cleanItem, medicinesApi, patientsApi, prescriptionsApi } from '@/lib/resources';
import { formatSig } from '@/lib/sig';
import { ageOn, dayOf, formatDay, patientName } from '@/lib/utils';
import type { Gender, Medicine, Patient, PrescriptionInput, PrescriptionItem } from '@/types';

const blankItem: PrescriptionItem = {
  itemCode: null,
  description: '',
  brand: null,
  generic: null,
  unit: 'Pcs',
  bigUnit: null,
  quantity: 1,
  sigQty: 0,
  sigUnit: null,
  sigTimes: 0,
  sigFrequency: null,
  sigDuration: 0,
  sigDurationUnit: null,
  sigIndication: null,
  sigTimeOfDay: null,
};

/** Editor for a new prescription, or an existing one when `id` is given. */
export function PrescriptionForm({ id, initial }: { id?: string; initial: PrescriptionInput }) {
  const router = useRouter();
  const qc = useQueryClient();
  const [rx, setRx] = useState(initial);
  const [age, setAge] = useState(initial.age === null ? '' : String(initial.age));
  const [medSearch, setMedSearch] = useState('');
  /** index -1 = adding */
  const [editing, setEditing] = useState<{ index: number; item: PrescriptionItem } | null>(null);
  const dirty = useRef(false);

  const change = (patch: Partial<PrescriptionInput>) => {
    dirty.current = true;
    setRx((r) => ({ ...r, ...patch }));
  };

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty.current) e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);

  const { data: units } = useQuery({ queryKey: ['medicines', 'units'], queryFn: medicinesApi.units, staleTime: 300_000 });

  const pickPatient = (p: Patient) => {
    const years = ageOn(p.birthdate, rx.date);
    change({ patientId: p.id, patientName: patientName(p), address: p.address, gender: p.gender });
    setAge(years === null ? '' : String(years));
    document.getElementById('rx-medicine')?.focus();
  };

  const addMedicine = (m: Medicine) =>
    setEditing({
      index: -1,
      item: {
        ...blankItem,
        itemCode: m.itemCode,
        description: m.itemDesc,
        brand: m.brand,
        generic: m.generic,
        unit: m.unit === 'None' ? null : m.unit,
        bigUnit: m.bigUnit === 'None' ? null : m.bigUnit,
      },
    });

  const closeItem = () => {
    setEditing(null);
    setTimeout(() => document.getElementById('rx-medicine')?.focus());
  };

  const saveItem = (item: PrescriptionItem) => {
    if (!editing) return;
    change({ items: editing.index < 0 ? [...rx.items, item] : rx.items.map((it, i) => (i === editing.index ? item : it)) });
    if (editing.index < 0) setMedSearch('');
    closeItem();
  };

  const save = useMutation({
    mutationFn: (_after: 'stay' | 'print') => {
      const data: PrescriptionInput = {
        patientId: rx.patientId,
        patientName: rx.patientName,
        address: rx.address,
        gender: rx.gender,
        age: age === '' ? null : Number(age),
        date: rx.date,
        nextCheckup: rx.nextCheckup,
        items: rx.items.map(cleanItem),
      };
      return id ? prescriptionsApi.update(id, data) : prescriptionsApi.create(data);
    },
    onSuccess: (saved, after) => {
      dirty.current = false;
      toast.success('Prescription saved');
      qc.setQueryData(['prescriptions', saved.id], saved);
      qc.invalidateQueries({ queryKey: ['prescriptions', 'page'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      if (after === 'print') router.push(`/prescriptions/${saved.id}/print`);
      else if (!id) router.replace(`/prescriptions/${saved.id}`);
    },
    onError: (e) => toast.error(apiError(e, 'Failed to save prescription')),
  });

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (medSearch.trim()) return toast.error('The medication you typed is not added yet. Press Enter to add it, or clear the box.');
    if (!rx.items.length) return toast.error('Add at least one medication');
    const button = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    save.mutate(button?.value === 'print' ? 'print' : 'stay');
  };

  return (
    <>
      <form onSubmit={submit}>
        <div className="card mb-5 p-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
            <div className="col-span-2 sm:col-span-3">
              <label className="label" htmlFor="rx-patient">
                Name of patient{' '}
                {rx.patientName.trim() &&
                  (rx.patientId ? (
                    <span className="font-normal text-ok-700">· linked to patient record</span>
                  ) : (
                    <span className="font-normal text-warn-700">· not linked to a patient record</span>
                  ))}
              </label>
              <SearchPicker<Patient>
                id="rx-patient"
                value={rx.patientName}
                // Typing a different name must never stay attached to the previous patient's record.
                onChange={(v) => change({ patientName: v, patientId: null })}
                onPick={pickPatient}
                queryKey="patients"
                search={(text) => patientsApi.page({ search: text, page: 1, pageSize: 20 }).then((r) => r.data)}
                placeholder="Search last or first name"
                required
                maxLength={200}
                renderItem={(p) => (
                  <>
                    <div className="font-medium">{patientName(p)} {p.middleName}</div>
                    <div className="text-xs text-muted">
                      {[p.birthdate && `Born ${formatDay(p.birthdate)}`, p.gender?.toLowerCase(), p.address].filter(Boolean).join(' · ') || 'No other details'}
                    </div>
                  </>
                )}
              />
            </div>
            <div>
              <label className="label" htmlFor="rx-age">Age</label>
              <input id="rx-age" className="input" type="number" min={0} max={150} step={1} value={age} onChange={(e) => { dirty.current = true; setAge(e.target.value); }} />
            </div>
            <div>
              <label className="label" htmlFor="rx-gender">Gender</label>
              <select id="rx-gender" className="input" value={rx.gender ?? ''} onChange={(e) => change({ gender: (e.target.value || null) as Gender | null })}>
                <option value="">—</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="rx-date">Date</label>
              <input id="rx-date" className="input" type="date" value={rx.date} onChange={(e) => change({ date: e.target.value })} required />
            </div>
            <div className="col-span-2 sm:col-span-4">
              <label className="label" htmlFor="rx-address">Address</label>
              <input id="rx-address" className="input" value={rx.address ?? ''} onChange={(e) => change({ address: e.target.value })} maxLength={500} />
            </div>
            <div className="col-span-2">
              <label className="label" htmlFor="rx-next">Next follow-up</label>
              <input id="rx-next" className="input" value={rx.nextCheckup ?? ''} onChange={(e) => change({ nextCheckup: e.target.value })} maxLength={100} placeholder="e.g. Jan 15 or after 1 week" />
            </div>
          </div>
        </div>

        <div className="card mb-5">
          <div className="p-5 pb-4">
            <label className="label" htmlFor="rx-medicine">Add medication</label>
            <SearchPicker<Medicine>
              id="rx-medicine"
              value={medSearch}
              onChange={setMedSearch}
              onPick={addMedicine}
              onEnterText={(text) => setEditing({ index: -1, item: { ...blankItem, description: text } })}
              queryKey="medicines"
              search={(text) => medicinesApi.page({ search: text, page: 1, pageSize: 50 }).then((r) => r.data)}
              placeholder="Search name, generic or brand. Not on the list? Type it and press Enter"
              maxLength={500}
              renderItem={(m) => (
                <>
                  <div className="font-medium">{m.itemDesc}</div>
                  <div className="text-xs text-muted">{[m.generic, m.brand, m.unit].filter(Boolean).join(' · ')}</div>
                </>
              )}
            />
          </div>
          <div className="overflow-x-auto border-t border-line">
            <table className="table-shell">
              <thead>
                <tr>
                  <th className="w-10">#</th>
                  <th>Medication</th>
                  <th>Qty</th>
                  <th>Unit</th>
                  <th>Sig and instructions</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rx.items.length === 0 && (
                  <tr><td colSpan={6} className="py-10 text-center text-muted">No medications yet. Search above to add one.</td></tr>
                )}
                {rx.items.map((item, i) => (
                  <tr key={i} className="hover:bg-brand-50/60">
                    <td className="num text-muted">{i + 1}</td>
                    <td className="whitespace-pre-line font-medium">{[item.description, item.brand].filter(Boolean).join('\n')}</td>
                    <td className="num">{item.quantity}</td>
                    <td>{item.unit}</td>
                    <td>{formatSig(item) || '—'}</td>
                    <td className="col-actions">
                      <div className="flex">
                        <button type="button" onClick={() => setEditing({ index: i, item })} className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-brand-50 hover:text-ink" title="Edit" aria-label={`Edit ${item.description}`}>
                          <Pencil size={15} />
                        </button>
                        <button type="button" onClick={() => change({ items: rx.items.filter((_, j) => j !== i) })} className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-danger-50 hover:text-danger-600" title="Remove" aria-label={`Remove ${item.description}`}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <button type="submit" value="stay" className="btn-outline" disabled={save.isPending}>
            <Save size={16} /> {save.isPending ? 'Saving…' : 'Save'}
          </button>
          <button type="submit" value="print" className="btn-accent" disabled={save.isPending}>
            <Printer size={16} /> Save and print
          </button>
        </div>
      </form>
      {editing && (
        <ItemModal item={editing.item} isNew={editing.index < 0} units={units ?? []} onSave={saveItem} onClose={closeItem} />
      )}
    </>
  );
}

/** Editable copy of a saved prescription. */
export function toInput(rx: PrescriptionInput): PrescriptionInput {
  return {
    patientId: rx.patientId,
    patientName: rx.patientName,
    address: rx.address,
    gender: rx.gender,
    age: rx.age,
    date: dayOf(rx.date),
    nextCheckup: rx.nextCheckup,
    items: rx.items.map(cleanItem),
  };
}
