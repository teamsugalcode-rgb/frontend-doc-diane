'use client';

import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { AppShell } from '@/components/layout/app-shell';
import { AuthLoadingShell, LoadingPanel } from '@/components/ui/loading-panel';
import { logo2Src, logoSrc, qrSrc } from '@/components/prescriptions/rx-sheet';
import { PageHeader } from '@/components/ui/page-header';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { apiError, settingsApi } from '@/lib/resources';
import { shrinkImage } from '@/lib/shrink-image';
import type { ClinicSettings } from '@/types';

type Field = { key: Exclude<keyof ClinicSettings, 'qr_url' | 'logo_url' | 'logo2_url'>; label: string; rows?: number; max: number; wide?: boolean };

/** In the order they appear on the printed form. */
const GROUPS: Array<{ title: string; fields: Field[] }> = [
  {
    title: 'Heading',
    fields: [
      { key: 'print_title', label: 'Title at the top (blank = doctor’s name)', max: 60, wide: true },
      { key: 'doctor_specialty', label: 'Specialty', max: 80 },
      { key: 'facebook_page', label: 'Facebook page', max: 80 },
    ],
  },
  {
    title: 'Clinic and hospital',
    fields: [
      { key: 'clinic_name', label: 'Clinic / hospital', max: 60, wide: true },
      { key: 'clinic_details', label: 'Clinic address and contact (up to 5 lines)', rows: 5, max: 200 },
      { key: 'affiliation', label: 'Hospital affiliation (up to 5 lines)', rows: 5, max: 200 },
    ],
  },
  {
    title: 'Signature',
    fields: [
      { key: 'doctor_name', label: 'Doctor’s name', max: 60, wide: true },
      { key: 'license_no', label: 'License no.', max: 30 },
      { key: 'ptr_no', label: 'PTR no.', max: 30 },
    ],
  },
];
const FIELDS = GROUPS.flatMap((g) => g.fields);

export default function SettingsPage() {
  const { ready } = useRequireAuth('settings.manage');
  const { data, isError, error } = useQuery({ queryKey: ['settings'], queryFn: settingsApi.get, enabled: ready });

  if (!ready) return <AuthLoadingShell />;
  return (
    <AppShell>
      <PageHeader title="Settings" description="Printed at the top and bottom of every prescription, including reprints." />
      {isError && <p className="card p-6 text-danger-600">{apiError(error, 'Failed to load settings')}</p>}
      {data ? (
        <div className="max-w-3xl space-y-5">
          <SettingsForm saved={data} />
          <ImageCard
            name="logo2"
            title="Logo at the top"
            src={logo2Src(data)}
            hint="Printed at the top, beside the title. Use one with a white or transparent background; any other background prints as a coloured box."
          />
          <ImageCard
            name="logo"
            title="Watermark"
            src={logoSrc(data)}
            hint="Printed large and faint behind the medicines. Upload it in normal colours; it is lightened when printed. Use one with a white or transparent background."
          />
          <ImageCard name="qr" title="QR code" src={qrSrc(data)} hint="Printed beside the signature. Scan it after uploading to check it opens the right page." />
        </div>
      ) : (
        !isError && <LoadingPanel />
      )}
    </AppShell>
  );
}

function SettingsForm({ saved }: { saved: ClinicSettings }) {
  const qc = useQueryClient();
  const [form, setForm] = useState(saved);
  const changed = FIELDS.filter((f) => form[f.key] !== saved[f.key]);

  const save = useMutation({
    mutationFn: () => Promise.all(changed.map((f) => settingsApi.save(f.key, form[f.key]))),
    onSuccess: () => toast.success('Settings saved'),
    onError: (e) => toast.error(apiError(e, 'Failed to save settings')),
    onSettled: () => qc.invalidateQueries({ queryKey: ['settings'] }),
  });

  return (
    <form
      className="card divide-y divide-line"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate();
      }}
    >
      {GROUPS.map((g) => (
        <fieldset key={g.title} className="p-5">
          <legend className="float-left mb-3 w-full font-display text-base font-bold">{g.title}</legend>
          <div className="clear-both grid grid-cols-1 gap-4 sm:grid-cols-2">
            {g.fields.map((f) => {
              const props = {
                id: f.key,
                className: 'input',
                value: form[f.key],
                maxLength: f.max,
                onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((s) => ({ ...s, [f.key]: e.target.value })),
              };
              return (
                <div key={f.key} className={f.wide ? 'sm:col-span-2' : ''}>
                  <label className="label" htmlFor={f.key}>{f.label}</label>
                  {f.rows ? <textarea rows={f.rows} {...props} /> : <input {...props} />}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}
      <div className="flex justify-end px-5 py-4">
        <button type="submit" className="btn-accent" disabled={!changed.length || save.isPending}>{save.isPending ? 'Saving…' : 'Save settings'}</button>
      </div>
    </form>
  );
}

/** Saved as soon as a file is chosen, separately from the text fields. */
function ImageCard({ name, title, src, hint }: { name: 'qr' | 'logo' | 'logo2'; title: string; src: string; hint: string }) {
  const qc = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const upload = useMutation({
    mutationFn: async (file: File) => {
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) throw new Error('Choose a PNG, JPG or WebP image.');
      return settingsApi.uploadImage(name, await shrinkImage(file));
    },
    onSuccess: ({ url }) => {
      qc.setQueryData<ClinicSettings>(['settings'], (s) => s && { ...s, [`${name}_url`]: url });
      toast.success(`${title} updated`);
    },
    onError: (e) => toast.error(apiError(e, e instanceof Error ? e.message : 'Failed to upload the image')),
  });

  return (
    <section className="card p-5">
      <h2 className="mb-3 font-display text-base font-bold">{title}</h2>
      <div className="flex flex-wrap items-center gap-5">
        <img src={src} alt={`${title} printed on prescriptions`} className="h-32 w-32 rounded-lg border border-line bg-white object-contain p-2" />
        <div className="min-w-0 flex-1 space-y-3">
          <p className="text-sm text-muted">{hint} PNG, JPG or WebP; images over 50 MB are made smaller.</p>
          <input
            ref={input}
            id={`${name}-file`}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            aria-label={`${title} image`}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = ''; // so the same file can be chosen again
              if (file) upload.mutate(file);
            }}
          />
          <button type="button" className="btn-outline" onClick={() => input.current?.click()} disabled={upload.isPending}>
            <Upload size={16} /> {upload.isPending ? 'Uploading…' : `Upload new ${{ qr: 'QR code', logo: 'watermark', logo2: 'logo' }[name]}`}
          </button>
        </div>
      </div>
    </section>
  );
}
