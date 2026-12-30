'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { PrescriptionTable } from '@/components/prescriptions/prescription-table';
import { AuthLoadingShell } from '@/components/ui/loading-panel';
import { PageHeader } from '@/components/ui/page-header';
import { SearchInput } from '@/components/ui/search-input';
import { useDebounced } from '@/hooks/use-debounced';
import { useRequireAuth } from '@/hooks/use-require-auth';

export default function PrescriptionsPage() {
  const { ready, hasPermission } = useRequireAuth(['prescriptions.view', 'prescriptions.manage']);
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const term = useDebounced(search.trim());

  if (!ready) return <AuthLoadingShell />;

  return (
    <AppShell>
      <PageHeader
        title="Prescriptions"
        onRefresh={() => qc.invalidateQueries({ queryKey: ['prescriptions'] })}
        action={
          hasPermission('prescriptions.manage') && (
            <Link href="/prescriptions/new" className="btn-accent"><Plus size={16} /> New prescription</Link>
          )
        }
      />
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search by patient name" />
        <label className="text-xs font-semibold text-muted">
          From
          <input type="date" className="input mt-1" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label className="text-xs font-semibold text-muted">
          To
          <input type="date" className="input mt-1" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
        </label>
      </div>
      <PrescriptionTable filter={{ search: term || undefined, from: from || undefined, to: to || undefined }} />
    </AppShell>
  );
}
