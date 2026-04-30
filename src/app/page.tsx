'use client'

import { useState } from 'react'
import {
  InvestitionsfeldChart,
  type InvestitionsfeldSegment,
} from '@/components/investitionsfeld-chart'

export default function Home() {
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <main className="mx-auto max-w-6xl px-6 py-12 sm:py-16">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1A1A2E]">Investitionsfelder</h1>
        <p className="text-sm text-gray-500">
          Kommunaler Investitionsrahmen — Auswahl &amp; Belegung
        </p>
      </div>

      <InvestitionsfeldChart
        rahmen={15}
        selectedId={selected}
        onSelect={(seg: InvestitionsfeldSegment) => setSelected(seg.id)}
      />

      {selected && (
        <p className="mt-6 text-sm text-gray-500">
          Ausgewählt: <b className="text-[#1A1A2E]">{selected}</b>
        </p>
      )}
    </main>
  )
}
