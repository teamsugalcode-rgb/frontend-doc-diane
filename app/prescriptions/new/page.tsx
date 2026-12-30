'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/app-shell';
import { PrescriptionForm, toInput } from '@/components/prescriptions/prescription-form';
import { AuthLoadingShell, LoadingPanel } from '@/components/ui/loading-panel';
import { PageHeader } from '@/components/ui/page-header';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { apiError, patientsApi, prescriptionsApi } from '@/lib/resources';
import { ageOn, patientName, shopToday } from '@/lib/utils';
import type { PrescriptionInput } from '@/types';

/** ?patient=<id> starts with that patient; ?from=<id> repeats an earlier prescription, dated today. */
async function loadInitial(patientId: string | null, fromId: string | null): Promise<PrescriptionInput> {
  const today = shopToday();
  const previous = fromId ? toInput(await prescriptionsApi.get(fromId)) : null;
  const id = previous ? previous.patientId : patientId;
  const patient = id ? await patientsApi.get(id) : null;
  return {
    patientId: patient?.id ?? null,
    patientName: patient ? patientName(patient) : (previous?.patientName ?? ''),
    address: patient?.address ?? previous?.address ?? null,
    gender: patient?.gender ?? previous?.gender ?? null,
    age: ageOn(patient?.birthdate, today) ?? previous?.age ?? null,
    date: today,
    nextCheckup: null,
    items: previous?.items ?? [],
  };
}

function NewPrescription() {
  const { ready } = useRequireAuth('prescriptions.manage');
  const params = useSearchParams();
  const patientId = params.get('patient');
  const fromId = params.get('from');
  const { data, isError, error } = useQuery({
    queryKey: ['prescription-draft', patientId, fromId],
    queryFn: () => loadInitial(patientId, fromId),
    enabled: ready,
    // Always start clean, and never reload under someone who is typing.
    gcTime: 0,
    staleTime: Infinity,
    refetchOnReconnect: false,
  });

  if (!ready) return <AuthLoadingShell />;
  return (
    <AppShell>
      <PageHeader
        title="New prescription"
        description={fromId ? 'Copied from an earlier prescription. Check every item before saving.' : undefined}
      />
      {isError && <p className="card p-6 text-danger-600">{apiError(error)}</p>}
      {data ? <PrescriptionForm key={`${patientId}-${fromId}`} initial={data} /> : !isError && <LoadingPanel />}
    </AppShell>
  );
}

export default function NewPrescriptionPage() {
  return (
    <Suspense fallback={<LoadingPanel />}>
      <NewPrescription />
    </Suspense>
  );
}
