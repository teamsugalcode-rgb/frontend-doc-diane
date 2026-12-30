'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ClipboardPen } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { AuthLoadingShell, LoadingPanel } from '@/components/ui/loading-panel';
import { PageHeader } from '@/components/ui/page-header';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { apiError, dashboardApi } from '@/lib/resources';
import { formatDay, formatNumber } from '@/lib/utils';

export default function DashboardPage() {
  const { ready, hasPermission } = useRequireAuth('dashboard.view');
  const { data, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardApi.summary,
    enabled: ready,
  });

  if (!ready) return <AuthLoadingShell />;

  const canOpenRx = hasPermission('prescriptions.view') || hasPermission('prescriptions.manage');
  return (
    <AppShell>
      <PageHeader
        title="Dashboard"
        onRefresh={refetch}
        isRefreshing={isFetching}
        action={
          hasPermission('prescriptions.manage') && (
            <Link href="/prescriptions/new" className="btn-accent"><ClipboardPen size={16} /> New prescription</Link>
          )
        }
      />
      {isError && <p className="card p-6 text-danger-600">{apiError(error, 'Failed to load the dashboard')}</p>}
      {!data && !isError && <LoadingPanel />}
      {data && (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              ['Prescriptions today', data.prescriptionsToday],
              ['Prescriptions this month', data.prescriptionsThisMonth],
              ['Patients', data.patients],
              ['Medicines', data.medicines],
            ].map(([label, value]) => (
              <div key={label} className="card p-4">
                <div className="text-sm text-muted">{label}</div>
                <div className="num mt-1 font-display text-3xl font-bold">{formatNumber(value as number)}</div>
              </div>
            ))}
          </div>
          <h2 className="mb-3 text-base font-semibold">Latest prescriptions</h2>
          <div className="card overflow-x-auto">
            <table className="table-shell">
              <thead><tr><th>Date</th><th>Patient</th><th>Medications</th><th>Next follow-up</th></tr></thead>
              <tbody>
                {data.recent.length === 0 && (
                  <tr><td colSpan={4} className="py-10 text-center text-muted">No prescriptions yet.</td></tr>
                )}
                {data.recent.map((rx) => (
                  <tr key={rx.id}>
                    <td className="whitespace-nowrap">{formatDay(rx.date)}</td>
                    <td className="font-medium">
                      {canOpenRx ? <Link href={`/prescriptions/${rx.id}`} className="text-brand-600 hover:underline">{rx.patientName}</Link> : rx.patientName}
                    </td>
                    <td className="num">{rx.itemCount}</td>
                    <td>{rx.nextCheckup ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </AppShell>
  );
}
