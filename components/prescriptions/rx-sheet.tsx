'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { formatSig } from '@/lib/sig';
import { dayOf } from '@/lib/utils';
import type { ClinicSettings, Prescription, PrescriptionItem } from '@/types';

/**
 * A5 prescription form. Positions are in inches, taken from the desktop app's
 * "DrDianeRXA5" report, so both print the same on the same paper.
 */
const PAGE = { w: 5.83, h: 8.27 };
const HEADER_H = 2.757;
const FOOTER_H = 1;
const BODY_PX = (PAGE.h - HEADER_H - FOOTER_H) * 96;

const CALIBRI = 'Calibri, Carlito, Arial, sans-serif';
const TIMES = '"Times New Roman", Times, serif';

function Box({
  t,
  l,
  w,
  h,
  font = TIMES,
  size = 10,
  style,
  children,
}: {
  t: number;
  l: number;
  w: number;
  h?: number;
  font?: string;
  size?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}) {
  return (
    <div
      style={{
        position: 'absolute',
        top: `${t}in`,
        left: `${l}in`,
        width: `${w}in`,
        height: h ? `${h}in` : undefined,
        fontFamily: font,
        fontSize: `${size}pt`,
        lineHeight: 1.15,
        padding: '2pt',
        whiteSpace: 'pre-line',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Img({ src, t, l, w, h }: { src: string; t: number; l: number; w: number; h: number }) {
  return (
    <img
      src={src}
      alt=""
      style={{ position: 'absolute', top: `${t}in`, left: `${l}in`, width: `${w}in`, height: `${h}in`, objectFit: 'contain', objectPosition: 'left top' }}
    />
  );
}

const Rule = ({ t, l, w }: { t: number; l: number; w: number }) => (
  <div style={{ position: 'absolute', top: `${t}in`, left: `${l}in`, width: `${w}in`, borderTop: '1pt solid black' }} />
);

/** The images uploaded in Settings, or the ones that come with the app. logo: clinic logo, the watermark. logo2: at the top, beside the title. */
export const logoSrc = (s: ClinicSettings) => s.logo_url || '/rx/clinic-logo.png';
export const logo2Src = (s: ClinicSettings) => s.logo2_url || '/rx/pcp-logo.jpg';
export const qrSrc = (s: ClinicSettings) => s.qr_url || '/rx/qr.jpg';

const underline = { textDecoration: 'underline' } as const;
/** Smaller type for long text, so names and addresses are never cut off. */
const fit = (text: string, limit: number, size: number) => (text.length > limit ? Math.max(6.5, (size * limit) / text.length) : size);

function ItemRow({ item, no }: { item: PrescriptionItem; no: number }) {
  const cell = { padding: '2pt', overflowWrap: 'anywhere' } as const;
  const center = { ...cell, textAlign: 'center' } as const;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '0.608in 3.279in 0.851in 0.469in', marginLeft: '0.294in', width: '5.207in', lineHeight: 1.15 }}>
      <div style={{ display: 'contents', fontFamily: CALIBRI, fontSize: '12pt', fontWeight: 700 }}>
        <div style={center}>{no}.</div>
        <div style={{ ...cell, whiteSpace: 'pre-line' }}>{[item.description, item.brand].filter(Boolean).join('\n')}</div>
        <div style={center}>{item.unit}</div>
        <div style={center}>#{item.quantity}</div>
      </div>
      <div style={{ ...cell, gridColumn: '2 / 5', fontFamily: 'Arial, sans-serif', fontSize: '9pt', fontStyle: 'italic' }}>Sig: {formatSig(item)}</div>
    </div>
  );
}

function Page({ rx, s, page, pages, children }: { rx: Prescription; s: ClinicSettings; page: number; pages: number; children: React.ReactNode }) {
  const [y, m, d] = dayOf(rx.date).split('-');
  const address = rx.address ?? '';
  const title = s.print_title?.trim() || s.doctor_name;
  return (
    <section className="rx-page" style={{ position: 'relative', width: `${PAGE.w}in`, height: `${PAGE.h}in`, background: 'white', color: 'black', overflow: 'hidden' }}>
      {/* Watermark: the clinic logo. First, so everything else prints over it. The built-in one is a copy of
          image/image.jpg with its cream background made white, so no tint is printed. */}
      <img src={logoSrc(s)} alt="" style={{ position: 'absolute', top: '2.97in', left: '0.715in', width: '4.4in', maxWidth: 'none', height: '3.157in', objectFit: 'contain', opacity: 0.16 }} />
      {/* Before the address line, so its white background stays behind it. */}
      <Img src="/rx/rx.jpg" t={2.039} l={0.071} w={0.721} h={0.717} />
      {/* Logo and heading are one group, so the gap between them is the same for any title.
          The logo's top margin lines it up with the top of the title's letters. */}
      <div style={{ position: 'absolute', top: '0.17in', left: '0.42in', display: 'flex', alignItems: 'flex-start', gap: '0.14in' }}>
        <img src={logo2Src(s)} alt="" style={{ marginTop: '0.135in', height: '0.682in', width: 'auto', maxWidth: '0.95in', objectFit: 'contain', flexShrink: 0 }} />
        <div style={{ fontFamily: CALIBRI, lineHeight: 1.15, textAlign: 'center', whiteSpace: 'nowrap', paddingTop: '0.07in' }}>
          <div style={{ height: '0.243in', fontSize: `${fit(title, 31, 17)}pt`, fontWeight: 700 }}>{title}</div>
          <div style={{ height: '0.223in', fontSize: `${fit(s.doctor_specialty, 44, 11)}pt` }}>{s.doctor_specialty}</div>
          {s.facebook_page && (
            <div style={{ fontSize: `${fit(s.facebook_page, 70, 7)}pt`, fontWeight: 700, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '3pt' }}>
              <img src="/rx/facebook.png" alt="Facebook" style={{ height: '0.139in' }} />
              {s.facebook_page}
            </div>
          )}
        </div>
      </div>
      <Box t={0.886} l={1.376} w={1.905} h={0.575} font={CALIBRI} size={6}>
        <strong style={{ fontSize: '7pt' }}>{s.clinic_name}</strong>{'\n'}{s.clinic_details}
      </Box>
      <Box t={0.886} l={3.35} w={2.298} h={0.575} font={CALIBRI} size={6}>
        <strong style={{ fontSize: '7pt' }}>HOSPITAL AFFILIATION:</strong>{'\n'}{s.affiliation}
      </Box>
      <Rule t={1.531} l={0.071} w={5.645} />
      <Rule t={1.597} l={0.071} w={5.645} />

      <Box t={1.667} l={0.125} w={1.083}>Name of Patient:</Box>
      <Box t={1.667} l={1.088} w={2.85} size={fit(rx.patientName, 32, 10)} style={{ fontWeight: 700, ...underline }}>{rx.patientName}</Box>
      <Box t={1.667} l={3.973} w={0.4}>Age:</Box>
      <Box t={1.667} l={4.305} w={0.361} style={underline}>{rx.age ?? ''}</Box>
      <Box t={1.667} l={4.666} w={0.354}>Sex:</Box>
      <Box t={1.667} l={4.954} w={0.75} style={underline}>{rx.gender}</Box>
      <Box t={1.917} l={0.125} w={0.604}>Address:</Box>
      <Box t={1.917} l={0.659} w={3.23} h={0.472} size={fit(address, 80, 10)} style={{ fontWeight: 700, ...underline }}>{address}</Box>
      <Box t={1.917} l={3.959} w={0.4}>Date:</Box>
      <Box t={1.917} l={4.359} w={1.14} style={underline}>{`${m}-${d}-${y}`}</Box>

      <div style={{ position: 'absolute', top: `${HEADER_H}in`, left: 0 }}>{children}</div>

      <div style={{ position: 'absolute', top: `${PAGE.h - FOOTER_H}in`, left: 0, width: '100%', height: `${FOOTER_H}in` }}>
        <Box t={0.102} l={0.19} w={1.361}>Next Follow Up:</Box>
        <Box t={0.252} l={0.19} w={2.35} style={underline}>{rx.nextCheckup}</Box>
        <Img src={qrSrc(s)} t={0.043} l={2.566} w={0.648} h={0.573} />
        <Rule t={0.102} l={3.225} w={2.423} />
        <Box t={0.116} l={3.225} w={2.507} font={CALIBRI} size={fit(s.doctor_name, 37, 9)} style={{ fontWeight: 700 }}>{s.doctor_name}</Box>
        <Box t={0.273} l={3.225} w={2.4}>Lic No.: <span style={underline}>{s.license_no}</span></Box>
        <Box t={0.42} l={3.225} w={2.4}>PTR No.: <span style={underline}>{s.ptr_no}</span></Box>
        {pages > 1 && <Box t={0.72} l={0.19} w={1.5} size={8}>Page {page} of {pages}</Box>}
      </div>
    </section>
  );
}

export function RxSheet({ rx, settings }: { rx: Prescription; settings: ClinicSettings }) {
  const measure = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState<number[][] | null>(null);

  // Lay the items out once off-screen, then break between items (never inside one) when a page is full.
  useLayoutEffect(() => {
    const rows = Array.from(measure.current?.children ?? []) as HTMLElement[];
    const result: number[][] = [[]];
    let used = 0;
    rows.forEach((row, i) => {
      const height = row.getBoundingClientRect().height;
      if (used + height > BODY_PX && result[result.length - 1].length) {
        result.push([]);
        used = 0;
      }
      result[result.length - 1].push(i);
      used += height;
    });
    setPages(result);
  }, [rx]);

  return (
    <div className="rx-print" data-ready={pages !== null}>
      <div ref={measure} aria-hidden className="rx-measure" style={{ position: 'fixed', top: 0, left: 0, visibility: 'hidden', width: `${PAGE.w}in` }}>
        {rx.items.map((item, i) => <div key={i}><ItemRow item={item} no={i + 1} /></div>)}
      </div>
      {pages?.map((indexes, p) => (
        <Page key={p} rx={rx} s={settings} page={p + 1} pages={pages.length}>
          {indexes.map((i) => <ItemRow key={i} item={rx.items[i]} no={i + 1} />)}
        </Page>
      ))}
    </div>
  );
}
