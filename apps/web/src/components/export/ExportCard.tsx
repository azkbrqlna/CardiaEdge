'use client';

import React from 'react';
import { Printer } from 'lucide-react';
import { NON_DIAGNOSTIC_DISCLAIMER, RISK_LEVEL_META } from '@/lib/constants';
import type { RiskLevel, StoredScan } from '@/lib/types';

function formatDecimal(value: number, digits = 1): string {
  return value.toFixed(digits).replace('.', ',');
}

function formatReportTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function riskTextColor(level: RiskLevel): string {
  switch (level) {
    case 'Low':
      return '#004B47';
    case 'Moderate':
      return '#92400E';
    case 'High':
      return '#B45309';
    case 'Severe':
      return '#B91C1C';
  }
}

interface PrintSummarySheetProps {
  scan: StoredScan;
  userName?: string | null;
  userEmail?: string | null;
}

/**
 * Lembar ringkasan cetak 1 halaman A4 yang hanya tampil saat window.print().
 * Didesain dengan tata letak editorial klinis berlatar putih bersih agar kontras
 * tetap tajam di kertas maupun PDF, terlepas dari tema Light/Dark di layar.
 */
export function PrintSummarySheet({
  scan,
  userName,
  userEmail,
}: PrintSummarySheetProps) {
  const { input, result } = scan;
  const riskMeta = RISK_LEVEL_META[result.risk_level];
  const stressClamped = Math.max(0, Math.min(100, result.stress_score));
  const sympPct = Math.max(0, Math.min(100, Math.round(result.sympathetic_pct)));
  const paraPct = Math.max(0, Math.min(100, Math.round(result.parasympathetic_pct)));

  const biometricRows = [
    {
      label: 'Denyut Jantung',
      code: 'HR',
      value: String(Math.round(input.heart_rate_bpm)),
      unit: 'BPM',
      note: 'Detak rata-rata per menit',
    },
    {
      label: 'Variabilitas Vagal',
      code: 'RMSSD',
      value: formatDecimal(input.rmssd_ms, 1),
      unit: 'ms',
      note: 'Indikator pemulihan parasimpatetik',
    },
    {
      label: 'Daya Tahan Otonom',
      code: 'SDNN',
      value: formatDecimal(input.sdnn_ms, 1),
      unit: 'ms',
      note: 'Variabilitas total selama pemindaian',
    },
    {
      label: 'Kelenturan Ritme',
      code: 'pNN50',
      value: String(Math.round(input.pnn50_pct)),
      unit: '%',
      note: 'Proporsi jeda antar-detak > 50 ms',
    },
    {
      label: 'Rasio Tegang / Tenang',
      code: 'LF/HF',
      value: formatDecimal(input.lf_hf_ratio, 2),
      unit: 'rasio',
      note: 'Keseimbangan simpatetik dan vagal',
    },
    {
      label: 'Kualitas Sinyal',
      code: 'SQI',
      value: String(Math.round(input.signal_quality)),
      unit: '%',
      note: 'Kejernihan sinyal optik kamera',
    },
  ];

  const dimensions = [
    { label: 'Tonus Vagal', value: Math.round(result.radar_metrics.vagal_tone) },
    { label: 'Keseimbangan Otonom', value: Math.round(result.radar_metrics.autonomic_balance) },
    { label: 'Ketenangan Jantung', value: Math.round(result.radar_metrics.cardiac_calm) },
    { label: 'Kesiapan Pemulihan', value: Math.round(result.radar_metrics.recovery_readiness) },
  ];

  return (
    <article
      aria-label="Ringkasan Cetak Skrining Otonom CardiaEdge"
      className="print-summary-sheet hidden print:block bg-white text-[#0A2E2C] font-sans"
    >
      {/* Masthead */}
      <header className="flex items-end justify-between gap-6 pb-4 border-b-2 border-[#004B47]">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-mark.png"
            alt="CardiaEdge"
            width={40}
            height={31}
            className="h-7 w-auto"
          />
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#004B47]">
              CardiaEdge · PulseCam rPPG
            </div>
            <h1 className="font-editorial text-[22px] leading-tight text-[#0A2E2C]">
              Ringkasan Skrining Keseimbangan Otonom
            </h1>
          </div>
        </div>

        <div className="text-right text-[10.5px] leading-snug text-[#274C49]">
          <div className="font-mono font-semibold text-[#0A2E2C]">
            {formatReportTimestamp(scan.created_at)}
          </div>
          <div>
            Metode: {scan.scan_mode === 'camera' ? 'Pemindaian Kamera rPPG (20 dtk)' : 'Simulasi Sinyal Demo'}
          </div>
          {(userName || userEmail) && (
            <div className="text-[#4B6B68]">
              Pengguna: {userName ? `${userName}${userEmail ? ` (${userEmail})` : ''}` : userEmail}
            </div>
          )}
        </div>
      </header>

      {/* Primary Summary Band (Asymmetric: Profile & Balance vs Focal Stress Score) */}
      <section className="grid grid-cols-12 gap-6 py-5 border-b border-[#004B47]/20">
        <div className="col-span-8 pr-4 border-r border-[#004B47]/15 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[10.5px] font-mono uppercase tracking-[0.12em]">
              <span className="text-[#4B6B68]">Profil Otonom</span>
              <span aria-hidden="true" className="text-[#004B47]/35">/</span>
              <span
                className="font-bold"
                style={{ color: riskTextColor(result.risk_level) }}
              >
                Tingkat Stres: {riskMeta.label}
              </span>
            </div>
            <h2 className="font-editorial text-[26px] leading-[1.12] text-[#0A2E2C]">
              {result.profile_name}
            </h2>
            <p className="text-[12px] leading-relaxed text-[#274C49]">
              {result.profile_summary}
            </p>
          </div>

          {/* Autonomic Balance Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-[#991B1B] font-semibold">
                Simpatetik (Gas): {sympPct}%
              </span>
              <span className="text-[#004B47] font-semibold">
                Parasimpatetik (Rem): {paraPct}%
              </span>
            </div>
            <div className="h-2.5 w-full bg-[#E8F1EF] overflow-hidden flex">
              <div
                style={{ width: `${sympPct}%`, backgroundColor: '#C9382E' }}
                className="h-full"
              />
              <div
                style={{ width: `${paraPct}%`, backgroundColor: '#004B47' }}
                className="h-full"
              />
            </div>
          </div>
        </div>

        {/* Focal Stress Score & Context */}
        <div className="col-span-4 flex flex-col justify-between gap-4">
          <div>
            <div className="text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#4B6B68]">
              Autonomic Stress Score
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-mono tabular-nums text-[40px] font-bold leading-none text-[#004B47]">
                {formatDecimal(result.stress_score, 1)}
              </span>
              <span className="font-mono text-[13px] text-[#4B6B68]">/ 100</span>
            </div>
            <div className="mt-2.5 h-1.5 w-full bg-[#E8F1EF] relative">
              <div
                style={{
                  width: `${stressClamped}%`,
                  backgroundColor: riskTextColor(result.risk_level),
                }}
                className="h-full"
              />
            </div>
            <div className="mt-1 flex justify-between text-[9.5px] font-mono text-[#4B6B68]">
              <span>0 Rileks</span>
              <span>50 Sedang</span>
              <span>100 Tinggi</span>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-2 pt-2.5 border-t border-[#004B47]/15 text-[10.5px]">
            <div>
              <dt className="text-[#4B6B68]">Tidur</dt>
              <dd className="font-mono font-semibold text-[#0A2E2C] tabular-nums">
                {input.sleep_hours} jam
              </dd>
            </div>
            <div>
              <dt className="text-[#4B6B68]">Kafein</dt>
              <dd className="font-mono font-semibold text-[#0A2E2C] tabular-nums">
                {input.caffeine_cups} cangkir
              </dd>
            </div>
            <div>
              <dt className="text-[#4B6B68]">Aktivitas</dt>
              <dd className="font-semibold text-[#0A2E2C] truncate">
                {input.activity_context}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Biometric Ledger (Structured 3x2 Ruled Grid) */}
      <section className="py-5 border-b border-[#004B47]/20">
        <div className="flex items-baseline justify-between mb-3">
          <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#004B47] font-semibold">
            Metrik Biometrik HRV
          </h3>
          <span className="text-[10.5px] text-[#4B6B68]">
            Hasil ekstraksi gelombang nadi (BVP) 30 Hz lokal di browser
          </span>
        </div>

        <div className="grid grid-cols-3 border-t border-l border-[#004B47]/15">
          {biometricRows.map((item) => (
            <div
              key={item.code}
              className="p-3 border-r border-b border-[#004B47]/15 bg-[#F8FBFA]"
            >
              <div className="flex items-center justify-between text-[10px] font-mono text-[#4B6B68]">
                <span>{item.label}</span>
                <span className="font-semibold text-[#004B47]">{item.code}</span>
              </div>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="font-mono tabular-nums text-[20px] font-bold text-[#0A2E2C]">
                  {item.value}
                </span>
                <span className="font-mono text-[11px] text-[#4B6B68]">{item.unit}</span>
              </div>
              <div className="mt-0.5 text-[10px] text-[#4B6B68]">{item.note}</div>
            </div>
          ))}
        </div>

        {input.irregular_rhythm_flag && (
          <p className="mt-3 text-[11px] text-[#92400E] bg-[#FEF3C7] border border-[#F59E0B]/40 px-3 py-2">
            Catatan ritme: terdeteksi variasi interval nadi yang tidak biasa saat pemindaian.
            Ulangi pemindaian dalam posisi duduk tenang atau pertimbangkan konsultasi dengan tenaga
            kesehatan bila pola ini berulang.
          </p>
        )}
      </section>

      {/* Lower Split: 4 Autonomic Dimensions + Key Triggers */}
      <section className="grid grid-cols-12 gap-6 py-5 border-b border-[#004B47]/20">
        <div className="col-span-6 pr-4 border-r border-[#004B47]/15">
          <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#004B47] font-semibold mb-3">
            4 Dimensi Kesiapan Otonom
          </h3>
          <div className="space-y-2.5">
            {dimensions.map((dim) => {
              const pct = Math.max(0, Math.min(100, dim.value));
              return (
                <div key={dim.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="text-[#0A2E2C] font-medium">{dim.label}</span>
                    <span className="font-mono tabular-nums font-semibold text-[#004B47]">
                      {pct} / 100
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-[#E8F1EF]">
                    <div
                      style={{ width: `${pct}%`, backgroundColor: '#0FA8A3' }}
                      className="h-full"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="col-span-6">
          <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#004B47] font-semibold mb-3">
            Faktor Pemicu Utama
          </h3>
          {result.top_triggers.length > 0 ? (
            <ol className="space-y-2 text-[11.5px] text-[#274C49]">
              {result.top_triggers.map((trigger, idx) => (
                <li key={trigger} className="flex items-start gap-2.5">
                  <span className="font-mono text-[10.5px] font-bold text-[#004B47] mt-0.5 shrink-0">
                    0{idx + 1}.
                  </span>
                  <span className="leading-snug">{trigger}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-[11.5px] text-[#4B6B68]">
              Tidak ada pemicu beban otonom dominan pada pemindaian ini.
            </p>
          )}

          {(result.show_professional_help || result.risk_level === 'Severe') && (
            <div className="mt-4 pt-3 border-t border-[#C9382E]/30 text-[11px] text-[#7F1D1D] leading-relaxed">
              <strong className="font-semibold">Perhatian Pemulihan: </strong>
              Pola ritme dan beban stres saat ini memerlukan istirahat terarah. Praktikkan
              pernapasan lambat dan pertimbangkan berkonsultasi dengan tenaga kesehatan bila
              kondisi ini menetap.
            </div>
          )}
        </div>
      </section>

      {/* Footer Disclaimer */}
      <footer className="pt-3.5 flex items-start justify-between gap-6 text-[10px] leading-relaxed text-[#4B6B68]">
        <p className="max-w-[74%]">
          <strong className="text-[#0A2E2C] font-semibold">Disclaimer Non-Diagnosis: </strong>
          {result.disclaimer || NON_DIAGNOSTIC_DISCLAIMER}
        </p>
        <div className="text-right font-mono shrink-0">
          <div className="text-[#004B47] font-semibold">Zero-Video-Upload</div>
          <div>100% pemrosesan lokal browser</div>
        </div>
      </footer>
    </article>
  );
}

export function ExportCard({ scan }: { scan: StoredScan }) {
  return (
    <div className="rounded-2xl border hairline-border bg-[var(--surface)] p-5 flex flex-wrap items-center justify-between gap-4 print:hidden">
      <div className="space-y-1">
        <div className="text-xs font-mono text-[var(--ink-muted)]">
          RINGKASAN SKRINING · {new Date(scan.created_at).toLocaleDateString('id-ID')}
        </div>
        <div className="font-bold text-base">
          {scan.result.profile_name} · Skor {scan.result.stress_score}/100 ({scan.input.heart_rate_bpm} BPM)
        </div>
      </div>
      <button
        type="button"
        onClick={() => window.print()}
        className="h-10 px-4 rounded-full bg-[var(--primary)] text-[var(--on-primary)] text-xs font-medium inline-flex items-center gap-2 cursor-pointer"
      >
        <Printer className="w-4 h-4" aria-hidden="true" />
        <span>Cetak / Simpan PDF</span>
      </button>
    </div>
  );
}
