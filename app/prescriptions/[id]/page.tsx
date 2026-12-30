'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Copy, Printer } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { PrescriptionForm, toInput } from '@/components/prescriptions/prescription-form';
import { AuthLoadingShell, LoadingPanel } from '@/components/ui/loading-panel';
import { PageHeader } from '@/components/ui/page-header';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { apiError, prescriptionsApi } from '@/lib/resources';
import { formatDate } from '@/lib/utils';

export default function PrescriptionPage() {
  const { ready, hasPermission } = useRequireAuth(['prescriptions.view', 'prescriptions.manage']);
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const canWrite = hasPermission('prescriptions.manage');
  const { data, isError, error } = useQuery({
    queryKey: ['prescriptions', id],
    queryFn: () => prescriptionsApi.get(id),
    enabled: ready,
  });

  // View-only users get the printable form instead of the editor.
  useEffect(() => {
    if (ready && !canWrite) router.replace(`/prescriptions/${id}/print`);
  }, [ready, canWrite, id, router]);

  if (!ready || !canWrite) return <AuthLoadingShell />;
  return (
    <AppShell>
      <PageHeader
        title="Prescription"
        description={
          data && `Written ${formatDate(data.createdAt)}${data.createdBy ? ` by ${data.createdBy.fullName}` : ''}. Saving changes updates this prescription.`
        }
        action={
          <div className="flex flex-wrap gap-2">
            <Link href={`/prescriptions/new?from=${id}`} className="btn-outline"><Copy size={16} /> Repeat as new</Link>
            <Link href={`/prescriptions/${id}/print`} className="btn-outline"><Printer size={16} /> Print</Link>
          </div>
        }
      />
      {isError && <p className="card p-6 text-danger-600">{apiError(error)}</p>}
      {data ? <PrescriptionForm key={id} id={id} initial={toInput(data)} /> : !isError && <LoadingPanel />}
    </AppShell>
  );
}
