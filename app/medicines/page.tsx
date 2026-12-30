'use client';

import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { AppShell } from '@/components/layout/app-shell';
import { MedicineModal } from '@/components/medicines/medicine-modal';
import { AuthLoadingShell, LoadingTableRow } from '@/components/ui/loading-panel';
import { PageHeader } from '@/components/ui/page-header';
import { Pagination } from '@/components/ui/pagination';
import { SearchInput } from '@/components/ui/search-input';
import { useDebounced } from '@/hooks/use-debounced';
import { usePageState } from '@/hooks/use-pagination';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { apiError, medicinesApi } from '@/lib/resources';
import type { Medicine } from '@/types';

export default function MedicinesPage() {
  const { ready } = useRequireAuth('medicines.manage');
  const qc = useQueryClient();
  const [modal, setModal] = useState<'new' | Medicine | null>(null);
  const [search, setSearch] = useState('');
  const term = useDebounced(search.trim());
  const { page, setPage, pageSize, setPageSize, resetPage } = usePageState(50);
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['medicines', 'page', term, page, pageSize],
    queryFn: () => medicinesApi.page({ search: term, page, pageSize }),
    enabled: ready,
    placeholderData: keepPreviousData,
  });

  const remove = useMutation({
    mutationFn: medicinesApi.remove,
    onSuccess: () => {
      toast.success('Medicine deleted');
      qc.invalidateQueries({ queryKey: ['medicines'] });
    },
    onError: (e) => toast.error(apiError(e, 'Failed to delete medicine')),
  });

  if (!ready) return <AuthLoadingShell />;

  const icon = 'flex h-10 w-10 items-center justify-center rounded-lg text-muted';
  return (
    <AppShell>
      <PageHeader
        title="Medicines"
        onRefresh={refetch}
        isRefreshing={isFetching}
        action={<button className="btn-accent" onClick={() => setModal('new')}><Plus size={16} /> New medicine</button>}
      />
      <div className="mb-4">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            resetPage();
          }}
          placeholder="Search name, generic, brand or code"
        />
      </div>
      <div className="card overflow-x-auto">
        <table className="table-shell">
          <thead>
            <tr>
              <th>Item code</th>
              <th>Description</th>
              <th>Generic</th>
              <th>Brand</th>
              <th>Unit</th>
              <th>Big unit</th>
              <th className="col-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <LoadingTableRow colSpan={7} />}
            {isError && <tr><td colSpan={7} className="py-10 text-center text-danger-600">{apiError(error, 'Failed to load medicines')}</td></tr>}
            {data?.data.length === 0 && (
              <tr><td colSpan={7} className="py-10 text-center text-muted">{term ? `No medicine matches “${term}”.` : 'No medicines yet.'}</td></tr>
            )}
            {data?.data.map((m) => (
              <tr key={m.id} className="hover:bg-brand-50/60">
                <td className="num whitespace-nowrap text-muted">{m.itemCode}</td>
                <td className="font-medium">{m.itemDesc}</td>
                <td>{m.generic ?? '—'}</td>
                <td>{m.brand ?? '—'}</td>
                <td>{m.unit ?? '—'}</td>
                <td>{m.bigUnit ?? '—'}</td>
                <td className="col-actions">
                  <div className="flex">
                    <button onClick={() => setModal(m)} className={`${icon} hover:bg-brand-100 hover:text-ink`} title="Edit" aria-label={`Edit ${m.itemDesc}`}><Pencil size={15} /></button>
                    <button
                      onClick={() => confirm(`Delete ${m.itemDesc}? Saved prescriptions are not affected.`) && remove.mutate(m.id)}
                      disabled={remove.isPending}
                      className={`${icon} hover:bg-danger-50 hover:text-danger-600`}
                      title="Delete"
                      aria-label={`Delete ${m.itemDesc}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination page={page} pageSize={pageSize} total={data?.total ?? 0} onPageChange={setPage} onPageSizeChange={setPageSize} />
      </div>
      {modal && <MedicineModal medicine={modal === 'new' ? undefined : modal} onClose={() => setModal(null)} />}
    </AppShell>
  );
}
