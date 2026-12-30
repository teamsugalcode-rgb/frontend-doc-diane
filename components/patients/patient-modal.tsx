'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Modal } from '@/components/ui/modal';
import { apiError, patientsApi } from '@/lib/resources';
import { ageOn, dayOf, shopToday } from '@/lib/utils';
import type { Gender, Patient } from '@/types';

/** Add a patient, or edit one when `patient` is given. Mount it only while open. */
export function PatientModal({
  patient,
  onClose,
  onSaved,
}: {
  patient?: Patient;
  onClose: () => void;
  onSaved?: (patient: Patient) => void;
}) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    lastName: patient?.lastName ?? '',
    firstName: patient?.firstName ?? '',
    middleName: patient?.middleName ?? '',
    birthdate: dayOf(patient?.birthdate),
    gender: patient?.gender ?? '',
    address: patient?.address ?? '',
    contactNumber: patient?.contactNumber ?? '',
  });
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));
  const age = ageOn(form.birthdate);

  const save = useMutation({
    mutationFn: () => {
      const data = {
        lastName: form.lastName,
        firstName: form.firstName,
        middleName: form.middleName || null,
        birthdate: form.birthdate || null,
        gender: (form.gender || null) as Gender | null,
        address: form.address || null,
        contactNumber: form.contactNumber || null,
      };
      return patient ? patientsApi.update(patient.id, data) : patientsApi.create(data);
    },
    onSuccess: (saved) => {
      toast.success(patient ? 'Patient updated' : 'Patient added');
      qc.invalidateQueries({ queryKey: ['patients'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      onClose();
      onSaved?.(saved);
    },
    onError: (e) => toast.error(apiError(e, 'Failed to save patient')),
  });

  return (
    <Modal open onClose={onClose} title={patient ? 'Edit patient' : 'New patient'}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate();
        }}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="p-last">Last name</label>
            <input id="p-last" className="input" value={form.lastName} onChange={set('lastName')} required maxLength={100} autoFocus />
          </div>
          <div>
            <label className="label" htmlFor="p-first">First name</label>
            <input id="p-first" className="input" value={form.firstName} onChange={set('firstName')} required maxLength={100} />
          </div>
          <div>
            <label className="label" htmlFor="p-middle">Middle name</label>
            <input id="p-middle" className="input" value={form.middleName} onChange={set('middleName')} maxLength={100} />
          </div>
          <div>
            <label className="label" htmlFor="p-gender">Gender</label>
            <select id="p-gender" className="input" value={form.gender} onChange={set('gender')}>
              <option value="">Not set</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="p-birth">Birthdate{age !== null && ` (age ${age})`}</label>
            <input id="p-birth" type="date" className="input" value={form.birthdate} onChange={set('birthdate')} min="1900-01-01" max={shopToday()} />
          </div>
          <div>
            <label className="label" htmlFor="p-contact">Contact no.</label>
            <input id="p-contact" type="tel" className="input" value={form.contactNumber} onChange={set('contactNumber')} maxLength={50} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="p-address">Address</label>
          <input id="p-address" className="input" value={form.address} onChange={set('address')} maxLength={255} />
        </div>
        <div className="flex gap-2 pt-1">
          <button type="button" className="btn-outline flex-1" onClick={onClose} disabled={save.isPending}>Cancel</button>
          <button type="submit" className="btn-accent flex-1" disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save patient'}</button>
        </div>
      </form>
    </Modal>
  );
}
