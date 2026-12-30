'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { AppShell } from '@/components/layout/app-shell';
import { PatientModal } from '@/components/patients/patient-modal';
import { AuthLoadingShell, LoadingTableRow } from '@/components/ui/loading-panel';
import { PageHeader } from '@/components/ui/page-header';
import { Pagination } from '@/components/ui/pagination';
import { SearchInput } from '@/components/ui/search-input';
import { useDebounced } from '@/hooks/use-debounced';
import { usePageState } from '@/hooks/use-pagination';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { apiError, patientsApi } from '@/lib/resources';
import { ageOn, formatDay, patientName } from '@/lib/utils';
import type { Patient } from '@/types';

export default function PatientsPage() {
  const { ready } = useRequireAuth('patients.manage');
  const router = useRouter();
  const qc = useQueryClient();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [search, setSearch] = useState('');
  const term = useDebounced(search.trim());
  const { page, setPage, pageSize, setPageSize, resetPage } = usePageState();
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['patients', 'page', term, page, pageSize],
    queryFn: () => patientsApi.page({ search: term, page, pageSize }),
    enabled: ready,
    placeholderData: keepPreviousData,
  });

  const remove = useMutation({
    mutationFn: patientsApi.remove,
    onSuccess: () => {
      toast.success('Patient deleted');
      qc.invalidateQueries({ queryKey: ['patients'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (e) => toast.error(apiError(e, 'Failed to delete patient')),
  });

  const confirmRemove = (p: Patient) => {
    if (confirm(`Delete ${patientName(p)}? Their saved prescriptions stay under Prescriptions.`)) remove.mutate(p.id);
  };

  if (!ready) return <AuthLoadingShell />;

  return (
    <AppShell>
      <PageHeader
        title="Patients"
        onRefresh={refetch}
        isRefreshing={isFetching}
        action={
          <button className="btn-accent" onClick={() => setAdding(true)}>
            <Plus size={16} /> New patient
          </button>
        }
      />
      <div className="mb-4">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            resetPage();
          }}
          placeholder="Search by name"
        />
      </div>
      <div className="card overflow-x-auto">
        <table className="table-shell">
          <thead>
            <tr>
              <th>Name</th>
              <th>Gender</th>
              <th>Age</th>
              <th>Birthdate</th>
              <th>Contact no.</th>
              <th>Address</th>
              <th className="col-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <LoadingTableRow colSpan={7} />}
            {isError && (
              <tr><td colSpan={7} className="py-10 text-center text-danger-600">{apiError(error, 'Failed to load patients')}</td></tr>
            )}
            {data?.data.length === 0 && (
              <tr><td colSpan={7} className="py-10 text-center text-muted">{term ? `No patient matches “${term}”.` : 'No patients yet.'}</td></tr>
            )}
            {data?.data.map((p) => (
              <tr key={p.id} className="hover:bg-brand-50/60">
                <td className="font-medium">
                  <Link href={`/patients/${p.id}`} className="text-brand-600 hover:underline">
                    {patientName(p)} {p.middleName}
                  </Link>
                </td>
                <td>{p.gender ? (p.gender === 'MALE' ? 'Male' : 'Female') : '—'}</td>
                <td className="num">{ageOn(p.birthdate) ?? '—'}</td>
                <td className="whitespace-nowrap">{formatDay(p.birthdate)}</td>
                <td className="whitespace-nowrap">{p.contactNumber ?? '—'}</td>
                <td>{p.address ?? '—'}</td>
                <td className="col-actions">
                  <div>
                    <button
                      onClick={() => setEditing(p)}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-brand-100 hover:text-ink"
                      aria-label={`Edit ${patientName(p)}`}
                      title="Edit"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => confirmRemove(p)}
                      disabled={remove.isPending}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-danger-50 hover:text-danger-600"
                      aria-label={`Delete ${patientName(p)}`}
                      title="Delete"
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
      {editing && <PatientModal patient={editing} onClose={() => setEditing(null)} />}
      {adding && <PatientModal onClose={() => setAdding(false)} onSaved={(p) => router.push(`/patients/${p.id}`)} />}
    </AppShell>
  );
}
