'use client'

import { useState } from 'react'
import { type RechnerParameter, DEFAULT_PARAMETER } from '@/lib/bauspar-calc'
import { cn } from '@/lib/utils/cn'

type Props = {
  parameter: RechnerParameter
  onChange: (next: RechnerParameter) => void
}

export function ParameterPanel({ parameter, onChange }: Props) {
  const [open, setOpen] = useState(false)

  function set<K extends keyof RechnerParameter>(key: K, value: RechnerParameter[K]) {
    onChange({ ...parameter, [key]: value })
  }

  return (
    <aside
      className={cn(
        'rounded-xl border border-[#E5E7EB] bg-white shadow-sm overflow-hidden',
        'transition-all',
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-5 py-4 text-left"
      >
        <div>
          <div className="text-[11px] font-bold tracking-[0.22em] text-[#E4002B]">
            BERATER-MODUS
          </div>
          <div className="mt-1 text-base font-semibold text-[#1A1A2E]">
            Parameter & Zinsen
          </div>
        </div>
        <span
          className={cn(
            'text-2xl text-gray-400 transition-transform',
            open && 'rotate-90',
          )}
        >
          ›
        </span>
      </button>

      {open && (
        <div className="grid gap-4 border-t border-[#E5E7EB] px-5 py-5 sm:grid-cols-2">
          <Field
            label="Bauspardarlehenszins"
            unit="% p.a."
            value={parameter.bauspardarlehensZins}
            step={0.05}
            onChange={(v) => set('bauspardarlehensZins', v)}
            hint="Hirschberg-Default: 2,0 %"
          />
          <Field
            label="Zwischenfinanzierungszins"
            unit="% p.a."
            value={parameter.zwischenfinanzierungsZins}
            step={0.05}
            onChange={(v) => set('zwischenfinanzierungsZins', v)}
            hint="3,3 % kurzfristig / 4,3 % mittelfristig"
          />
          <Field
            label="Bankendarlehenszins"
            unit="% p.a."
            value={parameter.bankendarlehensZins}
            step={0.05}
            onChange={(v) => set('bankendarlehensZins', v)}
            hint="Vergleichswert, 3,72 – 3,89 %"
          />
          <Field
            label="Abschlussgebühr"
            unit="% Bausparsumme"
            value={parameter.abschlussgebuehrProzent}
            step={0.1}
            onChange={(v) => set('abschlussgebuehrProzent', v)}
            hint="Kommunal: 0,5 %, Rückerstattung möglich"
          />
          <Field
            label="Guthabenverzinsung"
            unit="% p.a."
            value={parameter.guthabenZins}
            step={0.01}
            onChange={(v) => set('guthabenZins', v)}
            hint="Ansparphase, 0,01 % p.a."
          />
          <Field
            label="Anteil Zwischenfinanzierung"
            unit="% Laufzeit"
            value={parameter.zwischenAnteilProzent}
            step={5}
            onChange={(v) => set('zwischenAnteilProzent', v)}
            hint="Hirschberg ≈ 50 % der Gesamtlaufzeit"
          />
          <div className="sm:col-span-2 flex justify-end pt-2">
            <button
              type="button"
              onClick={() => onChange(DEFAULT_PARAMETER)}
              className="text-xs font-semibold text-[#E4002B] hover:underline"
            >
              Auf Hirschberg-Defaults zurücksetzen
            </button>
          </div>
        </div>
      )}
    </aside>
  )
}

function Field({
  label,
  unit,
  value,
  step,
  onChange,
  hint,
}: {
  label: string
  unit: string
  value: number
  step: number
  onChange: (n: number) => void
  hint?: string
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-[#1A1A2E]">{label}</span>
      <div className="mt-1 flex items-center gap-2">
        <input
          type="number"
          value={value}
          step={step}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          className="w-24 rounded border border-[#E5E7EB] px-2 py-1.5 text-right font-mono text-sm tabular-nums focus:border-[#E4002B] focus:outline-none"
        />
        <span className="text-xs text-gray-500">{unit}</span>
      </div>
      {hint && <span className="mt-1 block text-[11px] text-gray-400">{hint}</span>}
    </label>
  )
}
