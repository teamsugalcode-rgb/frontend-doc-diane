'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Copy, Pencil, Printer } from 'lucide-react';
import { LoadingTableRow } from '@/components/ui/loading-panel';
import { Pagination } from '@/components/ui/pagination';
import { usePageState } from '@/hooks/use-pagination';
import { apiError, prescriptionsApi } from '@/lib/resources';
import { formatDay } from '@/lib/utils';
import { useAuthStore } from '@/store/auth-store';

export function PrescriptionTable({
  filter,
  showPatient = true,
}: {
  filter: { search?: string; patientId?: string; from?: string; to?: string };
  showPatient?: boolean;
}) {
  const canWrite = useAuthStore((s) => s.hasPermission('prescriptions.manage'));
  const { page, setPage, pageSize, setPageSize, resetPage } = usePageState();
  const filterKey = JSON.stringify(filter);
  useEffect(resetPage, [filterKey, resetPage]);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['prescriptions', 'page', filterKey, page, pageSize],
    queryFn: () => prescriptionsApi.page({ ...filter, page, pageSize }),
    placeholderData: keepPreviousData,
  });
  const cols = showPatient ? 5 : 4;
  const icon = 'flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-brand-100 hover:text-ink';

  return (
    <div className="card overflow-x-auto">
      <table className="table-shell">
        <thead>
          <tr>
            <th>Date</th>
            {showPatient && <th>Patient</th>}
            <th>Medications</th>
            <th>Next follow-up</th>
            <th className="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {isLoading && <LoadingTableRow colSpan={cols} />}
          {isError && (
            <tr><td colSpan={cols} className="py-10 text-center text-danger-600">{apiError(error, 'Failed to load prescriptions')}</td></tr>
          )}
          {data?.data.length === 0 && (
            <tr><td colSpan={cols} className="py-10 text-center text-muted">No prescriptions found.</td></tr>
          )}
          {data?.data.map((rx) => (
            <tr key={rx.id} className="hover:bg-brand-50/60">
              <td className="whitespace-nowrap font-medium">
                <Link href={`/prescriptions/${rx.id}`} className="text-brand-600 hover:underline">{formatDay(rx.date)}</Link>
              </td>
              {showPatient && <td>{rx.patientName}</td>}
              <td className="max-w-md text-muted">
                <span className="line-clamp-2">{rx.items.map((i) => i.description).join(', ') || '—'}</span>
              </td>
              <td>{rx.nextCheckup ?? '—'}</td>
              <td className="col-actions">
                <div className="flex">
                  {canWrite && <Link href={`/prescriptions/${rx.id}`} className={icon} title="Edit" aria-label="Edit"><Pencil size={15} /></Link>}
                  <Link href={`/prescriptions/${rx.id}/print`} className={icon} title="Print" aria-label="Print"><Printer size={16} /></Link>
                  {canWrite && (
                    <Link href={`/prescriptions/new?from=${rx.id}`} className={icon} title="Repeat as a new prescription" aria-label="Repeat as a new prescription">
                      <Copy size={16} />
                    </Link>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination page={page} pageSize={pageSize} total={data?.total ?? 0} onPageChange={setPage} onPageSizeChange={setPageSize} />
    </div>
  );
}
