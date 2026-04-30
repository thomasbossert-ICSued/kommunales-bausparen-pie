'use client'

import { type Vergleich, formatEUR, formatNumber } from '@/lib/bauspar-calc'
import { cn } from '@/lib/utils/cn'

type Props = {
  vergleich: Vergleich
  finanzierungsbedarf: number
}

export function VergleichTabelle({ vergleich, finanzierungsbedarf }: Props) {
  const { bauspar, bank, vorteilEur, vorteilProzent } = vergleich
  const bausparGuenstiger = vorteilEur > 0

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Bauspar-Spalte */}
      <Spalte
        titel="Bausparvariante"
        farbe="#5a2447"
        rows={[
          ['Investitionsbedarf', formatEUR(finanzierungsbedarf)],
          ['Sollzinsen Bauspardarlehen', formatEUR(bauspar.sollzinsenDarlehen)],
          ['Sollzinsen Zwischenfinanzierung', formatEUR(bauspar.sollzinsenZwischen)],
          ['Abschlussgebühr', formatEUR(bauspar.abschlussgebuehr)],
          ['Rate Bauspardarlehen / Monat', formatEUR(bauspar.monatsrate, 2)],
        ]}
        gesamt={['Gesamtaufwand', formatEUR(bauspar.gesamtaufwand)]}
        kosten={['Gesamtkosten', formatEUR(bauspar.gesamtkosten)]}
        highlight={bausparGuenstiger}
      />

      {/* Bank-Spalte */}
      <Spalte
        titel="Bankendarlehen"
        farbe="#1A1A2E"
        rows={[
          ['Darlehensbetrag', formatEUR(finanzierungsbedarf)],
          ['Sollzinsen', formatEUR(bank.sollzinsenDarlehen)],
          ['Annuität / Monat', formatEUR(bank.monatsrate, 2)],
          ['Laufzeit', `${(bank.laufzeitMonate / 12).toFixed(0)} Jahre`],
          ['—', '—'],
        ]}
        gesamt={['Gesamtaufwand', formatEUR(bank.gesamtaufwand)]}
        kosten={['Gesamtkosten', formatEUR(bank.gesamtkosten)]}
        highlight={!bausparGuenstiger}
      />

      {/* Fazit */}
      <div className="lg:col-span-2 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] p-6">
        <div className="text-xs font-bold tracking-[0.22em] text-[#E4002B]">
          DELTA BAUSPAR vs. BANK
        </div>
        <div className="mt-3 flex items-baseline gap-3">
          <span
            className={cn(
              'text-3xl font-extrabold tabular-nums',
              bausparGuenstiger ? 'text-[#107a3e]' : 'text-[#1A1A2E]',
            )}
          >
            {bausparGuenstiger ? '−' : '+'}
            {formatEUR(Math.abs(vorteilEur))}
          </span>
          <span className="text-sm text-gray-500">
            ({formatNumber(Math.abs(vorteilProzent), 1)} % vs. Bankendarlehen)
          </span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-gray-600">
          {bausparGuenstiger ? (
            <>
              Die Bausparvariante ist über die Gesamtlaufzeit{' '}
              <b>günstiger</b> als das Bankendarlehen. Plus: Zinssicherung,
              kostenfreie Sondertilgung und freie Verwendung des Rahmens.
            </>
          ) : (
            <>
              Die Bausparvariante ist nominal etwas teurer — der Mehraufwand
              kauft <b>Zinssicherung über 20+ Jahre</b>, kostenfreie
              Sondertilgung und einen <b>flexiblen Verwendungszweck</b>.
              In Phasen steigender Marktzinsen kehrt sich das Bild um.
            </>
          )}
        </p>
      </div>

      {/* Zeitstrahl */}
      <div className="lg:col-span-2">
        <Zeitstrahl
          abschluss={vergleich.zeitachse.abschlussMonat}
          zuteilung={vergleich.zeitachse.zuteilungsreifeMonat}
          bedarf={vergleich.zeitachse.bedarfMonat}
          ende={vergleich.zeitachse.endeMonat}
        />
      </div>
    </div>
  )
}

function Spalte({
  titel,
  farbe,
  rows,
  gesamt,
  kosten,
  highlight,
}: {
  titel: string
  farbe: string
  rows: Array<[string, string]>
  gesamt: [string, string]
  kosten: [string, string]
  highlight: boolean
}) {
  return (
    <div
      className={cn(
        'rounded-xl border bg-white p-6 shadow-sm transition-shadow',
        highlight
          ? 'border-[#E4002B]/30 shadow-[0_8px_24px_rgba(228,0,43,.12)]'
          : 'border-[#E5E7EB]',
      )}
    >
      <div className="flex items-center gap-3">
        <span
          className="h-3 w-3 rounded-full"
          style={{ background: farbe }}
        />
        <h3 className="text-lg font-bold text-[#1A1A2E]">{titel}</h3>
        {highlight && (
          <span className="ml-auto rounded-full bg-[#E4002B] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white">
            EMPFEHLUNG
          </span>
        )}
      </div>

      <table className="mt-4 w-full text-sm">
        <tbody>
          {rows.map(([label, value], i) => (
            <tr key={i} className="border-b border-gray-100 last:border-0">
              <td className="py-2 pr-4 text-gray-500">{label}</td>
              <td className="py-2 text-right font-mono tabular-nums text-[#1A1A2E]">
                {value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 space-y-1.5 border-t border-gray-200 pt-3">
        <Row label={gesamt[0]} value={gesamt[1]} bold={false} />
        <Row label={kosten[0]} value={kosten[1]} bold />
      </div>
    </div>
  )
}

function Row({ label, value, bold }: { label: string; value: string; bold: boolean }) {
  return (
    <div className="flex items-baseline justify-between text-sm">
      <span className={bold ? 'font-bold text-[#1A1A2E]' : 'text-gray-500'}>
        {label}
      </span>
      <span
        className={cn(
          'font-mono tabular-nums',
          bold ? 'text-base font-bold text-[#E4002B]' : 'text-[#1A1A2E]',
        )}
      >
        {value}
      </span>
    </div>
  )
}

function Zeitstrahl({
  abschluss,
  zuteilung,
  bedarf,
  ende,
}: {
  abschluss: number
  zuteilung: number
  bedarf: number
  ende: number
}) {
  const max = Math.max(ende, zuteilung, bedarf, 1)
  const pct = (m: number) => (m / max) * 100

  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
      <div className="text-xs font-bold tracking-[0.22em] text-[#E4002B]">
        ZEITACHSE BAUSPARVARIANTE
      </div>
      <h4 className="mt-1 text-lg font-bold text-[#1A1A2E]">
        Anspar­phase → Zuteilung → Bauspar­darlehen
      </h4>

      <div className="relative mt-8 h-24">
        {/* Achse */}
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-gradient-to-r from-[#5a2447] via-[#b58592] to-[#e88a87]" />

        {/* Marker */}
        <Marker pos={pct(abschluss)} farbe="#5a2447" label="Abschluss" sub={`Monat ${abschluss}`} oben />
        <Marker
          pos={pct(zuteilung)}
          farbe="#946a78"
          label="Zuteilungs­reife"
          sub={`Monat ${zuteilung.toFixed(0)}`}
        />
        <Marker
          pos={pct(bedarf)}
          farbe="#1A1A2E"
          label="Kapital­bedarf"
          sub={`Monat ${bedarf}`}
          oben
        />
        <Marker
          pos={pct(ende)}
          farbe="#e88a87"
          label="Vollständige Rückzahlung"
          sub={`Monat ${ende}`}
        />
      </div>

      <p className="mt-6 text-xs text-gray-500">
        Vereinfachte Darstellung. Die exakte Zuteilung hängt von der
        Bewertungszahl ab und kann sich nach Marktlage und gewählter
        Tarif­variante verschieben.
      </p>
    </div>
  )
}

function Marker({
  pos,
  farbe,
  label,
  sub,
  oben,
}: {
  pos: number
  farbe: string
  label: string
  sub: string
  oben?: boolean
}) {
  return (
    <div
      className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${Math.min(100, Math.max(0, pos))}%` }}
    >
      <div
        className="h-4 w-4 rounded-full border-2 border-white shadow"
        style={{ background: farbe }}
      />
      <div
        className={cn(
          'absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-center',
          oben ? '-top-12' : 'top-6',
        )}
      >
        <div className="text-[11px] font-bold text-[#1A1A2E]">{label}</div>
        <div className="text-[10px] text-gray-500">{sub}</div>
      </div>
    </div>
  )
}
