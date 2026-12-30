'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ClipboardPen, Pencil } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { PatientModal } from '@/components/patients/patient-modal';
import { PrescriptionTable } from '@/components/prescriptions/prescription-table';
import { AuthLoadingShell, LoadingPanel } from '@/components/ui/loading-panel';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { apiError, patientsApi } from '@/lib/resources';
import { ageOn, formatDay, patientName } from '@/lib/utils';

export default function PatientPage() {
  const { ready, hasPermission } = useRequireAuth('patients.manage');
  const { id } = useParams<{ id: string }>();
  const [editing, setEditing] = useState(false);
  const { data: patient, isError, error } = useQuery({
    queryKey: ['patients', id],
    queryFn: () => patientsApi.get(id),
    enabled: ready,
  });

  if (!ready) return <AuthLoadingShell />;

  const canWrite = hasPermission('prescriptions.manage');
  const canView = canWrite || hasPermission('prescriptions.view');

  return (
    <AppShell>
      <Link href="/patients" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft size={15} /> Patients
      </Link>
      {isError && <p className="card p-6 text-danger-600">{apiError(error, 'Failed to load patient')}</p>}
      {!patient && !isError && <LoadingPanel />}
      {patient && (
        <>
          <div className="card mb-6 p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <h1 className="text-xl font-semibold">{patientName(patient)} {patient.middleName}</h1>
              <div className="flex flex-wrap gap-2">
                <button className="btn-outline" onClick={() => setEditing(true)}><Pencil size={15} /> Edit</button>
                {canWrite && (
                  <Link className="btn-accent" href={`/prescriptions/new?patient=${patient.id}`}>
                    <ClipboardPen size={16} /> New prescription
                  </Link>
                )}
              </div>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-5">
              {[
                ['Age', ageOn(patient.birthdate) ?? '—'],
                ['Birthdate', formatDay(patient.birthdate)],
                ['Gender', patient.gender ? (patient.gender === 'MALE' ? 'Male' : 'Female') : '—'],
                ['Contact no.', patient.contactNumber ?? '—'],
                ['Address', patient.address ?? '—'],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs font-semibold text-muted">{label}</dt>
                  <dd className="mt-0.5 break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          {canView && (
            <>
              <h2 className="mb-3 text-base font-semibold">Previous prescriptions</h2>
              <PrescriptionTable filter={{ patientId: id }} showPatient={false} />
            </>
          )}
          {editing && <PatientModal patient={patient} onClose={() => setEditing(false)} />}
        </>
      )}
    </AppShell>
  );
}
