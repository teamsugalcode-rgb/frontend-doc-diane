'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Printer, ZoomIn, ZoomOut } from 'lucide-react';
import { RxSheet, logo2Src, logoSrc, qrSrc } from '@/components/prescriptions/rx-sheet';
import { LoadingPanel } from '@/components/ui/loading-panel';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { apiError, prescriptionsApi, settingsApi } from '@/lib/resources';

/** A5 with no margins; the form has its own. Applies only while this page is open. */
const PRINT_CSS = `
@page { size: 148mm 210mm; margin: 0; }
.rx-page { margin: 0 auto 24px; box-shadow: 0 1px 8px rgb(0 0 0 / .2); }
/* Preview only: the printout is always actual size. */
@media screen { .rx-page { zoom: var(--rx-zoom, 1); } }
@media print {
  html, body { background: white !important; }
  .rx-measure { display: none !important; }
  .rx-page { margin: 0; box-shadow: none; break-inside: avoid; }
  .rx-page + .rx-page { break-before: page; }
}`;

const ZOOMS = [50, 75, 100, 125, 150, 200];
const ZOOM_KEY = 'rx-preview-zoom';

export default function PrintPrescriptionPage() {
  const { ready, hasPermission } = useRequireAuth(['prescriptions.view', 'prescriptions.manage']);
  const { id } = useParams<{ id: string }>();
  const rx = useQuery({ queryKey: ['prescriptions', id], queryFn: () => prescriptionsApi.get(id), enabled: ready });
  const settings = useQuery({ queryKey: ['settings'], queryFn: settingsApi.get, enabled: ready });
  const error = rx.error ?? settings.error;
  // The logos and QR come from the internet: printing before they have loaded would leave them blank.
  const logo = settings.data && logoSrc(settings.data);
  const logo2 = settings.data && logo2Src(settings.data);
  const qr = settings.data && qrSrc(settings.data);
  const [images, setImages] = useState<'loading' | 'ready' | 'failed'>('loading');
  useEffect(() => {
    if (!logo || !logo2 || !qr) return;
    let current = true;
    setImages('loading');
    const load = (src: string) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = resolve;
        img.onerror = reject;
        img.src = src;
      });
    Promise.all([load(logo), load(logo2), load(qr)]).then(
      () => current && setImages('ready'),
      () => current && setImages('failed'),
    );
    return () => {
      current = false;
    };
  }, [logo, logo2, qr]);
  const [zoom, setZoom] = useState(100);
  useEffect(() => {
    const saved = Number(localStorage.getItem(ZOOM_KEY));
    if (ZOOMS.includes(saved)) setZoom(saved);
  }, []);
  const changeZoom = (value: number) => {
    setZoom(value);
    localStorage.setItem(ZOOM_KEY, String(value));
  };
  const step = ZOOMS.indexOf(zoom);
  const zoomButton = 'flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-brand-100 hover:text-ink disabled:opacity-30';
  const canWrite = hasPermission('prescriptions.manage');

  return (
    <div className="min-h-screen bg-brand-50 print:min-h-0 print:bg-white">
      <style dangerouslySetInnerHTML={{ __html: PRINT_CSS }} />
      <div className="sticky top-0 z-10 mb-6 flex items-center justify-between gap-3 border-b border-line bg-white px-4 py-3 print:hidden">
        <Link href={canWrite ? `/prescriptions/${id}` : '/prescriptions'} className="btn-outline"><ArrowLeft size={16} /> Back</Link>
        <div className="flex items-center" role="group" aria-label="Preview zoom">
          <button type="button" className={zoomButton} onClick={() => changeZoom(ZOOMS[step - 1])} disabled={step === 0} title="Zoom out" aria-label="Zoom out"><ZoomOut size={18} /></button>
          <button type="button" className="h-10 w-14 rounded-lg text-sm font-semibold hover:bg-brand-100" onClick={() => changeZoom(100)} title="Back to 100%" aria-live="polite">{zoom}%</button>
          <button type="button" className={zoomButton} onClick={() => changeZoom(ZOOMS[step + 1])} disabled={step === ZOOMS.length - 1} title="Zoom in" aria-label="Zoom in"><ZoomIn size={18} /></button>
        </div>
        <p className="hidden text-sm text-muted md:block">Printer settings: A5 · Scale 100% · Headers and footers: off</p>
        <button className="btn-accent" onClick={() => window.print()} disabled={!rx.data || !settings.data || images === 'loading'}><Printer size={16} /> Print</button>
      </div>
      {images === 'failed' && <p className="mb-4 px-4 text-center text-sm text-danger-600 print:hidden">A logo or the QR code could not be loaded and will print blank. Check the internet connection and refresh.</p>}
      {error ? (
        <p className="p-6 text-center text-danger-600">{apiError(error)}</p>
      ) : rx.data && settings.data ? (
        <div className="overflow-x-auto print:overflow-visible" style={{ '--rx-zoom': zoom / 100 } as React.CSSProperties}>
          <RxSheet rx={rx.data} settings={settings.data} />
        </div>
      ) : (
        <LoadingPanel />
      )}
    </div>
  );
}
