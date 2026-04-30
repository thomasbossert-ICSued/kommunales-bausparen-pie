'use client'

import { useMemo, useState } from 'react'
import {
  InvestitionsfeldChart,
  DEFAULT_INVESTITIONSFELDER,
  type InvestitionsfeldSegment,
} from '@/components/investitionsfeld-chart'
import { ParameterPanel } from '@/components/parameter-panel'
import { VergleichTabelle } from '@/components/vergleich-tabelle'
import {
  berechneVergleich,
  DEFAULT_PARAMETER,
  formatEUR,
  type RechnerParameter,
} from '@/lib/bauspar-calc'

export default function Home() {
  // ---------- State ----------
  const [rahmen, setRahmen] = useState<number>(15) // Mio. €
  const [segments, setSegments] = useState<InvestitionsfeldSegment[]>(
    DEFAULT_INVESTITIONSFELDER,
  )
  const [aktivesFeld, setAktivesFeld] = useState<string | null>(null)
  const [laufzeitJahre, setLaufzeitJahre] = useState<number>(20)
  const [monateBisBedarf, setMonateBisBedarf] = useState<number>(12)
  const [parameter, setParameter] = useState<RechnerParameter>(DEFAULT_PARAMETER)

  // ---------- Abgeleitete Werte ----------
  const belegt = useMemo(
    () => segments.reduce((s, x) => s + (x.value || 0), 0),
    [segments],
  )
  const finanzierungsbedarfMio = belegt > 0 ? belegt : rahmen
  const finanzierungsbedarfEur = finanzierungsbedarfMio * 1_000_000
  const bausparsummeEur = rahmen * 1_000_000

  const vergleich = useMemo(
    () =>
      berechneVergleich(
        {
          bausparsumme: bausparsummeEur,
          finanzierungsbedarf: finanzierungsbedarfEur,
          laufzeitJahre,
          monateBisBedarf,
        },
        parameter,
      ),
    [bausparsummeEur, finanzierungsbedarfEur, laufzeitJahre, monateBisBedarf, parameter],
  )

  // ---------- Handlers ----------
  function setFeldVolumen(id: string, value: number) {
    setSegments((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              value,
              amount: value > 0 ? `${value.toLocaleString('de-DE', { maximumFractionDigits: 2 })} M` : '—',
            }
          : s,
      ),
    )
  }

  function reset() {
    setSegments(DEFAULT_INVESTITIONSFELDER)
    setAktivesFeld(null)
  }

  // ---------- Render ----------
  return (
    <main className="mx-auto max-w-6xl px-6 py-10 sm:py-14">
      {/* Header */}
      <header className="mb-10">
        <div className="text-[12px] font-bold tracking-[0.22em] text-[#E4002B]">
          KOMMUNALER BAUSPAR-RECHNER
        </div>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1A1A2E]">
          Investitions­rahmen planen, Finanzierung sichern
        </h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base text-gray-500">
          Vier Schritte zum belastbaren Vergleich Bauspar­vertrag vs.
          Bankendarlehen — auf Basis des Hirschberg-Modells.
        </p>
      </header>

      {/* SCHRITT 1 — Bausparrahmen */}
      <Section step="SCHRITT 1" titel="Bauspar­rahmen festlegen">
        <div className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <label className="text-xs font-semibold text-[#1A1A2E]">
              Investitions­rahmen in Mio. €
            </label>
            <div className="mt-2 flex items-center gap-4">
              <input
                type="range"
                min={0.5}
                max={50}
                step={0.5}
                value={rahmen}
                onChange={(e) => setRahmen(parseFloat(e.target.value))}
                className="flex-1 accent-[#E4002B]"
              />
              <input
                type="number"
                min={0}
                step={0.5}
                value={rahmen}
                onChange={(e) => setRahmen(parseFloat(e.target.value) || 0)}
                className="w-28 rounded border border-[#E5E7EB] px-3 py-2 text-right font-mono text-base tabular-nums focus:border-[#E4002B] focus:outline-none"
              />
              <span className="text-sm text-gray-500">Mio. €</span>
            </div>
            <p className="mt-2 text-xs text-gray-500">
              Bauspar­summe gesamt: <b>{formatEUR(bausparsummeEur)}</b>
              {' · '}Abschlussgebühr ({parameter.abschlussgebuehrProzent} %):{' '}
              <b>
                {formatEUR(
                  bausparsummeEur * (parameter.abschlussgebuehrProzent / 100),
                )}
              </b>
            </p>
          </div>
        </div>
      </Section>

      {/* SCHRITT 2 — Felder */}
      <Section step="SCHRITT 2" titel="Investitions­felder zuweisen">
        <InvestitionsfeldChart
          segments={segments}
          rahmen={rahmen}
          selectedId={aktivesFeld}
          onSelect={(seg) =>
            setAktivesFeld((prev) => (prev === seg.id ? null : seg.id))
          }
          step=""
          title=""
          hint={
            <>
              {belegt > 0 && (
                <>
                  Belegt: <b>{belegt.toLocaleString('de-DE')} Mio. €</b>
                  <br />
                </>
              )}
              {rahmen - belegt > 0 ? (
                <>Frei: <b>{(rahmen - belegt).toLocaleString('de-DE')} Mio. €</b></>
              ) : (
                <span className="text-[#E4002B]">Rahmen ausgeschöpft</span>
              )}
            </>
          }
          className="!shadow-none !border-0 !p-0"
        />

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {segments.map((s) => (
            <FeldZeile
              key={s.id}
              segment={s}
              aktiv={aktivesFeld === s.id}
              onChange={(v) => setFeldVolumen(s.id, v)}
              onClick={() =>
                setAktivesFeld((prev) => (prev === s.id ? null : s.id))
              }
            />
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={reset}
            className="text-xs font-semibold text-[#E4002B] hover:underline"
          >
            Felder zurücksetzen
          </button>
        </div>
      </Section>

      {/* SCHRITT 3 — Finanzierungsbedarf */}
      <Section step="SCHRITT 3" titel="Finanzierungs­bedarf konkretisieren">
        <div className="grid gap-5 sm:grid-cols-3">
          <Eingabe
            label="Finanzierungsbedarf"
            value={finanzierungsbedarfMio}
            unit="Mio. €"
            disabled
            hint={
              belegt > 0
                ? 'Übernommen aus Schritt 2'
                : 'Noch nichts zugewiesen — voller Rahmen'
            }
          />
          <Eingabe
            label="Zeitpunkt Kapitalbedarf"
            value={monateBisBedarf}
            unit="Monate ab heute"
            step={1}
            min={0}
            onChange={setMonateBisBedarf}
            hint="Hirschberg: 12 Monate (kurz) bis 24+ Monate (mittel)"
          />
          <Eingabe
            label="Gewünschte Laufzeit"
            value={laufzeitJahre}
            unit="Jahre"
            step={1}
            min={5}
            max={40}
            onChange={setLaufzeitJahre}
            hint="Standard: 20 Jahre Zinsbindung"
          />
        </div>
      </Section>

      {/* SCHRITT 4 — Vergleich */}
      <Section step="SCHRITT 4" titel="Vergleich Bauspar vs. Bank">
        <VergleichTabelle
          vergleich={vergleich}
          finanzierungsbedarf={finanzierungsbedarfEur}
        />
      </Section>

      {/* Berater-Panel */}
      <div className="mt-10">
        <ParameterPanel parameter={parameter} onChange={setParameter} />
      </div>

      {/* Footer */}
      <footer className="mt-16 border-t border-[#E5E7EB] pt-6 text-center text-xs text-gray-400">
        Modell basiert auf dem Pitch „Kommunale Finanzierungs­möglichkeiten —
        Gemeinde Hirschberg a. d. Bergstraße&ldquo; (Swiss Life Select).
        Vereinfachte Darstellung für Verkaufs­gespräche, keine
        verbindliche Konditions­zusage.
      </footer>
    </main>
  )
}

/* ─────────────── Helper-Komponenten ─────────────── */

function Section({
  step,
  titel,
  children,
}: {
  step: string
  titel: string
  children: React.ReactNode
}) {
  return (
    <section className="mb-12 rounded-xl border border-[#E5E7EB] bg-white p-6 sm:p-8 shadow-sm">
      <header className="mb-6 border-b border-[#E5E7EB] pb-4">
        <div className="text-[11px] font-bold tracking-[0.22em] text-[#E4002B]">
          {step}
        </div>
        <h2 className="mt-1 text-xl sm:text-2xl font-bold text-[#1A1A2E]">
          {titel}
        </h2>
      </header>
      {children}
    </section>
  )
}

function FeldZeile({
  segment,
  aktiv,
  onChange,
  onClick,
}: {
  segment: InvestitionsfeldSegment
  aktiv: boolean
  onChange: (n: number) => void
  onClick: () => void
}) {
  return (
    <div
      className={
        'rounded-lg border bg-white p-3 transition ' +
        (aktiv
          ? 'border-[#E4002B] shadow-[0_4px_14px_rgba(228,0,43,.12)]'
          : 'border-[#E5E7EB] hover:border-[#1A1A2E]/30')
      }
    >
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center gap-2 text-left"
      >
        <span
          className="h-3 w-3 shrink-0 rounded-full"
          style={{ background: segment.color }}
        />
        <div className="flex-1">
          <div className="text-[13px] font-semibold leading-tight text-[#1A1A2E]">
            {segment.title}
          </div>
          <div className="text-[11px] text-gray-500">{segment.sub}</div>
        </div>
      </button>
      <div className="mt-2 flex items-center gap-2">
        <input
          type="number"
          min={0}
          step={0.1}
          value={segment.value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          className="w-full rounded border border-[#E5E7EB] px-2 py-1.5 text-right font-mono text-sm tabular-nums focus:border-[#E4002B] focus:outline-none"
        />
        <span className="text-xs text-gray-500">Mio. €</span>
      </div>
    </div>
  )
}

function Eingabe({
  label,
  value,
  unit,
  step,
  min,
  max,
  onChange,
  disabled,
  hint,
}: {
  label: string
  value: number
  unit: string
  step?: number
  min?: number
  max?: number
  onChange?: (n: number) => void
  disabled?: boolean
  hint?: string
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-[#1A1A2E]">{label}</span>
      <div className="mt-2 flex items-center gap-2">
        <input
          type="number"
          value={value}
          step={step ?? 1}
          min={min}
          max={max}
          disabled={disabled}
          onChange={(e) => onChange?.(parseFloat(e.target.value) || 0)}
          className={
            'w-full rounded border px-3 py-2 text-right font-mono text-base tabular-nums focus:outline-none ' +
            (disabled
              ? 'border-[#E5E7EB] bg-gray-50 text-gray-500'
              : 'border-[#E5E7EB] focus:border-[#E4002B]')
          }
        />
        <span className="text-xs text-gray-500">{unit}</span>
      </div>
      {hint && <span className="mt-1 block text-[11px] text-gray-400">{hint}</span>}
    </label>
  )
}
